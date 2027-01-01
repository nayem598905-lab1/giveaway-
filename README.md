# Redmi Giveaway Astro Website

Static Astro website with a Cloudflare Worker API for Telegram form submissions.

## Build and deploy

```bash
npm install
npm run deploy
```

The deploy script builds the Astro site into `dist` and deploys the Worker configured in `wrangler.jsonc`.

## Cloudflare secrets

In the `giveaway` Worker, add these as **Secret** bindings in the Production environment:

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

Do not put secret values in this repository.

The Worker serves the built Astro website through the `ASSETS` binding and handles `POST /api/submit` by validating the submitted name and phone number and sending the consented form details to the configured Telegram chat.
