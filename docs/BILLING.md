# Paid Pro plan (Polar)

Polar is the seller of record: it takes the card payment, handles tax and invoices, and pays you out through Stripe
Connect. You do not need a bank agreement or a company for the payment side. Whether Stripe can verify an individual
in Armenia is decided in Polar's payout onboarding, so check that step first (see "Before you start").

How it works: the Plans page calls `/api/billing/checkout`, which creates a Polar checkout tied to the account
(`external_customer_id` = Supabase user id) and sends the person to Polar's page. Polar then calls
`/api/billing/webhook` (signature checked, each event processed once, older events never override newer ones).
That sets `profiles.plan = 'pro'` and `plan_expires_at` to the end of the paid period plus one day, so Pro also
switches itself off if a renewal never arrives. Cancelling keeps Pro until the paid period ends.

## Test site and real site
- `dev.smartfiletools.app` (and localhost) use Polar's **sandbox** (`POLAR_SANDBOX_*`), fake card `4242 4242 4242 4242`.
- `smartfiletools.app` uses the live account (`POLAR_*`) only when `POLAR_LIVE=on`; otherwise Plans shows "Coming soon".
  To go live: finish Polar's account review, then set `POLAR_LIVE=on` on Vercel and redeploy.
- Both hosts use the same database, so a sandbox payment makes that account Pro on the real site too. Test with your own account.

## Before you start
1. Create a Polar account and open **Settings → Payouts**. Complete the Stripe verification as an individual in
   Armenia. If Stripe refuses, Polar cannot pay you; tell me and we choose another way.
2. Run `supabase/migrations/0006_billing.sql` (already applied to the project database).

## Test first, in Polar's sandbox (fake money)
1. Sign up at **sandbox.polar.sh** (separate from production), create an organization.
2. **Products → New**: name "SmartFileTools Pro", recurring, monthly, price **799 in currency AMD** (Polar lists AMD, minimum 200). Copy the product id.
3. **Settings → Access tokens → New**, scopes `checkouts:write` and `customer_sessions:write`. Copy the token.
4. **Settings → Webhooks → Add endpoint**: URL `https://smartfiletools.app/api/billing/webhook`, format Raw, and
   select all `subscription.*` events (a few extras do no harm: unknown events are ignored). Copy the signing secret.
5. Set the variables in Vercel (and `.env.local` to try it locally with a tunnel):
   `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`, `POLAR_PRO_PRODUCT_ID`, `POLAR_ENV=sandbox`, `POLAR_CURRENCY=amd`. Leave `NEXT_PUBLIC_PRO_PRICE` empty: the page then shows "799 ֏".
6. Redeploy, sign in, open Dashboard → Plans → **Upgrade to Pro**, pay with card `4242 4242 4242 4242` (any future
   date, any CVC). Within seconds the Plans page shows "You have Pro". Press **Manage subscription**, cancel, and
   check it says "until <date>. It will not renew."

## Go live
Repeat steps 1-5 on polar.sh (production) with new product, token and webhook secret, set `POLAR_ENV` empty, redeploy.
Make one real payment yourself and refund it from Polar.

## Price: 799 AMD a month
Polar charges about 5% + $0.50 per payment, +1.5% for non-US cards. 799 ֏ is roughly $2, so about a third goes to
fees and roughly $1.40 (about 550 ֏) reaches you per subscriber per month. Balances are held in USD (converted at
the time of payment) and paid out to your Stripe payout account once they pass Polar's minimum payout, which is
USD $10 for most payout currencies. Payout fees (0.25% + $0.25 per payout, and $2 for an account with no payout in
30 days) come on top, so it pays to let the balance build up and withdraw less often. A yearly price (for example 12
months for the price of 10) would cut the share lost to the fixed 50 cents. Check the current numbers on polar.sh/resources/pricing.

## Not built yet
Refund handling, invoices page, yearly plan toggle, and an admin view of subscribers. The `subscriptions` table
holds each subscriber's status for that.
