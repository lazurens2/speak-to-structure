# Architecture

Speak-to-Structure is **not** a CRM or an ERP. It is the **intelligent input layer** that plugs into them (SAP, Salesforce, JDE…): people say what they need, the system structures it, a human validates, and the system of record is updated.

## Target flow

```
 voice / text ──► Speak-to-Structure engine ◄──► Operation Catalog
 (phone, field,    extraction · guardrails ·      intent · annotated schema ·
  PC)              Coherence Agent                API / screen path · rules
                          ▲
                          │ read-only checks
                   Reference data (accounts, suppliers, cost centres, contracts…)
                          │
                          ▼
                 Draft and validation  ── review · comment · correct · validate (human)
                          │
                          ▼
                   Write adapters  ── API / BAPI / OData / REST (main) · RPA screens (fallback)
                          │
                          ▼
            Systems of record (SAP · Salesforce · JDE) ── native draft "to validate" when available
```

## Components

| Component | Role | Status |
|---|---|---|
| **Voice capture** | Browser speech (Chrome / Edge), Whisper in the browser, server-side faster-whisper | Browser: done · server: planned |
| **Engine** (`engine/`) | Guardrails (No-Invention Rule, Approximation Flag), field status for review | Shared helpers done · server engine planned |
| **Operation Catalog** (`catalog/`) | One JSON file per business operation | Format v0.1 · 2 operations |
| **Coherence Agent** | Reads the whole draft, checks it against rules and reference data, proposes | Rule-based in the demos · LLM review planned |
| **Draft store** | Holds drafts and their lifecycle when the target has no native draft | In memory in the demos · PostgreSQL planned |
| **Write adapters** | Post validated drafts to the system of record | Mock CRM in the demo · Salesforce adapter planned |
| **Audit trail** | Dictation → AI proposal → corrections → validator → document ids | In memory in the demos |

## Operation Catalog (the index)

A business operation often spans **several screens** in the target system. The catalog describes each operation once — intent, annotated schema, target path (API, or **Screen Map** as a fallback), reference data and rules. See [`catalog/README.md`](../catalog/README.md).

## Reaching the system: API first, screens as a fallback

| | Screens (RPA / UI agent) | APIs / business functions |
|---|---|---|
| Works without an API | ✔ (legacy screens) | ✘ |
| Robustness | Fragile | Robust |
| Speed, traceability, security | Weak | Strong; the target system's own controls apply |
| Role | **Fallback** | **Main path** |

## Draft-First Posting

Never post directly:

- **Native draft** when the system has one (SAP parked documents, purchase requisitions under a release strategy, Salesforce approval processes): the entry appears greyed "to validate" in the user's usual screen and the existing workflow applies.
- **Own draft store** otherwise, with a lifecycle: `draft → in review → validated → posted → confirmed / rejected`, comments and corrections included.
- **All-or-None Posting** for composite operations: e.g. the Salesforce Composite API with `allOrNone: true` — every operation succeeds, or none does.

## Watch points

- **Permissions**: the agent acts with the user's rights, never more.
- **Idempotency**: one dictation can never create two documents.
- **Target-system errors** are surfaced back on the review screen.
- **Catalog maintenance**: versioned, tested, owned — it is the product's real asset.

## Demos

| Demo | Operation | Shows |
|---|---|---|
| [`demo/`](../demo/) | Purchase requisition | Field policies, confidence-ranked review, Coherence Agent with Assist Dial, Same-As Pre-fill, supplier shortlist |
| [`demo/crm/`](../demo/crm/) | Meeting debrief (composite) | One dictation → Event + Contact + Opportunity update + Tasks, draft lifecycle, all-or-none posting to a mock Salesforce-like CRM, Composite API payload |
