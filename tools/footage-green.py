import importlib.util
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import gaussian_filter1d, median_filter

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "remotion/public/footage/gerado"
_spec = importlib.util.spec_from_file_location("fs", ROOT / "tools/footage-screens.py")
fs = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(fs)


def greenness(frame):
    f = frame.astype(np.float32)
    b, g, r = f[..., 0], f[..., 1], f[..., 2]
    return g - np.maximum(r, b)


def green_mask(frame):
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    m = (hsv[..., 0] > 35) & (hsv[..., 0] < 90) & (hsv[..., 1] > 70) & (hsv[..., 2] > 50) & (greenness(frame) > 40)
    m = m.astype(np.uint8)
    return cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))


def pick(mask, prev):
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    h, w = mask.shape
    best, score = None, 0
    for i in range(1, n):
        area = stats[i][4]
        if area < 0.01 * w * h:
            continue
        comp = labels == i
        s = (comp & prev).sum() if prev is not None else area
        if s > score:
            best, score = comp, s
    return best


def smooth(quads):
    arr = np.array([q if q is not None else np.full((4, 2), np.nan) for q in quads])
    idx = np.arange(len(arr))
    for k in range(4):
        for j in range(2):
            v = arr[:, k, j]
            bad = np.isnan(v)
            v[bad] = np.interp(idx[bad], idx[~bad], v[~bad])
            v = median_filter(v, size=5, mode="nearest")
            arr[:, k, j] = gaussian_filter1d(v, sigma=1.2, mode="nearest")
    return arr


def matte(frame, quad, grow):
    h, w = frame.shape[:2]
    inside = np.zeros((h, w), np.uint8)
    c = quad.mean(axis=0)
    q = c + (quad - c) * (1 + grow)
    cv2.fillPoly(inside, [q.astype(np.int32)], 255)
    inside = cv2.GaussianBlur(inside, (3, 3), 0).astype(np.float32) / 255
    g = greenness(frame)
    a = 1 - np.clip((g - 12) / 38, 0, 1)
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur(a, (3, 3), 0) * inside
    out = frame.copy().astype(np.float32)
    rb = np.maximum(out[..., 0], out[..., 2])
    out[..., 1] = np.minimum(out[..., 1], rb + 6)
    return out.clip(0, 255).astype(np.uint8), a


def to_uv(quad, pts):
    H = cv2.getPerspectiveTransform(quad.astype(np.float32), np.array([[0, 0], [1, 0], [1, 1], [0, 1]], np.float32))
    p = cv2.perspectiveTransform(pts.reshape(-1, 1, 2).astype(np.float32), H)
    return p.reshape(-1, 2)


def fingertip(alpha, quad):
    m = (alpha > 0.5).astype(np.uint8)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    if n < 2:
        return None
    i = 1 + int(np.argmax(stats[1:, 4]))
    if stats[i][4] < 150:
        return None
    ys, xs = np.nonzero(labels == i)
    step = max(1, len(xs) // 4000)
    uv = to_uv(quad, np.stack([xs[::step], ys[::step]], 1))
    edge = np.min(np.stack([uv[:, 0], 1 - uv[:, 0], uv[:, 1], 1 - uv[:, 1]], 1), 1)
    entry = uv[edge < 0.03]
    if len(entry) == 0:
        return uv[np.argmin(uv[:, 1])].tolist()
    d = np.linalg.norm(uv - entry.mean(axis=0), axis=1)
    return uv[np.argmax(d)].tolist()


def touches(tips, fps):
    n = len(tips)
    have = np.array([t is not None for t in tips])
    if have.sum() < 3:
        return [], []
    arr = np.array([t if t is not None else [np.nan, np.nan] for t in tips])
    idx = np.arange(n)
    for j in range(2):
        v = arr[:, j]
        bad = np.isnan(v)
        v[bad] = np.interp(idx[bad], idx[~bad], v[~bad])
        arr[:, j] = gaussian_filter1d(v, 1.5, mode="nearest")
    vel = np.zeros((n, 2))
    vel[1:] = np.diff(arr, axis=0) * fps
    speed = np.linalg.norm(vel, axis=1)
    taps, drags = [], []
    still = (speed < 0.12) & have
    i = 0
    while i < n:
        if still[i]:
            j = i
            while j + 1 < n and still[j + 1]:
                j += 1
            if j - i + 1 >= max(3, int(0.12 * fps)):
                k = (i + j) // 2
                taps.append({"frame": int(k), "uv": [round(float(arr[k, 0]), 4), round(float(arr[k, 1]), 4)]})
            i = j + 1
        else:
            i += 1
    moving = (np.abs(vel[:, 1]) > 0.35) & (np.abs(vel[:, 1]) > np.abs(vel[:, 0]) * 1.5) & have
    i = 0
    while i < n:
        if moving[i]:
            j = i
            while j + 1 < n and moving[j + 1]:
                j += 1
            dy = float(arr[j, 1] - arr[i, 1])
            if j - i + 1 >= 4 and abs(dy) > 0.08:
                drags.append({"from": int(i), "to": int(j), "dy": round(dy, 4)})
            i = j + 1
        else:
            i += 1
    return taps, drags


def run(arg, grow=0.004):
    path = Path(arg)
    if not path.suffix:
        path = DIR / f"{arg}.mp4"
    slug = path.stem
    cap = cv2.VideoCapture(str(path))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    frames, quads, prev = [], [], None
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        frames.append(frame)
        comp = pick(green_mask(frame), prev)
        if comp is None:
            quads.append(None)
            continue
        q, _ = fs.side_lines(comp)
        quads.append(q)
        prev = cv2.dilate(comp.astype(np.uint8), np.ones((31, 31), np.uint8)).astype(bool)
    cap.release()
    missing = sum(q is None for q in quads)
    if missing > len(quads) * 0.2:
        raise SystemExit(f"{slug}: tela verde não encontrada em {missing}/{len(quads)} quadros")
    arr = smooth(quads)
    webm = path.with_name(f"{slug}.dedos.webm")
    enc = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
         "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "24", "-row-mt", "1", "-auto-alt-ref", "0", str(webm)],
        stdin=subprocess.PIPE,
    )
    tips, cover = [], []
    for frame, q in zip(frames, arr):
        rgb, a = matte(frame, q, grow)
        tips.append(fingertip(a, q))
        cover.append(float((a > 0.5).sum()) / max(cv2.contourArea(q.astype(np.float32)), 1))
        enc.stdin.write(np.dstack([rgb, (a * 255).astype(np.uint8)]).tobytes())
    enc.stdin.close()
    enc.wait()
    taps, drags = touches(tips, fps)
    (path.with_name(f"{slug}.screen.json")).write_text(json.dumps({
        "width": w, "height": h, "fps": round(fps, 3),
        "frames": [[[round(float(x), 1), round(float(y), 1)] for x, y in q] for q in arr],
    }) + "\n")
    (path.with_name(f"{slug}.toques.json")).write_text(json.dumps({
        "fps": round(fps, 3),
        "tips": [None if t is None else [round(t[0], 4), round(t[1], 4)] for t in tips],
        "taps": taps,
        "drags": drags,
    }) + "\n")
    out = ROOT / ".cache"
    out.mkdir(exist_ok=True)
    tiles = []
    for i in sorted({0, len(frames) // 2, len(frames) - 1}):
        f = frames[i].copy()
        cv2.polylines(f, [arr[i].astype(np.int32)], True, (80, 0, 255), 3)
        _, a = matte(frames[i], arr[i], grow)
        f[a > 0.5] = (0.5 * f[a > 0.5] + [0, 0, 127]).astype(np.uint8)
        s = 600 / f.shape[0]
        tiles.append(cv2.resize(f, None, fx=s, fy=s))
    cv2.imwrite(str(out / f"footage-green-{slug}.jpg"), np.hstack(tiles))
    print(f"{slug}: {len(frames)} quadros a {fps:g} fps, {missing} sem tela, dedo na tela em {sum(t is not None for t in tips)}, cobertura máx {max(cover):.3f}, {len(taps)} toques, {len(drags)} arrastos · .cache/footage-green-{slug}.jpg")


if __name__ == "__main__":
    for a in sys.argv[1:]:
        run(a)
