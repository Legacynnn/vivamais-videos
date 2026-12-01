# Corvo review

## Round 1 (render 2026-11-26, 1463 f)

Scores: Transitions 6, Animation 6, Legibility 4, Product truth 7, Overall 5.5. Shippable = 8.

Priority: 1) B5 framing + legibility (items 10–12), 2) S7 blank (item 13), 3) dossier end (item 20), 4) pane wobble (item 15), 5) status bar + finger + clock (items 1–4, 9, 17).

### Seams

1. **S1 · f 141–153.** The incoming page carries its own status bar up from the bottom: two status bars mid-screen at f 142–146. Fix: status bar fixed on the shell, outside the pushed page; only page content moves.
2. **S2 · f 178–187.** White card with `Entrando na chamada` and spinner: label unreadable at phone size; the finger dot sits idle bottom-left over the blank card about 15 f. Fix: hide the finger 4–6 f after the f 169 press; trim the white hold to about 6 f. The grow from the corner (f 187–196) is good, keep it.
3. **S2 · status bar clock.** Pré-sala shows 14:30, the call shows 14:42 with a call clock of 00:07. Fix: one clock for the whole film (call starts about 14:31, status bar = start + call clock); keep `Última às 14:41` and `ouvido às 14:42` consistent with it.
4. **S3 · f 283–286.** The band morph works (shared element visible f 282–286). Same double status bar as S1 while the record slides in. Fix: same as item 1.
5. **S4 · f 749–777.** Clean whip. Web `wide` holds about 28 f past landing and nothing reads there (brief: ≤ 30 f total, establishing only). Fix: start the move to the pane at f 770.
6. **S5 · f 1013–1031.** Direction matches. The exiting element is a 1-line strip, so the seam carries almost nothing. Fix: fixed by items 10–11 (bigger pane on exit).
7. **S6 · f 1055–1067.** OK. No change.
8. **S7 · f 1238–1253.** See item 13.
9. **S8 · f 1266–1300.** Clean push. The finger stays parked bottom-centre after `Concluir` until about f 1300. Fix: lift the finger 4–6 f after the f 1266 press, re-enter on an arc toward the card about f 1320.

### B5 web (worst part)

10. **Legibility, f 797–1013.** At phone size, the `orientacoes` pane at ×1.22 renders the suggestion text at about 7 px; the dialog at ×1.46 renders the quote and the editable text under 8 px. Fail. Fix A: render the web room at a 1024×640 viewport (browser at 125 % zoom): every pane gains ×1.25 (`orientacoes` about ×1.53, dialog about ×1.82). Fix B: sub-panes `suggestion-block` (the block only) for f 802–844 and `suggest-text` (the dialog's editable box, about 540 px) for the typing f 914–948.
11. **Dialog opens off-frame, f 846–870.** The camera holds on the `orientacoes` strip; the strip goes grey under the dim and only a white sliver of the dialog shows top-right (f 858, 862). Fix: frame a rect that already contains the dialog's area before the f 844 press and let the dialog open inside it, or start the move at f 846 together with the dim.
12. **Empty box on the return, f 968–988.** The camera moves from the invisible dialog placeholder: an empty white box with a video sliver (f 972). Hard fail. Fix: drop the placeholder; after the dialog closes (f 966), move 18 f straight from the last dialog rect to `orientacoes`.

### Finish

13. **S7 blank, f 1243–1247.** The screen is almost blank white with a grey button; the band and the `Finalizar consulta` title fade with the body, which reads as a glitch. Fix: keep the header and step dots on (as brief §8); overlap the swap (old out f 1238–1243, new rising from f 1241) so no frame drops below about 60 % content; fade the band out earlier, about f 1226 on `Finalizando…`.

### Animation

14. **Bezel pop, f 548–563.** Zooming out of the pane, the screen shows without a bezel and the toast sits over the status bar area, then the bezel appears. Fix: camera matte from the phone rect, or keep the bezel rendered through the move.
15. **Pane wobble while content grows.** `evolucao` f 436–506 (card y drifts as the stream grows) and dossier `resumo-card` f 1336–1370 (expand). Fix: lock the pane rect to the final height (hidden ghost of the final size) so the camera holds still while content grows.
16. **Black band slivers at pane top.** `ao-vivo` f 608 and f 698, `revisao` f 1095. Fix: inset the pane rect 8 px at the top, or start it below the band.
17. **Parked finger, f 291–340.** The finger sits on `Orientações vazio` in the middle of the record doing nothing. Fix: hide it after the f 281 release and re-enter toward the ask bar about f 340.

### Product truth

18. **Keyboard and band, f 408–424.** After the send, the keyboard drops and the band returns to full size during the camera move. Brief §11 check 2 is still open. Fix: confirm in `RoomAskBar.tsx` / `MedicalRecordHubScreen.tsx:489`; if the keyboard really drops, do it before f 420 so it does not share the camera move.
19. **Clock.** See item 3.
20. **Dossier end, f 1286–1462.** The lower 40 % of the dossier is white in `wide`; the last frame (closing line) is half an empty screen. Fix: build the `Prontuário` and `Envio` panels, or end on the `resumo-card` framing instead of `wide`.

### Checked and fine

No green seen on any frame checked (`Ouvindo` switch violet, orb violet). Seven beats match brief order and copy. Music track present (aac, 48.8 s). `maria-call.mp4` ignored (pending user).
