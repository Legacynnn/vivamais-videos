# Jornada reference screenshots

Captures of the real doctor web app (`vivamais-monorepo/apps/web`, branch `feat/doctor-plans-limits`), taken to correct the Remotion ports side by side. 1440×900 viewport at deviceScaleFactor 2 (2880×1800 PNGs), `next dev` with the fake API host, timezone America/Sao_Paulo, browser clock set per capture.

Case: Maria Lima, 34, F, cefaleia tensional, allergic to ibuprofeno. Dra. Júlia Andrade, Clínica Geral. Consultation qui. 13/08/2026 14:30, online video.

## How they were made

Spec: `apps/web/help-videos/jornada-reference.video.ts` and fixtures `apps/web/help-videos/jornada-reference.fixtures.ts` in the monorepo. Both are untracked. Every API call is answered in Playwright, in this order:

1. Overrides in the spec (home, agenda, AI plan, notebook, conversations, slots, etc.).
2. The guided doctor scenario from `packages/guided/src/doctor/scenario.ts`. These are the app's own consultation, record, transcript, summary, signing and prescription fixtures. The consultation id is rewritten to a non-demo id, so the screens run in normal mode, not the guided demo.
3. The e2e doctor session (`e2e/session/*.json`), renamed to Dra. Júlia Andrade.

The scenario is driven server-side (start, record seeding, completion, finalize, sign) to reach each stage. A transform applies Maria's anamnese answers, birth date (1992-03-09) and price (R$ 180) to every object.

Re-run with the dev server on port 3100 (playwright starts it):

```
cd apps/web
JORNADA_REFERENCE_DIR=/Users/legacyn/www/vivamais/vivamais-videos/remotion/src/jornada/reference \
  pnpm exec playwright test -c playwright.videos.config.ts jornada-reference
```

## Files

| File | Route | State / fixtures |
| --- | --- | --- |
| `01-inicio-top.png` | `/doctor` → `/doctor/home/{partner}?tab=menu` | Clock 13/08 14:10. Hero "Próxima consulta · em 20 min" for Maria. Home summary (heatmap, repasse R$ 4.820, 96% attendance, top patients), shortcuts receita/atestado/exames/encaminhamento, 5 consultations today. |
| `02-inicio-full.png` | same | Full height, so the "Próximas consultas" day list (08:30, 10:00, 11:30 done; now-line 14:10; Maria 14:30) and "Pacientes principais" show. |
| `03-agenda-week-free-1430.png` | `/doctor/agenda?view=week&date=2026-08-13` | Week 10–16 ago, 12 consultations, Thursday with 08:30/10:00/11:30/16:00, **14:30 free**. Availability Mon–Fri 08:00–12:00 and 13:30–18:00. |
| `04-agenda-week-booked-1430.png` | same | Same week with Maria booked at 14:30 Thursday. |
| `05-pre-consulta-anamnese-pendente.png` | `/doctor/consultations/{id}` | Clock 14:22. Anamnese `requested`: chip **Anamnese + Lembrar**, "O paciente ainda não respondeu", room open, plan with the two items that don't depend on the anamnese. |
| `06-pre-consulta-anamnese-respondida.png` | same | Anamnese submitted (motivo, dor cabeça/nuca 6/10 aperto, no medications, allergy ibuprofeno). **Resumo da IA** plus the full **Plano da consulta**: 4 items with Importante/Crítico/Informativo levels, the summary line and quick asks. |
| `08-sala-padrao.png` | `/doctor/consultations/{id}/room` | Status in_progress, 08 min elapsed, record filled (SOAP, CID G44.2, Paracetamol 750 mg receita), "Organizar" tour dismissed. Video column shows **"Você ainda não está na chamada"** (see limits). |
| `09-sala-transcricao.png` | same | Transcrição panel open, with the scenario's 5 transcript lines and "Ao vivo". |
| `10-sala-ia-da-consulta.png` | same | **IA da consulta** beside the record, with one exchange (analgesic question and paracetamol/dipirona answer) loaded from the plan's conversation. |
| `11-sala-plano.png` | same | **Plano da consulta** sheet from the widget's "Plano 0/4". |
| `12-sala-finalizar-encerrar-chamada.png` | same | Finalizar sheet at step 1, **Encerrar chamada** ("Pedir ao paciente para encerrar"). |
| `13-sala-finalizar-revisar-e-assinar.png` | same | After the patient's completion: step 2 **Revisar e assinar**. Pendências, Receita Simples + Prontuário completo, patient toggles, "Assinar 2 documentos". |
| `14-pos-consulta-topo.png` | `/doctor/consultations/{id}` | Completed (14:31–14:53, 22 min), clock 15:20. Tabs, Resumo da IA + Do prontuário, Reconsulta card, Pagamento R$ 180 Pago, Histórico. |
| `15-pos-consulta-full.png` | same | Full height of the whole CloseView. |
| `16-pos-consulta-documentos.png` | same, tab Documentos | Receita Simples signed, Prontuário completo not signed, then the Prontuário section. |
| `17-pos-consulta-transcricao.png` | same, tab Transcrição | Anamnese context, Envio ao paciente ("Fica só com você" + Enviar), Transcrição with 5 turns. |
| `18-pos-consulta-reconsulta.png` | same, "Marcar reconsulta" clicked | Reconsulta card expanded with the day picker and free online slots (fake `/partners/slots/`). |
| `19-super-ia-vazio.png` | `/doctor/ai` | Empty state, no conversations in the list. |
| `20-super-ia-paciente-nova-conversa.png` | `/doctor/ai?patient={patient}` | New conversation scoped to Maria Lima: patient chip and patient suggestions. |
| `21-super-ia-conversa-paciente.png` | `/doctor/ai/{conversation}` | Patient-scoped conversation with one Q&A, listed under "Hoje". |
| `22-sala-video-ao-vivo-guiada.png` | `/doctor/consultations/7e57c0a1-…0001/room` (guided demo id) | **Live call**, reachable only through the consulta guiada: Maria's recorded clip in the video tile, the transcript widget line, and an empty record. The guided bar is hidden and "Demonstração" is replaced with "Lima" in the DOM. |

## Limits

- **Live video in the normal room**: the real call needs Stream Video (token plus websocket), which can't be faked, so 08–13 show the "Você ainda não está na chamada / Entrar na chamada" state with your own camera placeholder. `22` is the closest live look. It is the guided-mode room, where the plan, IA, chat and notes are disabled by design, the notes panel shows "Não carregou", the patient's age shows as 38 (the guided fixture's birth date), and the record is empty.
- **Receita PDF preview** (12, 13): the preview is a backend-generated PDF. The guided demo PDF doesn't render in headless Chrome, so the panel shows "Não deu para mostrar este PDF aqui."
- **Prontuário completo** is unsigned in 16, because the fake signing only signs the receita.
- Some avatars render very large (pré-consulta header, "Pacientes principais" on Início). That is how this branch renders them under `next dev`; check it against production before copying the size.
- Not captured: the IA reply streaming in (`/ai/runs/stream/`). The exchanges are loaded from saved conversation history.
