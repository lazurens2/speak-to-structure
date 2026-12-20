# Speak-to-Structure

**Say what you need. Validate what matters.**

### ▶ Live demos: [Purchase requisition](https://lazurens2.github.io/speak-to-structure/demo/) · [CRM meeting debrief](https://lazurens2.github.io/speak-to-structure/demo/crm/)

Speak-to-Structure turns a spoken (or free-text) description of a business need into a **structured, checked and ranked business form**, then into an **action** — for example, a shortlist of suppliers able to deliver. The person stays in charge: validation is always a deliberate human act.

Speak-to-Structure is **not** a CRM or an ERP: it is the intelligent input layer that plugs into them (SAP, Salesforce, JDE…).

> Status: early stage. Two working demos (procurement and CRM), an [Operation Catalog](catalog/) format and the [target architecture](docs/architecture.md) are in the repo; the self-hosted engine (Whisper + local LLM) is being built in the open. Star or watch the repo to follow along.

## Repository

| Folder | What's inside |
|---|---|
| [`catalog/`](catalog/) | The **Operation Catalog**: one JSON file per business operation (intent, annotated schema, target API / screens, rules). The heart of the project. |
| [`engine/`](engine/) | Shared engine code: No-Invention Rule, Approximation Flag, review status. |
| [`demo/`](demo/) | Purchase requisition demo. |
| [`demo/crm/`](demo/crm/) | CRM meeting debrief demo (Salesforce-like, mock CRM). |
| [`docs/`](docs/) | [Architecture](docs/architecture.md): Operation Catalog, API vs screens, Draft-First Posting. |

## Try the demos

No build step: open the live demos above, or serve the repo locally (`python -m http.server 8000` at the repo root, then http://localhost:8000/demo/ and http://localhost:8000/demo/crm/). The demos read their operations from `catalog/`, so they must be served over http: opening the HTML file from disk does not work.

**Voice input** offers two engines:

| Engine | Browsers | Privacy | Notes |
|---|---|---|---|
| **Browser speech** | Chrome, Edge | Audio goes to the browser vendor's speech service | Instant, live text; needs internet |
| **Whisper on your device** | Any recent browser (Brave, Firefox, Safari included) | Audio never leaves your machine | Open-source Whisper via [transformers.js](https://github.com/huggingface/transformers.js); ~80 MB model downloaded once, then cached; transcribes after you stop |

### Purchase requisition demo

1. Pick an example (**New request**, **Same as…, but 40**, **Exactly the same as…**), type your own, or click **🎙 Dictate** (voice uses your browser's built-in speech recognition). You can also start from a past request in the picker.
2. Click **Analyse**: fields are extracted, ranked for review and checked.
3. Play with the controls in the header:
   - **Commit / Explore**: validate, or brainstorm with the agent first.
   - **Permissive / Strict**: watch auto-acceptance disappear and certifications become eliminatory.
   - **Assist dial (Quiet / Balanced / Proactive)**: see the Coherence Agent go silent or become talkative. Dismiss any alert with a reason; it lands in the audit trail.
4. Confirm the exact fields and submit.

### CRM meeting debrief demo

1. Load **Meeting with a new contact** (or **Quick call, existing contact**), or dictate your own debrief, then **Analyse**.
2. One dictation becomes several **draft operations**: log the meeting (Event), create the new contact, update the deal (Opportunity, with the previous value shown) and create the follow-up tasks.
3. The **Coherence Agent** flags a possible duplicate contact, a move to negotiation before the quote is sent, a close date pushed back for the 3rd time, the price per licence, a task without a date.
4. Edit, exclude, comment, confirm the exact fields, then **Validate and post (all or none)**: the mock CRM is updated in one transaction (new and changed rows highlighted) and the **Composite API request** is shown.

Standalone, the demos use deterministic local rules for extraction and coherence checks. Plugged into an LLM (Claude today, Ollama in the self-hosted version), extraction becomes free-form and the agent can run a full coherence review and answer questions in Explore mode. Supplier and budget data are fictional.

---

## Why

Business forms — purchase requisitions, insurance claims, inspection reports, staffing requests — are built as static blocks of fields. They assume you are at a desk, that you know the form's structure and codes, and that you will fill everything in order.

So forms get filled late, partially or inconsistently, and the richest information — the context in the person's head — gets lost.

Speak-to-Structure flips this:

- **Free yourself from the PC.** Fill the form from a phone or a headset, on site, at a customer's, between two meetings.
- **Talk naturally.** Explain the situation as a story; the system does the sorting.
- **Review only what matters.** The review screen ranks fields by the attention they need.
- **Trust the numbers.** Amounts, dates and quantities are never guessed.

## How it works

```
 speak / paste  ──►  transcribe  ──►  extract into a schema  ──►  check  ──►  ranked review  ──►  human sign-off  ──►  action
   (phone, PC)      (Whisper)      (LLM + annotated schema)    (rules,        (Confidence-        (explicit,           (supplier shortlist,
                                                               reference      Ranked Review)      audited)             investigation filter…)
                                                               data, agent)
```

## Key ideas (the pattern vocabulary)

| Pattern | What it means |
|---|---|
| **Field Control Policy** | Each field declares its own policy: **Exact** (must be said and confirmed — amounts, dates, quantities), **Inferred** (may be deduced, with a confidence score — category, urgency), **Free** (editable default). |
| **No-Invention Rule** | An Exact value that was not said stays empty. Enforced in code, not only in the prompt: the value must be found word for word in the transcript. |
| **Source-Grounded Field** | Every value points to the words that justify it. |
| **Approximation Flag** | "Around 50k" is kept, but lowered in confidence and flagged for confirmation. |
| **Confidence-Ranked Review** | The review screen reorders itself: to handle now → inferred → validated → optional (folded). |
| **Control Profile** | *Permissive* for routine requests, *Strict* for financial commitments: different thresholds and blocking rules. |
| **Coherence Agent** | An agent that reads the whole form, spots inconsistencies between fields and against reference data, and proposes estimates with their assumptions. |
| **Assist Dial** | *Quiet* / *Balanced* / *Proactive*: experts can calm the agent down; any alert can be snoozed with a reason. |
| **Commit Mode / Explore Mode** | *Commit*: I know what I want, the agent checks. *Explore*: I am still thinking, the agent brainstorms and simulates with me. |
| **Intent-to-Query** | The filled form becomes a filter or a query that triggers the next step. |
| **Same-As Pre-fill** | "Same as the Lyon order, but 40 this time": the system resolves the reference (a past request, a colleague, a template) by similarity, inherits its fields and applies only what you change (**Clone-with-Delta**). Dates and situational fields are never inherited; values that depend on a changed field (a budget after a quantity change) are re-estimated by the agent, not copied. |
| **Human Sign-Off** | Submit stays locked until every Exact field is explicitly confirmed. |
| **Audit Trail by Design** | Transcript, AI proposal and every human correction are kept. |

## Example: procurement

> *"I need 40 laptops for the data team in Lyon. Budget around 50,000 euros excluding tax. Delivery before 15 February 2027, cost centre CC-4410. 32 GB of RAM, a 14-inch screen, ideally an ISO 14001 certified supplier. It's fairly urgent."*

| Field | Policy | Value | Status |
|---|---|---|---|
| Quantity | Exact | 40 | to confirm |
| Max budget (excl. tax) | Exact | 50,000 | **approximate — confirm the exact figure**; uses 83 % of the cost centre's remaining envelope |
| Delivery date | Exact | 2027-02-15 | to confirm |
| Cost centre | Exact | CC-4410 | to confirm, exists in reference data |
| Category | Inferred | IT hardware | 80 % |
| Site | Inferred | Lyon | auto-accepted |
| Certifications | Inferred | ISO 14001 (preferred) | auto-accepted |

**Action:** supplier shortlist filtered by category, delivery site, lead time vs delivery date, order ceiling and certifications — with the reason for every exclusion.

### Explore Mode example: IT services mission costing

> *"Two mission lines: 60 % run (application maintenance), 40 % build. Build at 700 a day, run at 650. Different SLAs for each."*

The Coherence Agent asks: *60/40 of what?* If it is days, then on 200 billable days the budget is €78,000 run + €56,000 build = €134,000, i.e. **58/42 in budget** and a **blended rate of €670/day**. It also flags that run and build are usually billed differently, and that the SLAs still need to be defined for each line.

## Where it fits

| Industry | Process | Action triggered |
|---|---|---|
| Procurement / central purchasing | Purchase requisition | Supplier shortlist |
| Insurance | First notice of loss | Routing + document checklist |
| Insurance | Fraud / abuse screening | Investigation filters → candidate cases |
| IT services / consulting | Mission staffing and costing | Draft quote, margin check |
| Field service & maintenance | Intervention report | Parts order, follow-up ticket |
| Construction & real estate | Site inspection, snag list | Defect list per trade |
| Manufacturing / quality | Non-conformance report | Root-cause form, containment actions |
| Logistics | Damage / incident report | Carrier claim, customer notification |
| Sales / CRM | Visit report | Opportunity update, next steps |
| Public sector | Inspection report | Compliance decision draft |

## Planned stack — free and self-hosted

| Building block | Choice |
|---|---|
| Speech-to-text | [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (open-source Whisper), CPU-friendly |
| Extraction + Coherence Agent | [Ollama](https://ollama.com) with an open model by default; Claude or OpenAI optional via API key |
| Backend | Python, FastAPI |
| Front-end | Plain HTML / JS, no build step |
| Data | PostgreSQL (reference data, audit trail) |
| Deployment | Docker Compose |

The heart of the project is the **annotated schema**: each field declares its policy, whether it is mandatory and which reference data it is checked against. The engine is generic; procurement is the first schema.

## Roadmap

- [x] Clickable prototype of the procurement case (`demo/`)
- [x] English demo with the Coherence Agent (Commit / Explore modes, Assist Dial, alert dismissal)
- [x] Whisper running in the browser (private voice input, any browser)
- [x] Same-As Pre-fill (reference resolution by similarity, Clone-with-Delta)
- [x] Operation Catalog format v0.1 (`catalog/`), demos read their operations from it
- [x] CRM meeting debrief demo: composite operation, draft lifecycle, all-or-none posting, Composite API payload
- [x] Target architecture documented (`docs/architecture.md`)
- [ ] LLM extraction for the CRM demo (Claude / Ollama), driven by the catalog
- [ ] Backend: FastAPI + faster-whisper + Ollama, No-Invention Rule enforced server-side, draft store and audit trail in PostgreSQL
- [ ] `docker compose up` quick start
- [ ] Real Salesforce adapter (Developer Edition org): read accounts/contacts, post via the Composite API after validation
- [ ] Second schema: insurance first notice of loss
- [ ] Third schema: IT services mission costing

## Contributing

Ideas, use cases from your industry and feedback on the patterns are welcome — open an issue.

## Licence

[MIT](LICENSE)
