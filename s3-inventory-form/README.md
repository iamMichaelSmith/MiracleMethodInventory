# Inventory Checkout Form

Static S3-ready frontend for technician inventory checkouts.

## Architecture

- **S3** hosts the static frontend
- **CloudFront** serves HTTPS
- **API Gateway + Lambda** receive checkout JSON, update Google Sheets, and persist audit records
- **SES** sends an operations receipt (optional `mailto:` fallback when no API URL is set)

## Files

- `index.html` — main form
- `styles.css` — mobile-first styling
- `app.js` — item catalog, validation, payload generation, submission

## Configure submission

Edit the constants at the top of `app.js`:

- `CHECKOUT_ENDPOINT_URL` — live checkout API URL
- `INVENTORY_ENDPOINT_URL` — live inventory stock API URL
- `EMAIL_FALLBACK_TO` — mailbox for the temporary `mailto:` fallback

If `CHECKOUT_ENDPOINT_URL` is blank, the app opens a `mailto:` draft and copies the JSON payload to the clipboard.

## Related n8n workflow

Import `../n8n_inventory_checkout_email_import.json` for a webhook → email intake path. Replace the placeholder from/to addresses before activating.

## Deploy to S3

Upload these files to your bucket root:

- `index.html`
- `styles.css`
- `app.js`

Enable static website hosting or front with CloudFront.

## Payload shape

```json
{
  "type": "checkout",
  "source": "s3_inventory_form",
  "request_id": "uuid",
  "technician": "Technician Name",
  "job": "Optional Job or Customer",
  "timestamp": "2026-06-08T18:00:00.000Z",
  "items": [
    {
      "item_id": "SUP_PAPER_ROLL",
      "item_name": "Paper Roll",
      "category": "Supply",
      "quantity": 2,
      "unit": "per"
    }
  ]
}
```
