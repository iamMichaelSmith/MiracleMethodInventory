# Miracle Method Inventory Checkout

Serverless inventory checkout for shop technicians — capture usage at the point of use, update Google Sheets immediately, and keep a durable AWS audit trail.

Built for Miracle Method of Austin to replace ad hoc, memory-driven stock tracking with a mobile-friendly checkout flow.

> The live production URL is intentionally not linked from this public repository.

## Problem

Technicians consumed paints, primers, and supplies every day, but usage was not logged reliably. Spreadsheet counts drifted, shortages showed up late, and reordering stayed reactive.

## Key features

- Mobile-friendly checkout form (paints, primers, supplies with quantity controls)
- Live stock checks before submit
- Serverless AWS backend: validate → update Google Sheets via Maton → DynamoDB audit → SES receipt
- Optional n8n workflow imports for webhook/email and supply-usage paths
- Confirmation summary technicians can screenshot or print

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Hosting | Amazon S3 + CloudFront |
| API | Amazon API Gateway + AWS Lambda |
| Data | Amazon DynamoDB, Google Sheets (via Maton) |
| Secrets | AWS Secrets Manager |
| Email | Amazon SES |
| Automation assets | n8n workflow JSON |

## Architecture

![Architecture diagram](./assets/architecture-direct-sheets.png)

```mermaid
flowchart TD
    A["Technician"] --> B["CloudFront"]
    B --> C["S3 Static Frontend"]
    A --> D["API Gateway"]
    D --> E["AWS Lambda"]
    E --> F["AWS Secrets Manager"]
    E --> G["Maton API"]
    G --> H["Google Sheets Inventory"]
    E --> I["DynamoDB Audit Log"]
    E --> J["Amazon SES Receipt"]
    J --> K["Operations Inbox"]
    H --> L["OpenClaw monitoring"]
    K --> L
    L --> M["Low-stock alerts"]
```

```mermaid
sequenceDiagram
    participant T as Technician
    participant FE as CloudFront + S3
    participant API as API Gateway
    participant L as Lambda
    participant M as Maton / Sheets
    participant DB as DynamoDB
    participant SES as Amazon SES

    T->>FE: Open checkout form
    FE-->>T: HTML / CSS / JS
    T->>API: POST checkout JSON
    API->>L: Invoke handler
    L->>M: Read live stock
    L->>L: Validate quantities
    L->>M: Apply inventory updates
    L->>DB: Store audit event
    L->>SES: Send operations receipt
    L-->>T: Success + confirmation summary
```

## Screenshots

![Checkout form](./docs/images/checkout-form.png)

![Selected items summary](./docs/images/checkout-summary.png)

## Quick start

### Frontend (local)

```bash
cd s3-inventory-form
python3 -m http.server 8080
# open http://localhost:8080
```

Configure endpoints at the top of `s3-inventory-form/app.js`:

- `CHECKOUT_ENDPOINT_URL`
- `INVENTORY_ENDPOINT_URL`
- `EMAIL_FALLBACK_TO` (mailto fallback only; use a non-personal ops address)

### Backend (Lambda)

See [`aws-inventory-backend/README.md`](./aws-inventory-backend/README.md) for required environment variables (`TABLE_NAME`, Maton/Sheets settings, SES addresses, and so on).

Package and deploy `aws-inventory-backend/index.mjs` to Lambda behind API Gateway. Keep Maton credentials in Secrets Manager — never in the browser.

### n8n imports

After import, replace placeholder email addresses (`YOUR_FROM_EMAIL@example.com`, `YOUR_OPS_INBOX@example.com`) and point Google Sheets nodes at your workbook:

- `n8n_inventory_checkout_email_import.json`
- `n8n_supply_inventory_import.json`
- `n8n_diagnostic_import.json`

## Usage

1. Open the CloudFront (or local) form on a phone or desktop.
2. Select technician.
3. Choose paints/primers and supplies with quantities.
4. Submit — backend validates stock, updates the sheet, stores an audit row, and emails a receipt.
5. Review the on-screen confirmation summary.

## Tests

```bash
npm ci
npm run lint
npm test
```

CI runs the same lint + smoke suite on pull requests via GitHub Actions.

## Repository layout

```text
MiracleMethodInventory/
├── aws-inventory-backend/   # Lambda handler
├── s3-inventory-form/       # Static checkout UI
├── docs/images/             # README screenshots
├── assets/                  # Architecture and cover graphics
├── scripts/                 # Smoke tests
├── n8n_*.json               # Importable n8n workflows
└── .github/workflows/ci.yml
```

## What I built / learned

- Turned a shop-floor inventory gap into a serverless checkout pipeline technicians will actually use
- Kept secrets server-side (Secrets Manager + Lambda) while shipping a zero-framework static UI
- Updated Google Sheets at checkout time instead of relying on delayed email parsing for stock accuracy
- Preserved SES receipts and OpenClaw monitoring so operations stayed familiar while the critical path improved

## License

MIT — see [LICENSE](./LICENSE).
