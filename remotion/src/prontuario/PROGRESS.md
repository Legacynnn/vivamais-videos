# Prontuário build progress (Forja)

Spec: BRIEF.md (v2). Monorepo audited at `a4fb89449` via `git show a4fb89449:<path>`.

## Done
- Brief §11 verify-in-code pass (2026-11-26). Results below, sent to Lumen for brief fix.

## §11 verify results
1. Room default tab = `record` (`Prontuário`) — TRUE (`MedicalRecordHubScreen.tsx:90`; swipe passes no tab, `FloatingVideoCall.tsx:367-379`).
2. Keyboard after send — FALSE. `send()` calls `KeyboardController.dismiss()` (`ask/RoomAskBar.tsx:86-93`): keyboard drops at f 408. Band compact = `(keyboardOpen || sheetEditing&&record || collapsed) && focused` (`MedicalRecordHubScreen.tsx:304,489`) → band back to full after send unless header collapsed. Sheet tabs hidden while editing (`:507`).
3. Stack anims — FALSE for S1/S3/S8.
   - S1: pré-sala is a state of the `video-call` route (`DoctorVideoCallScreen.tsx:240`), route uses `roleStackOptions` = `slide_from_bottom` (`stack-presets.ts:10-14`, `(doctor)/_layout.tsx:28,53`). So Pré-consulta → Antes de entrar slides up from bottom, not from right.
   - S2: `Entrar na chamada` shows button spinner (`loading={starting}`), then `VideoCallLoading` = white `bg-card` + spinner + `Entrando na chamada` (`VideoCallNotice.tsx:9-16`), not a black stage.
   - S3: `medical-record` = `pushScreen` `slide_from_right` (`role-stacks.ts:115`): record slides in from right under the band morph. Band slot sits BELOW `RecordHeader` (`MedicalRecordHubScreen.tsx:470-489`), header h-12 + top inset, slot marginTop 4.
   - S6: finish push = `slide_from_right` (medical-record `_layout.tsx` `screenOptions={pushScreen}`) — TRUE.
   - S8: `toTabsThen` = popToTop (top slides out right) then push `consultation/completed` with default `pushScreen` slide_from_right (`useDoctorStack.ts:27-30`, `FinishFlow.tsx:211`).
4. Finish band — compact band while call active and step != done (`FinishFlow.tsx:178-181,428`); gone at done step. Brief OK.
5. Web quote tile: left column `14:42` (`toLocaleTimeString pt-BR 2-digit`) stacked over `Você`; `⌘↵` is a `<kbd>` inside `Inserir no prontuário` — TRUE. Dialog also shows an article with h3 `Orientações` inside a desk tile, footer `Descartar` + Inserir.
6. Formats — TRUE: pré-consulta `Hoje, 14:30`, `Online · 30 min`, `Pago` + `R$ 180,00`; dossier stats `14:30`/`Hoje · Online`, `18 min`/`Clínica geral`, `R$ 180,00`/`Pago`.
7. `Lembrete do plano` (kind reminder) → `Ok` / `Dispensar` (`plan-nudges.ts:37-47`). Transcript row: caption `Você · 00:42` / `Maria Lima · 01:10` (12px muted medium) over 15px document text; partial = italic muted (`RoomTranscript.tsx:86-101`).
8. Ao vivo detent on 390×844 (top inset 47): dock.y≈99, compact bottom 195 → fraction (844−195−8)/797 = 0.80 → sheet top ≈ y 206.
- Extra: header note `alergia a ibuprofeno` is `text-warning-strong` (amber), not red (`RecordHeader.tsx:160`).

## Brief
- v2.2 approved by Lumen (all verify folded in, nothing left to verify). Watch-out: S3 white loading card may flash 2-4f; send S3 stills (281/287/293) to Corvo early; if glitchy at phone size tell Lumen before fixing.

## Done (build)
- Scaffold: `Prontuario.tsx` (Ground, StageContext stage x88-992 y396-1500, TransitionSeries 3 shots phone-a 0-749 / web 749-1031 / phone-b 1031-1463, whipPan left blur 18 T=18 at 731 and 1013, HeadlineLane, music), `timeline.ts` (HEADLINES, SHOTS, MUSIC), `Headline.tsx`, composition `prontuario` in Root.tsx, music copied to public/prontuario/music.wav.
- jornada kit: `Frame.tsx` StageContext/useStage + fitScale(safe); `pane.tsx` Shot/api/ScreenLayer centre on stage.safe (default = jornada BOX, unchanged behaviour).
- `ports/mobile.ts` (T theme green→violet, R, F, SCREEN, Plex Serif font load), `ports/HugeIcon.tsx`, dep @hugeicons/core-free-icons in remotion/package.json, `PORTS.md` port contract.

## Ports done (Sonnet agents, typecheck clean, NOT yet seen in stills)
All in `ports/`, pure `({ s })` components, 390×844 screen content (wrap in `../jornada/ports/PhoneShell`). Read each file's exported State type before wiring.
- `AiOrb.tsx` `{size,state,t}` real port, spark→azure/iris.
- `PreConsulta.tsx` `{resolve,t,pressed,dim}`; pane `respostas` (r12, bottom partly behind 94px footer → check framing), press `iniciar`; exports StatusBar/Panel/Well helpers. Pain `6 de 10` amber (code). Extra `Pergunte sobre a anamnese` callout under panel (code).
- `PreSala.tsx` `{starting,t,contentOut}`; press `entrar`.
- `CallLoading.tsx` `{t,opacity}` + `Spinner`.
- `CallWindow.tsx` `{t,videoTime,mount,drag,band,bandY,compact,clock,statusLight}`; `callWindowRect()`. mount: pip 274,624,100×140 r16 → full (scene eases 280ms ease-out ≈ 8.4f). band: → x12 y=bandY w366 h206 (compact 96) r24. Lift = video only. Uses useCurrentFrame inside for video. pane `call`, press `grabber`. Self tile = desk-portrait.webp (check it reads female doctor).
- `Room.tsx` RoomState `{t,clock,timer,bandH,editing,keyboard,ask{text,focused,sendVisible 0..1},thread null|{phase,opacity,text},evolucao{mode,text,wash?},orientacoes,toast,pressed,scrollY,enterX,pushedAway}`; ROOM_BAND_TOP 99, FULL 206, COMPACT 96. panes `screen-room`,`evolucao`,`orientacoes`; presses finalizar, ask, send, aceitar, descartar, desfazer, ao-vivo, tab-*. Keyboard 291px. Accepted Evolução under SOAP `Subjetivo` (guess).
- `LiveSheet.tsx` `{t,rise,tab,swap(steady=1),lines,lastFinal,pressed}`, top 206; pane `ao-vivo`, press `tab-transcricao`.
- `Finish.tsx` `{t,scrollY,review,findingIn,sign,step,stepSwap,bandSlot,enterX,pushedAway,pressed}`; FINISH_HEADER 91, FINISH_BAND 108, FOOTER 91; pane `revisao` (~260px scroll), presses gerar/assinar/concluir.
- `Dossier.tsx` `{t,expand,enterX,pressed,fullLines?,time?}`; pane `resumo-card`, `documentos`; press `resumo`. Lower part (Prontuário, Envio panels) not built → white; check wide. prontuario doc icon recoloured by CSS hue-rotate (check).
- `WebSala.tsx` `{sala: SalaState, suggestion: SuggestionBlockState|null, preview: SuggestionPreviewState|null}` wraps jornada Sala, portals block into `[data-part=section-orientacoes]` (pane `orientacoes`), dialog pane `suggest-dialog`; presses aceitar-web, suggest-text, inserir. `WebSuggestion.tsx` constants SUGGESTION_TEXT/QUOTE/APPEND. `react-dom.d.ts` shim for createPortal.
- Assets public/prontuario: doc-receita.webp, doc-prontuario.webp/.png.

## Code facts vs brief (sent to Lumen 2026-11-26)
Certificate line is end of finish scroll body, not footer; `Maria Lima · 18 min` first line of scroll body; writing block = azure-50 wash (AiBlock.tsx:44-57) not violet-50; `Ao vivo` = icon-only wave button (label a11y only); model row `Consulta clínica`·`Tudo salvo` stays during ask; header allergy note ellipsizes at 390; empty section shows `vazio`; thread card has `Continuar no chat` + X; finish step dots show all 3 labels; pré-consulta extra callout + amber pain.

## Session 2 (2026-11-26)
- Port stills done via TEMP comp `prontuario-ports` (`PortSheet.tsx`, registered in Root.tsx; delete both before final). Contact sheets looked right: all 17 phone states + web room + dialog.
- Fixes: self tile → `public/prontuario/julia.jpg` (from assets/people/doctors, white coat; old desk-portrait was a waving woman in a sweater) in CallWindow + PreSala; Finish subtitle margin (text() overrode margin); Room accepted Evolução = plain doc text (no SOAP headings: mobile has none, checked record-modules), pane height held by a hidden suggestion ghost so camera does not jump at the f534 press; PreConsulta `respostas` pane = absolute overlay 400px tall (stops above sticky footer).
- `scenes/shared.ts`: ASK, EVOLUCAO, callClock(frame) (00:07 at f197), pressed(frame, [[f,id]]).
- `scenes/PhoneA.tsx` DONE (B1–B4, f0–749), stills checked at every seam (S1 147, S2 178/187/192, S3 281/284/287/293, ask, stream, accept, sheet, tab swap). Phone wrapped in `isolation: isolate` div (CallWindow z 99999 hid the finger). Finger keys are NUMERIC shot coords (x/y), measured with `Probe` (pane rect; finger point = rect.x+min(w/2,60), centre y). Never use `at:` for targets that appear/vanish: point goes null → finger jumps.
- Open question for Maestro/user: `maria-call.mp4` shows Maria in a white coat with a stethoscope (same woman as maria-lima.jpg); reads as a doctor. Brief fixture, kept.
- Web needs: `sala.record.scroll` so Orientações is in view (record scroll knob exists), Evolução accepted text as `evolucao({ Subjetivo?... })` carrier — web DOES have SOAP headings (salaState EVOLUCAO_HEADINGS), put text under first heading; `sala.clock` '12:04' (baseSala clock '00:00'). SalaState type in jornada/ports/salaState.ts.

## Session 3 (2026-11-26)
- `scenes/Web.tsx` DONE (B5): record scroll 96 (Evolução text under Subjetivo visible in wide, Orientações above ask bar), clock 12:04 ticking, video loops MARIA_CLIP.listening, hover = press-8..+6, Evolução carrier via evolucao({Subjetivo}). After dialog close an invisible `data-pane="suggest-dialog"` placeholder (330,191,620,418) keeps camera from snapping wide on the 968 return move. Cursor arrow 800–1004, numeric keys.
- `scenes/PhoneB.tsx` DONE (B6–End): Room (scroll 0, `evolucao.settled` flag hides PhoneA height ghost so Orientações carrier fits), S6 push Room pushedAway/Finish enterX, band overlay y 99→91 + compact during push, fades with S7 (1238–1243), finish scroll 260 (reset to 0 at step 3 view), review idle/running/done, sign signing→finishing 1224, S8 dossier enterX, resumo expand 1336–1348. Finger numeric from Probe.
- Seams checked in --phone stills: S4 731–749, S5 1013–1031, S6, S7, S8, frames 0/1462. PortSheet + Root entry deleted. No-green hex grep clean. Typecheck clean.
- Known weak: web panes at phone size small (orientacoes 742 px wide → ×1.22); dossier lower panels white in wide; S7 has 1–2 blank frames mid swap (by design old out → new in); maria-call.mp4 open (user).
- Render: `remotion/out/prontuario.mp4`.

## Corvo round 1 → fixes (session 3)
Round 1: Overall 5.5 (Transitions 6, Animation 6, Legibility 4, Product 7). Full list: `CORVO.md` (copied from Corvo's scratchpad).
Fixed:
- B5 legibility: `jornada/ports/Sala.tsx` takes optional `size` (default 1280×800, jornada unchanged); WebSala renders at 1024×640 (`WEB_W/WEB_H`) → orientacoes ×1.47. Record scroll animates 60→420 f774–796 (Evolução carrier in wide, then Orientações mid-window). Camera: wide→orientacoes 770–792, →dialog 854–874, →orientacoes 966–986; dialog placeholder at (202,111,620,418) now sits over Orientações so the return shows the inserted text.
- Finger = per-touch `TOUCHES` segments (`shared.ts` `Touch`): appears ~12 f before a press, lifts 6 f after. No parked finger.
- Single fixed status bar: `ports/SystemBar.tsx` (`SystemBar`, `HidePageBars`, `PAGES_CLASS`); every page clock/StatusIcons carries `data-statusbar` (also jornada PhoneShell StatusIcons + CallWindow) and is hidden inside `.vm-pages`. PhoneA time 14:30 → 14:42 at call mount, light while call full; PhoneB 14:48.
- S7: header + footer button stay opaque (title/label swap only); band fades 1230–1238 on `Finalizando…`.
- Pane wobble: Room `evolucao.final` ghost locks pane while writing (writing block from f418, `F.writing` 418); dossier `resumo-card` pane = absolute ghost at expanded height.
- Dossier: Sonnet agent ported `Prontuário` (data-pane prontuario) + `Envio ao paciente` (data-pane envio) panels; asset public/prontuario/doc-encaminhamento.webp.
Not changed (reasons for Corvo): item 3 clock (brief fixtures 00:07 call vs 14:41/14:42 — Lumen/Maestro call); item 2 white hold (brief S2 timing); items 14/16 bezel/sliver only during camera moves (kit matte interpolation); item 18 keyboard already down by f418 (code: send dismisses keyboard).

## Next
Render round 2 → Corvo round 2 → loop to ≥ 8 → report Maestro.

## Files touched
- remotion/src/prontuario/* (incl. scenes/shared.ts, scenes/Web.tsx, scenes/PhoneB.tsx, ports/SystemBar.tsx, CORVO.md) ; remotion/src/jornada/ports/{Sala.tsx (size prop), PhoneShell.tsx (data-statusbar)} ; remotion/src/Root.tsx ; remotion/src/jornada/kit/{Frame,pane}.tsx (StageContext) ; remotion/package.json (+@hugeicons/core-free-icons, installed with --store-dir /Users/legacyn/Library/pnpm/store/v11) ; remotion/public/prontuario/*

## Session 4 (2026-11-26): Corvo R2 (Overall 7, note corvo-review) → fixes
- Kit `jornada/kit/pane.tsx` (additive, jornada unchanged): FrameKey `clip?`/`clipEase?` (clip matte target/ease separate from camera), Shot `clipKeys?` (own clip timeline), `bound?` (clip intersected with stage.safe ± pad, so chrome slides into the crop).
- Fix 1 dialog slice: Web camera orientacoes→`dialog-rect` ghost (202,123,620,394 = real dialog, probed) 848–868; CLIP keys: orientacoes→wide 846–852 (out-cubic, dimmed window revealed with modal), wide→dialog-rect 852–870. bound 48. Stills OK, dialog never sliced (right edge brushes stage crop 848–854).
- Fix 2 bezel pop: all phone zoom-outs clipEase out-cubic, zoom-ins in-cubic, Shot bound 48 → bezel/status bar slide in at stage edge.
- Fix 3 tabs bleed: Dossier `resumo-live` pane (live card rect); PhoneB resumo keys clip 'resumo-live', camera stays on ghost.
- Fix 4 S7: Finish renders old (ReviewBody, scrolled) and new (DoneBody, scroll 0) bodies overlapped: old 1-(swap/0.34)^2, new out-cubic from 0.15 over 0.4; title/label switch at swap 0.15 with new body rise. PhoneB finish scrollY no longer resets.
- r2 kept at remotion/out/prontuario-r2.mp4; r3 → remotion/out/prontuario.mp4.

## Final polish (Maestro, after Corvo R4 = 8 shippable)
- Dialog edge: camera to dialog-rect ease bezier(.25,0,0,1); dialog whole in frame from f854.
- S2: PreSala out 179-182, loading fade 182-185 → white hold ~6 f (182-188), mount 187 unchanged, total length unchanged.
- Clock: story = call starts 14:30. PhoneA status bar/Room clock 14:30 throughout; LiveSheet `Última às 14:30`; transcript stamps local STAMPS 00:00-00:22 (≤ call clock 00:22 at f647-675). Web 12:04 elapsed + heard 14:42, PhoneB 17:35 elapsed / 14:48, dossier 14:49 already agree.
- Final render remotion/out/prontuario.mp4 (1463 f, 1080x1920); r4 kept as out/prontuario-r4.mp4.

## Corvo
- R4 Overall 8 (Trans 8, Anim 8, Legib 7.5, Truth 8): shippable. Open: maria-call.mp4 (user).
- R1 5.5, R2 7, R3 7.5 (S7 overlap = crossfade of two UIs, house rule; Corvo withdrew R2 overlap advice)
- R3 fixes: S7 sequential (old out 1238-1241 opacity + 8px up, new in from 1241 over 10f, rise 12; title/Concluir switch at 1241); band + its slot held to 1238 then fade with old body, new body laid out without slot (Finish container top = header, old body offset by band); Web dialog open 851-861 (dim window from 846), camera ease bezier(.33,0,.2,1), Web bound 72. r3 kept at out/prontuario-r3.mp4, r4 → out/prontuario.mp4.

## Music swap (Maestro, 2026-11-26, for v3)
- `public/prontuario/music.wav` = `videos/ads/plantao-24h-v2/assets/audio/music-calm-ambient.wav` (52 s) run through ffmpeg `loudnorm=I=-26:TP=-3`, 48 kHz (measured -25.6 LUFS). Gain is baked into the file; code plays it at volume 1.
- `timeline.ts` MUSIC = { src, fadeIn 1.5 s, fadeOut 3 s }; `Prontuario.tsx` Audio: no trimBefore, fade 0→1 over 45 f, 1→0 over the last 90 f.
- Beat sync dropped: no downbeat offset, the BRIEF §276 gate "music on the downbeat / whips on bars 13 and 18" no longer applies. Source/license of the track not recorded (flagged to user by Maestro).
- No render for this alone; it ships with the v3 rebuild.

## v3 rebuild (Lumen handoff 2026-11-26, BRIEF.md v3, v2 in BRIEF.v2.md) — NOT STARTED, plan only
Read in session 4: BRIEF v3 §0, §3–§8 headlines, §9 seams, §12 build, §13 Clarity, B1 table. Order agreed: Lift layer + new pointer on B1 only → `--phone` stills of L1 start/mid/end → Corvo Clarity read → other 8 lifts.
Plan (B1 pass):
- `Prontuario.tsx`: flat `Ground` `#F6F5F9` (check jornada `Ground` props or replace), whip blur 18 → 8, SHOTS phone-a 0–748 / web 748–1064 / phone-b 1064–1520, TOTAL 1520, seams 730/1046 (`timeline.ts`). Drop `BAR`/`bar`.
- `Headline.tsx`: colour ink.900, ACCENT = solid violet.600 (no gradient). `HEADLINES` = §8 H1–H10 + End (frames there).
- New `kit/PhoneStage.tsx` replaces `Shot` for phone scenes: phone 410×864 at ×1.27 centred in stage (540,948) → origin (279.6,399.4); eases to ×(1.27·0.96) about centre while a lift is out. No camera keys.
- New `kit/Lift.tsx`: spec `{ id, slot: f(outline in 6f), out: [a,a+14], back: [b,b+12], side: 'below'|'above', scale 2.4 }`. Element marked `data-lift="l1-resumo-ia"` in the port (AI card in `ports/PreConsulta.tsx`, AnamneseSummaryBlock). Measure with `measure()` from `jornada/kit/pane.tsx` against the phone shell root (unscaled px), live each frame (delayRender like `useRects`). Slot = div over the element in the device: violet.50 fill, 2px violet.400 outline, element radius. Card content = SECOND render of the same screen (screen render fn called twice), wrapped in overflow-hidden rect.w×rect.h box offset by −rect.x/−rect.y, scaled ×2.4 → live identical element. Card: white, 1.5px violet.300 border, radius max(20, r·2.4), shadow `0 24px 60px rgba(34,8,74,.18)`, x centred 540, y = slot bottom + 40 (below) or slot top − 40 − h (above). Path slot rect → card rect, out ease bezier(.2,.8,.2,1), back in-out. Beam = SVG polygon slot near corners → card near corners, fill violet.500 8 %, 2px violet.300 edges.
- New pointer `kit/Tap.tsx` (canvas coords via phone transform): dot ⌀64 violet.600 85 % + 3px white ring + shadow, arc in 12 f from outside device, down at T−8 (scale .82 in 4 f), ripple violet.500 3px ⌀64→180 over 14 f opacity .5→0 + 2nd ring 4 f later, leaves 6 f after T. `pressed()` windows start at T−8. Web: 48px arrow, same timing.
- B1 frames (BRIEF §7): L1 slot 10, lift 14–28, resolve 46 (skeleton out 5 f, text in 10 f), hold to 104, return 104–116, tap Iniciar T 132 (down 124), S1 132–146, pré-sala held, tap Entrar T 178. Retime PhoneA `F` for B1 only first; rest of PhoneA follows §7 B2–B4 (Transcrição tab cut).
- Gates for B1: stills L1 at 12/21/28/60/110/116, tap 124–132, S1 132–146, ground sample #F6F5F9 on frame 0.

## Session 5 (v3 build)
- Kit: `kit/Lift.tsx` (LiftSpec, liftPhase, useLiftRect via measure() on device root, cardTarget at lifted device, LiftLayer slot/beam/card with live second render), `kit/Tap.tsx` (finger/cursor arc 12f, down T−8 scale .82, double ripple, hold, leave 6f, swipe trail; `pressedAt` = down window T−8..T), `kit/PhoneStage.tsx` (phone ×1.27 centred 540,948, ×0.96 while lift out, taps in phone px or card px `on:'card'`). Jornada additive: `Ground` background prop, `PhoneShell` shadow prop.
- timeline v3 (1520, shots 0–748/748–1064/1064–1520, seams 730/1046, H1–H10+End), Headline ink.900 + solid violet.600 accent, ground #F6F5F9, whip blur 8, music fadeOut 36 f.
- PhoneA on PhoneStage with all v3 F frames (B1–B4), Transcrição tab cut, L1 `data-lift="l1-resumo-ia"` on PreConsulta SummaryCard. Stills B1 OK. Clip `remotion/out/prontuario-v3-b1.mp4` (f0–200) → Corvo early Clarity read.
- Corvo B1 read (Clarity ~7.5) kit fixes applied: tone 'dark' = white dot + violet ring + white ripple; aim off-label (left icon / bottom edge `ay`); beam 3px violet.400 + 14 % fill; slot white + dashed 6/4 violet.400 outline; L1 resolve 40, back 100 (reframe ends 112 = next tap arrival). Rule: a lift return must end by the next tap's arrival (T−20).
- Taps measure their target live (`at` = data-press id, `ax/ay` aim fractions, x/y fallback); measure hook retries via rAF when a node is missing (portal mounts after parent effect).
- PhoneA L2 ask (above), L3 AI block (wrapper `data-lift` around writing/suggestion/accepted, ghost keeps final size), L4 nudge. Taps send/aceitar on cards.
- `kit/WebStage.tsx`: window 1024×640 in chrome, pose rest ×0.88 ↔ lift ×0.78 top 396 (786–802 / 1034–1046); cards are reflowed live renders at read width (default 390 ×2.2, L5 416 ×2.1 so `ouvido às 14:42` is not truncated), y ≥ 935, auto-fit to 1500. WebSuggestion split: `PreviewParts` (dialog body, `data-lift=l6-dialog-body`), `SuggestionPreviewCard`, `SuggestionBlockCard`; jornada `Sala` exports `Section` (L7 card). Cursor taps aceitar 854 / text 928 / inserir 976.
- PhoneB on PhoneStage, v3 frames; L8 revisão (Finish ReviewBlock grid ghost = final size, `ghost: true`), L9 resumo (dossier `resumo-card` ghost). `cardTarget`: side from final height, fallback shrinks scale rather than cover slot or headline lane (L8 ends ×2.29).
- Full render → out/prontuario.mp4 (r4 kept as prontuario-r4.mp4).

## Session 6 (v3 R1 fixes, Corvo list 1-8)
1. S1: PreConsulta wrapped in its own `isolation: isolate` layer, incoming page isolated too → scrim/header stay under the new page, no pop at 146.
2. Web: L5 back = 854 (returns 854-866), dialog open 866-876, L6 slot 874 out 880, reveal 892-912, text tap 934, type 938-962, inserir 976 unchanged.
3. Dossier `CONDUTA` local: 'Paracetamol se dor e pausas de tela a cada 50 minutos.' (story.ts untouched).
4. PhoneStage `held()`: phone stays ×0.96 from a lift's return to the next lift's out when the gap < 30 f (L2→L3).
5. Tap `exit` vector + out-cubic leave; swipe exit (-200,160), ao-vivo exit (-220,40). Aims: ask ax .05 (icon), aceitar ax .8 ay 1.25, gerar ax .75 ay 1.3, resumo ax .6 ay 1.04.
6. Swipe trail = 5 px solid violet.400 from touch-down along drag, fades 8 f after up; dot ×1.1 while dragging.
7. Finish ReviewBlock running: block stretches to ghost height, orb 40 thinking + line centred.
8. S8 push ease bezier(.5,0,.25,1) over 1334-1348 (lands ~1346).
Stills checked for each. v3 R1 render kept at out/prontuario-v3r1.mp4.
- Corvo v3 R2: Trans 8, Anim 8, Legib 8, Truth 8.5, Clarity 8, Overall 8 = SHIPPABLE (gate met). Nits fixed after: web dialog close 988-996 eased (after L6 lands; insert at 976), L7 slot 996 out 1002; L9 aim ax .45 ay .14 (header gap). R2 cut kept out/prontuario-v3r2.mp4, final → out/prontuario.mp4.
