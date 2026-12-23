# The Hunters' Grill

Online shop for The Hunters' Grill: frozen African grill food delivered across mainland Great Britain.

- `apps/backend`: Medusa 2 (commerce API, admin at `/app`, business rules)
- `apps/storefront`: Next.js storefront (restyled to the black-and-gold mockup)

Project conventions, commands and off-limits paths are in [AGENTS.md](./AGENTS.md).

## Requirements

- Node 22.23+ (`nvm use` reads `.nvmrc`)
- Docker (Postgres 16 and Redis 7 for local development)
- npm (the workspace package manager; do not add another lockfile)

## First run

```bash
nvm use
docker compose -f docker-compose.dev.yml up -d --wait   # Postgres on 5433, Redis on 6379
npm install

cp apps/backend/.env.template apps/backend/.env          # then generate the three secrets
cp apps/storefront/.env.template apps/storefront/.env.local

cd apps/backend
npx medusa db:migrate                                    # schema + Hunters' Grill seed
npx medusa user -e you@example.com -p <password>         # admin login
cd ../..
```

Put the storefront publishable key in `apps/storefront/.env.local`. It is the "Storefront" key under Settings > Publishable API keys in the admin.

## Daily development

```bash
npm run backend:dev       # http://localhost:9000, admin at http://localhost:9000/app
npm run storefront:dev    # http://localhost:8000
```

## What the seed creates

`apps/backend/src/migration-scripts/initial-data-seed.ts` runs once per database:

- Store "The Hunters' Grill", GBP only
- Region "United Kingdom" (GB), 0% tax rate (not VAT registered)
- Shipping option "DPD Next Day", flat GBP 9, mainland Great Britain
- Sales channel "Online shop" with publishable key "Storefront"
- Categories and products from the original mockup (`apps/backend/src/lib/catalogue.ts`), with placeholder descriptions, no photos and empty allergen lists. Smoked meats are "price on request".

Payments: set `STRIPE_API_KEY` and `STRIPE_WEBHOOK_SECRET` in `apps/backend/.env` and `NEXT_PUBLIC_STRIPE_KEY` in `apps/storefront/.env.local`, then see [Payments](#payments).

## Storefront: where things live

- Contact details, social links and the shop's name: `apps/storefront/src/lib/brand.ts`
- Colours: the theme block at the top of `apps/storefront/src/styles/globals.css`, and `brand` in `tailwind.config.js`
- Home page sections: `apps/storefront/src/modules/home/components/`
- Minimum order, dispatch days and delivery area come from Medusa Admin (Settings > Delivery and dispatch). The delivery charge shown on pages is the region's `shipping_rate` metadata, so change it together with the DPD shipping option.
- Products without a price show "Price on request" with a WhatsApp link. Add a price in Medusa Admin and they can be bought.

## Payments

Customers can pay by card, Apple Pay, Google Pay, PayPal or Pay by Bank. Cards and PayPal are held at checkout and charged only once the order exists (`apps/backend/src/subscribers/order-placed-capture-payment.ts`), so a refused order never takes money. American Express is refused in Stripe's payment form.

Pay by Bank can't be held: the money moves when the customer approves it. If the order is then refused, Medusa refunds it when Stripe's webhook arrives, so the webhook must always be set up.

Once per database, after setting `STRIPE_API_KEY`, make Stripe the only way to pay. This also turns off "Manual Payment", which places orders without taking money:

```bash
cd apps/backend && npx medusa exec ./src/scripts/use-stripe-only.ts
```

While testing payments locally, forward Stripe's updates to the backend:

```bash
stripe listen \
  --events payment_intent.succeeded,payment_intent.payment_failed,payment_intent.canceled,payment_intent.processing,payment_intent.requires_action,payment_intent.amount_capturable_updated,payment_intent.partially_funded \
  --forward-to localhost:9000/hooks/payment/stripe_stripe
```

In production, add a webhook endpoint in the Stripe Dashboard for the same events, pointing at `https://<api domain>/hooks/payment/stripe_stripe`, and use its own signing secret. The ways to pay are listed in `STRIPE_SESSION_DATA` in `apps/storefront/src/lib/constants.tsx`, where "card" includes Apple Pay and Google Pay. Every one must be turned on in the live Stripe account too, or Stripe rejects all payments. Apple Pay and Google Pay also need the shop's domain registered in Stripe (Settings > Payment method domains) and only appear over HTTPS.
