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

## Policy pages

Delivery, returns, allergens, terms and privacy are in `apps/storefront/src/app/[countryCode]/(main)/`. Each shows a draft notice until `approved` is set to `true` in `apps/storefront/src/lib/policies.ts`, which must happen before launch. Change `updated` there whenever the wording changes.

The delivery price, minimum order, dispatch days and cut-off come from the admin, so they stay right by themselves. The privacy page names every company that handles customers' details and every cookie: update it when either changes, for example when adding analytics or error tracking.

## Search engines

- Page titles end with `searchName` from `apps/storefront/src/lib/brand.ts`. New public pages should build their title, description and sharing details with `buildPageMetadata` in `apps/storefront/src/lib/util/page-metadata.ts`, and be added to `apps/storefront/src/app/sitemap.ts`.
- The home page describes the business as an online store with no address, because customers can't visit. Keep it matching the Google Business Profile.
- `NEXT_PUBLIC_BASE_URL` must be the live address when the storefront is built. The main address of every page and the sitemap use it.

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

In production, add a webhook endpoint in the Stripe Dashboard for the same events, pointing at `https://thehuntersgrill.co.uk/hooks/payment/stripe_stripe`, and use its own signing secret. The ways to pay are listed in `STRIPE_SESSION_DATA` in `apps/storefront/src/lib/constants.tsx`, where "card" includes Apple Pay and Google Pay. Every one must be turned on in the live Stripe account too, or Stripe rejects all payments. Apple Pay and Google Pay also need the shop's domain registered in Stripe (Settings > Payment method domains) and only appear over HTTPS.

## Order emails

Customers get an email when their order is placed, dispatched (marked as shipped with tracking), cancelled or refunded. Each order's page in the admin lists the emails sent for it, with a button to send one again. Emails go through [Resend](https://resend.com) once `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` and `STOREFRONT_URL` are set and the domain is verified there. Without a key, each email is saved in `apps/backend/.emails` to open in a browser.

Customers who forget their password can ask for a reset link from the sign-in page. The link opens `/reset-password` on the shop, works once and lasts 15 minutes. It is for customers only: admin logins don't get one.

Refund from the order page in the admin, not the Stripe Dashboard: Stripe doesn't tell Medusa about refunds made there, so the customer gets no email.

## Phone alerts

Staff get a phone notification for every new order through the [ntfy](https://ntfy.sh) app, with the items, the total, the dispatch day and a button that opens the order in the admin. The notification has no customer name or address. Without `NTFY_TOPIC`, alerts are written to the server log instead.

To set it up:

1. Make a topic name that can't be guessed. On ntfy.sh anyone who knows it can read the alerts:
   ```bash
   echo "hunters-grill-orders-$(openssl rand -hex 12)"
   ```
   Put it in `NTFY_TOPIC`.
2. On each phone that should get alerts, install the ntfy app (App Store or Google Play), tap **+**, and subscribe to that topic on the same server as `NTFY_URL`. Share the topic name privately, as you would a password.
3. Send a test notification:
   ```bash
   cd apps/backend && npx medusa exec ./src/scripts/ntfy-test.ts
   ```
4. Set `ADMIN_URL` to the admin's address, so tapping a notification opens the order. The admin is only reachable over Tailscale, so it opens only on a phone with Tailscale switched on.

For more privacy, ntfy can run on the shop's own server with a login, so a topic name alone isn't enough to read the alerts. Then set `NTFY_URL` to that server and `NTFY_TOKEN` to an access token for it. iPhones only get instant notifications from a self-hosted server if it sets `upstream-base-url: "https://ntfy.sh"`, which passes ntfy.sh just a message ID, never the text.

## Allergens

Each product's allergen information is entered in the admin, on the product's page, in the **Allergens** panel: what it contains out of the 14 major allergens (with the cereals and nuts named), "may contain" warnings, and the ingredients. The product page shows it as soon as it's published; until then it asks customers with an allergy to get in touch before ordering. The **Products** list has a panel listing products with no allergen information yet. Panels can be moved with the admin's layout settings.

## Order notes

Customers can leave a note of up to 500 characters in their basket. It's kept with the order and shown in the admin on the order's page, in the confirmation email, and on the customer's order page. The phone alert only says there is a note, because ntfy topics are readable by anyone who knows the name.

## Event catering

Customers ask for a quote at `/catering` on the shop. Staff get a phone alert, and the enquiry appears in the admin under **Catering**, where they send a quote with a deposit. The customer gets an email with a link to the quote and pays the deposit on Stripe's own page. Once Stripe confirms it, the enquiry shows as **Booked**, the customer gets a receipt and staff get an alert.

- The usual deposit (50%), when the balance is due (14 days before the event) and how long the deposit can be refunded (up to 14 days before the event) are set at the bottom of the Catering page. Each quote keeps the terms it was sent with. If the event is already within the balance period, the quote form suggests the full amount instead of a deposit.
- Sending a new quote replaces the old one, and the old payment page stops working. A quote can't change once its deposit is paid.
- The customer is told when the balance is due, but it is not collected or tracked online. Collect it yourself.
- To refund a deposit, refund the payment in the Stripe Dashboard (the enquiry shows its payment ID), then close the enquiry.

Deposits have their own Stripe webhook. In production, add an endpoint at `https://thehuntersgrill.co.uk/hooks/catering` for `checkout.session.completed`, `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed`, and put its signing secret in `STRIPE_CATERING_WEBHOOK_SECRET`. Locally, forward the same events:

```bash
stripe listen \
  --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed \
  --forward-to localhost:9000/hooks/catering
```

The ways to pay a deposit are the ones turned on in the Stripe Dashboard (Settings > Payment methods), and American Express is only refused by the Radar rule there.

## Customer spending

The admin's **Customer spending** page ranks customers by what they spent in a calendar year, and each customer's own page shows their total by year. It only tracks: there is no reward yet, and customers don't see it.

- Only orders placed while signed in to an account count. Guest orders never do, even if the customer later claims one into their account.
- The total is money paid less refunds, including delivery. Cancelled orders and catering deposits don't count.
- If a customer asks us to stop, switch it off in **Yearly spend** on their page. That deletes their totals. Switching it on again works them out from their orders.
- Totals are worked out again from the customer's orders each time one is placed, paid, refunded or cancelled, and checked every night at 3am UTC. The rules are in `apps/backend/src/lib/spend.ts`.

## Packing slips

Each order's page in the admin has a **Packing slip** panel with a **Print** button. The A4 slip shows the delivery address and phone number, the dispatch day, the customer's note, and each item with its allergens and a box to tick when it's packed. It has no prices, in case the order is a gift. If a product's allergens haven't been entered, the slip says to check before packing, and a cancelled order's slip says not to send it. The layout is in `apps/backend/src/lib/packing-slip/render.ts`.

## Production

The shop runs on one server with Docker: production and a staging copy, behind Caddy and Cloudflare, with the admin reachable only over Tailscale. Pushes to `main` deploy to staging; production is deployed by hand from GitHub Actions. Setting up the server, backups and rollbacks: [deploy/README.md](deploy/README.md).
