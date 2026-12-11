# Canal de denúncias — v1 (fiel ao produto)

Composition `denuncia`, Remotion, 1080×1920, 30 fps, ~72 s (2160 f). Audience: empresa (RH, compliance, gestores). Silent for now, timed for a pt-BR VO later: every beat holds long enough for its VO line (≈2.3 words/s), and VO lines add information instead of reading the screen.

v1 shows only what exists in `.monorepo` today (audit 2026-12-10). The upgrades (protocol lookup, receipt screen, QR/poster, dashboard with SLA, AI triage) are v2, listed at the bottom.

## Look

- Ground `mesh` (soft violet), devices sit on it; violet→iris→azure gradient on the accent word of each headline.
- Gradient moments come from the product itself: the channel's violet cover hero (mobile) and the public page's violet→indigo "Sua voz importa" hero.
- Text: `LineMask` opens each act, `WordRise` opens a step, `Headline` for the rest; one line, one on screen at a time.
- Transitions: `pushThrough` act change, `whipPan` phone ↔ desktop, `zoomBlur` step to step, `focusPull` same screen with new state. Inside one app: `PageSwap` / `ContainerTransform`. No crossfade between two UIs, no hard cuts.
- Taps: `Finger` on phone, `Cursor` on desktop; the camera never moves on a press frame. Details `Pop` out of the device enlarged, the device stays visible.
- Persona: Construtora Horizonte (existing company fixture, 124 colaboradores). The reporter is never shown or named (anonymous); no face.

## Roteiro

| # | t (s) | Device | Beat (real behavior) | Text | VO draft |
|---|---|---|---|---|---|
| 1 | 0–4 | phone | Open on Perfil › painel Empresa; finger taps row "Canal de denúncias". | `WordRise` "Um canal **seguro** no app" | "Todo colaborador da sua empresa tem um canal de denúncias direto no app da Viva Mais." |
| 2 | 4–8 | phone | `ContainerTransform` into channel home: violet cover hero (company, channel title, "Orientações da empresa" box). Tap pill "Nova denúncia". | Headline "Orientações da **sua empresa**" | "Com o nome, as regras e as orientações que vocês definirem." |
| 3 | 8–14 | phone | Form "Nova denúncia": "Conte o que aconteceu". `TypeField`-style typing in Título. Switch "Enviar como anônima" already ON → `Pop` of the switch row: "A empresa não vê quem enviou." | Headline "Anônima **por padrão**" | "A denúncia já começa anônima: a empresa nunca sabe quem enviou." |
| 4 | 14–19 | phone | Tipo chip "Assédio", Gravidade chip "Alta" picked. Scroll (in-screen) to "Quem, onde e quando": Local "Canteiro · Bloco B". | Headline "Tipo e **gravidade**" | "Quem relata escolhe o tipo e a gravidade, e conta onde aconteceu." |
| 5 | 19–23 | phone | Tap "Data aproximada" → sheet "Quando aconteceu", day picked, "Usar esta data". | — (VO only) | "Uma data aproximada já ajuda a apurar." |
| 6 | 23–28 | phone | Descrição filling, counter moving; "Provas" › "Anexar prova": photo + audio rows appear. Tap "Enviar denúncia". | Headline "Fotos, áudios e **vídeos**" | "Dá pra anexar provas: fotos, PDFs, áudios e vídeos." |
| 7 | 28–32 | phone | Toast "Denúncia registrada com segurança." → detail: pill "Recebida", "Protocolo DEN-2026-0152 · registrada em 26/11". Protocol line `Pop`s out. | Headline "Com **protocolo**" | "Ela sai com protocolo, e dá pra acompanhar tudo por aqui." |
| — | 32 | seam | `pushThrough` act change, then phone → desktop by `whipPan`. | `LineMask` "Do outro lado, a **empresa**" | — |
| 8 | 32–38 | desktop | Painel empresarial, sidebar "Saúde e conformidade › Canal de denúncias". Inbox: counters Exibidas / **Urgentes 1 (red)** / Anônimas / Com nova mensagem; new row with violet unread dot, eye-off "Anônimo", "Gravidade Alta", "Recebida". Camera Wide → pane "Denúncias recebidas". | Headline "Tudo numa **caixa de entrada**" | "No painel, o RH vê cada denúncia, o que é urgente e o que tem mensagem nova." |
| 9 | 38–44 | desktop | Cursor "Gerenciar" → detail dialog (960 px). Reporter box `Pop`: eye-off "Identidade protegida pelo canal". Dados da ocorrência + Provas anexadas visible. | Headline "Identidade **protegida**" | "Quem denunciou continua protegido. O que importa é o relato e as provas." |
| 10 | 44–50 | desktop | "Atualizar status": Recebida → Em andamento. Chat: company types "Obrigado pelo relato. Já abrimos a apuração e vamos te atualizar por aqui." → toast "Resposta enviada ao denunciante." | Headline "Converse **sem expor ninguém**" | "A empresa atualiza o status e conversa com quem denunciou, sem saber quem é." |
| — | 50 | seam | `whipPan` desktop → phone. | — | — |
| 11 | 50–55 | phone | Detail: pill "Em andamento", company bubble in "Conversa com a empresa"; reporter replies (violet bubble "Você"): "Aconteceu de novo ontem. Anexei o áudio." | Headline "A resposta chega **no app**" | "Do lado do colaborador, a resposta chega no app, e a conversa continua." |
| — | 55 | seam | `whipPan` phone → desktop. | — | — |
| 12 | 55–61 | desktop | Novo status "Resolvida" → field "Posicionamento da empresa" ("O colaborador vai ver este texto.") typed; "Histórico" timeline with violet dots grows; "Baixar relatório PDF" → toast "Relatório PDF gerado." | Headline "Histórico e **relatório PDF**" | "Ao concluir, a empresa registra o posicionamento, e tudo fica no histórico, com relatório em PDF." |
| — | 61 | seam | `whipPan` desktop → phone. | — | — |
| 13 | 61–65 | phone | Detail: "Resolvida" pill, card "Posição da empresa · Solução adotada pela empresa" `Pop`s out. | Headline "Até o **fim**" | "E quem denunciou vê como terminou." |
| — | 65 | seam | `pushThrough`. | — | — |
| 14 | 65–70 | phone (browser) | Public link `canal-denuncias/…`: "Acesso seguro", violet→indigo hero "Sua voz importa", "Denúncia anônima" box; then amber "Salve seu link de acompanhamento". | `WordRise` "Também **sem login**" | "E com o link público, qualquer pessoa denuncia sem login, sempre anônima." |
| 15 | 70–72 | — | Close: `TwoLineTitle` "Canal de denúncias" / "Anônimo, com protocolo, conversa e PDF." (site copy). No logo overlay (product film rule); swap for `EndCard` only if this ships as an ad. | — | "Canal de denúncias Viva Mais. Anônimo, com protocolo, conversa e PDF." |

## Screens to add (real components + fixtures, in `screens/`)

Mobile (`screens/mobile/`, audience `empresa` journey "Canal de denúncias"):
- `denuncia-perfil`: profile hub with the Empresa panel and its "Canal de denúncias" row (entry, beat 1).
- `denuncia-canal`: `WhistleblowingScreen`, states `default` (1 earlier report), `vazio`.
- `denuncia-nova`: `NewReportScreen`, states `inicio`, `preenchida`, `provas` (scrolled, 2 attachments).
- `denuncia-data`: `OccurredAtSheet`.
- `denuncia-detalhe`: `ReportDetailScreen`, states `recebida`, `andamento` (chat), `resolvida` (Posição da empresa).

Web (`screens/web/`, `panel(...)`, desktop 1440×900):
- `denuncias-inbox`: company page, Caixa de entrada with the new report on top.
- `denuncias-detalhe`: detail dialog over the inbox, states `recebida`, `andamento`, `resolvida`.
- `canal-publico`: public page, states `form`, `enviada`. Needs a narrow (phone-width) render for beat 14; the web build is 1440 only, so this is the one build change (or show it in the desktop frame instead).

Fix while there: `screens/web/painel-empresa.screen.tsx` denúncia fixture uses status codes `IN_REVIEW` / `OPEN`, which don't exist (badges render grey); real ones are `IN_PROGRESS` / `RECEIVED`.

Fixture facts: categories come from the server, so the fixture defines them (Assédio, Conduta inadequada, Segurança no trabalho, Outro); severities Baixa/Média/Alta/Crítica with Alta and Crítica urgent; protocol format `DEN-2026-0152` (front-end shows no real format, invented to match the existing fixture); clock fixed 2026-11-26.

## Not in v1 (v2 upgrade ideas)

1. Receipt screen after sending: big protocol, "salve seu protocolo", next steps.
2. Public "Acompanhar com protocolo" lookup (API exists, no UI).
3. QR code + printable poster for the public link (canteiro, refeitório).
4. Real channel dashboard: trend by category, SLA/prazo per report, tempo médio de resposta.
5. AI triage: suggested category/gravidade, redaction of names before the RH sees the text.
6. Investigator assignment and internal notes.
7. Refreshed public page in the new UI.
