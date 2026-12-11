import json
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import median_filter, gaussian_filter1d

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "remotion/public/footage/gerado"


def bright(frame, ref=None):
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    if ref is None:
        m = (hsv[..., 2] > 215) & (hsv[..., 1] < 30)
    else:
        d = np.linalg.norm(frame.astype(np.float32) - ref, axis=2)
        m = (d < 38) & (hsv[..., 1] < 40)
    m = m.astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return m


def pick(mask, prev):
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    h, w = mask.shape
    best, score = None, 0
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        if area < 0.004 * w * h or x == 0 or y == 0 or x + bw >= w or y + bh >= h:
            continue
        if area / (bw * bh) < 0.6:
            continue
        comp = labels == i
        s = (comp & prev).sum() if prev is not None else area
        if s > score:
            best, score = comp, s
    return best


def side_lines(mask):
    m = mask.astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cnts, key=cv2.contourArea)
    hull = cv2.convexHull(c)
    filled = np.zeros_like(m)
    cv2.fillPoly(filled, [hull], 1)
    hc, _ = cv2.findContours(filled, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    pts = hc[0][:, 0, :].astype(np.float64)
    box = cv2.boxPoints(cv2.minAreaRect(hull)).astype(np.float64)
    box = order(box)
    size = np.linalg.norm(box[2] - box[0])
    lines = []
    for a, b in zip(box, np.roll(box, -1, axis=0)):
        d = b - a
        L = np.linalg.norm(d)
        u = d / L
        rel = pts - a
        t = rel @ u
        dist = np.abs(rel @ np.array([-u[1], u[0]]))
        sel = pts[(t > 0.18 * L) & (t < 0.82 * L) & (dist < 0.04 * size)]
        if len(sel) > 10:
            vx, vy, x0, y0 = cv2.fitLine(sel.astype(np.float32), cv2.DIST_HUBER, 0, 0.01, 0.01).ravel()
            lines.append((np.array([x0, y0]), np.array([vx, vy])))
        else:
            lines.append((a, u))
    quad = np.array([cross(lines[i - 1], lines[i]) for i in range(4)])
    return order(quad), cv2.contourArea(hull)


def cross(l1, l2):
    (p, d), (q, e) = l1, l2
    A = np.array([d, -e]).T
    t = np.linalg.lstsq(A, q - p, rcond=None)[0]
    return p + t[0] * d


def order(q):
    c = q.mean(axis=0)
    ang = np.arctan2(q[:, 1] - c[1], q[:, 0] - c[0])
    q = q[np.argsort(ang)]
    start = np.argmin(q.sum(axis=1))
    return np.roll(q, -start, axis=0)


def track(slug):
    path = DIR / f"{slug}.mp4"
    cap = cv2.VideoCapture(str(path))
    fps = cap.get(cv2.CAP_PROP_FPS)
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    quads, fills, prev, ref = [], [], None, None
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        comp = None
        if ref is not None:
            comp = pick(bright(frame, ref), prev)
        if comp is None:
            comp = pick(bright(frame), prev)
        if comp is None:
            quads.append(None)
            fills.append(0)
            continue
        q, hull_area = side_lines(comp)
        quads.append(q)
        fills.append(comp.sum() / max(cv2.contourArea(q.astype(np.float32)), 1))
        cur = np.median(frame[comp].astype(np.float32), axis=0)
        ref = cur if ref is None else 0.8 * ref + 0.2 * cur
        prev = cv2.dilate(comp.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool)
    cap.release()
    missing = [i for i, q in enumerate(quads) if q is None]
    if len(missing) > len(quads) * 0.2:
        raise SystemExit(f"{slug}: tela não encontrada em {len(missing)}/{len(quads)} quadros")
    arr = np.array([q if q is not None else np.full((4, 2), np.nan) for q in quads])
    idx = np.arange(len(arr))
    for k in range(4):
        for j in range(2):
            v = arr[:, k, j]
            bad = np.isnan(v)
            v[bad] = np.interp(idx[bad], idx[~bad], v[~bad])
            v = median_filter(v, size=5, mode="nearest")
            arr[:, k, j] = gaussian_filter1d(v, sigma=1.5, mode="nearest")
    raw = np.array([q if q is not None else arr[i] for i, q in enumerate(quads)])
    jitter = float(np.abs(raw - arr).max())
    fills = np.array(fills)
    note = None
    if np.median(fills) < 0.93 or fills.min() < 0.85:
        note = f"tela parcialmente coberta ou com reflexo: preenchimento mediano {np.median(fills):.2f}, mínimo {fills.min():.2f}"
    out = {
        "width": w,
        "height": h,
        "fps": round(fps, 3),
        "frames": [[[round(float(x), 1), round(float(y), 1)] for x, y in q] for q in arr],
    }
    if note:
        out["occluders"] = note
    (DIR / f"{slug}.screen.json").write_text(json.dumps(out) + "\n")
    preview(slug, arr)
    print(f"{slug}: {len(arr)} quadros, {len(missing)} interpolados, jitter máx {jitter:.1f}px, preenchimento {np.median(fills):.2f}" + (f" · {note}" if note else ""))


def preview(slug, arr):
    cap = cv2.VideoCapture(str(DIR / f"{slug}.mp4"))
    n = len(arr)
    picks = [0, n // 2, n - 1]
    tiles = []
    for i in picks:
        cap.set(cv2.CAP_PROP_POS_FRAMES, i)
        ok, frame = cap.read()
        if not ok:
            continue
        cv2.polylines(frame, [arr[i].astype(np.int32)], True, (80, 0, 255), 3)
        s = 700 / frame.shape[0]
        tiles.append(cv2.resize(frame, None, fx=s, fy=s))
    out = Path(sys.argv[0]).resolve().parent.parent / ".cache"
    out.mkdir(exist_ok=True)
    cv2.imwrite(str(out / f"footage-screen-{slug}.jpg"), np.hstack(tiles))


if __name__ == "__main__":
    for s in sys.argv[1:]:
        track(s)
