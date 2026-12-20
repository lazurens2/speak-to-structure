# Operation Catalog

The catalog is the heart of Speak-to-Structure: **one JSON file per business operation**. The engine is generic; everything specific to a domain or a system lives here.

| File | Operation | Domain | Target |
|---|---|---|---|
| [`purchase-requisition.json`](purchase-requisition.json) | Create a purchase requisition | Procurement | SAP S/4HANA (example mapping) |
| [`meeting-debrief.json`](meeting-debrief.json) | Meeting debrief (composite) | CRM | Salesforce standard objects |

## Format

```jsonc
{
  "id": "purchase-requisition",      // unique, kebab-case, = file name
  "version": "0.1.0",
  "title": "Create a purchase requisition",
  "domain": "procurement",
  "intent": {                         // what the operation does + sample phrases
    "description": "...",
    "examples": ["..."]
  },
  "target": {                         // how to reach the system of record
    "system": "SAP S/4HANA",
    "api": { "type": "OData / BAPI", "service": "...", "bapi": "..." },
    "draft": "native: ... | own draft store: ...",   // Draft-First Posting
    "screens": {                      // Screen Map: fallback for systems without an API
      "transaction": "ME51N",
      "steps": ["..."]
    }
  },
  "fields": [                         // the annotated schema (single operation)
    {
      "key": "budget",
      "label": "Maximum budget excl. tax (€)",
      "type": "text | number | date | select | picklist | lookup | textarea",
      "policy": "exact | inferred | free",   // Field Control Policy
      "required": true,
      "options": ["..."],             // allowed values, or…
      "reference": "costCentres",     // …the reference data the value is checked against
      "inheritable": false            // Same-As Pre-fill: never copied from a reference
    }
  ],
  "composite": true,                  // several operations from one dictation…
  "operations": [                     // …each with its own object, action and fields
    { "id": "update-opportunity", "object": "Opportunity", "action": "create | update | create-if-new | create-many", "fields": [] }
  ],
  "rules": [                          // business rules the Coherence Agent applies
    { "id": "envelope", "severity": "error | warning | suggestion", "profile": "strict", "text": "..." }
  ],
  "action": {                         // optional: what the validated form triggers (Intent-to-Query)
    "type": "query",
    "description": "..."
  }
}
```

## Field Control Policy

| Policy | Rule |
|---|---|
| `exact` | Must be said explicitly; never deduced or computed (**No-Invention Rule**, enforced in code); always confirmed by a human. Amounts, quantities, dates, codes. |
| `inferred` | May be deduced from context, with a confidence score; auto-accepted above a threshold in Permissive profile. |
| `free` | Default or free text, editable, never blocking. |

## Adding an operation

1. Copy an existing file and give it a new `id`.
2. Describe the intent with 2–3 real example phrases.
3. List the fields with their policy: be strict, anything that costs money or has legal weight is `exact`.
4. Describe the target: API first, screens only as a fallback, and how drafts are held.
5. Add the business rules the Coherence Agent should check.
6. Open a pull request.
