# Connecting Razorpay (online membership-fee payments)

Approved members whose fee is **Pending** see a **Pay ₹20,000** button on their member card at `/account`. It opens Razorpay Checkout (UPI, cards, net banking, wallets). When the payment succeeds, the website checks it with Razorpay, sets the fee to **Paid** and adds a note on the application in `/admin` (amount, method and Razorpay payment id). The amount is the joining fee plus the annual fee from `src/data/site.ts`.

Until the keys below are set, nothing changes: members see "Our team will share how to pay your membership fee".

Do these steps yourself in your own accounts; never paste keys into chats or emails.

## 1. Create the account

1. Sign up at **dashboard.razorpay.com** with the company's details.
2. Razorpay works in **Test mode** straight away. To take real money, complete **activation** (company KYC: PAN, GST if registered, bank account, director details).
3. Razorpay checks the website before activating it. It must show:
   - **Terms** (`/terms`), **Privacy policy** (`/privacy`) and **Contact us** (`/contact`): already on the site.
   - **Pricing**: the membership fees on `/join` and `/chapters`: already on the site.
   - **A refund and cancellation policy** (`/refunds`): drafted on the site, linked from the footer, the terms and the payment box. The client must confirm its choices (7-day cooling-off, joining fee non-refundable after that, response times) and name a grievance officer in `src/app/(site)/refunds/page.tsx`. Have your lawyer review it with the rest of the terms.

## 2. Create the database table

In Supabase **SQL Editor**, run [`supabase/migrations/0007_payments.sql`](../supabase/migrations/0007_payments.sql). (The local development database creates it automatically.)

## 3. Add the API keys

In the Razorpay dashboard: **Account & Settings → API Keys → Generate key** (in Test mode first).

| Razorpay | Put it in |
|---|---|
| Key Id (`rzp_test_…` / `rzp_live_…`) | `RAZORPAY_KEY_ID` |
| Key Secret | `RAZORPAY_KEY_SECRET` (**secret**) |

Locally: `.env.local`, then restart `npm run dev`. On Vercel: Project → Settings → Environment Variables, then redeploy.

## 4. Add the webhook (strongly recommended)

The webhook records a payment even when the member closes the browser right after paying. Without it the payment is still found the next time they press **Pay**, but staff would not see it until then.

1. Razorpay dashboard: **Account & Settings → Webhooks → Add new webhook**.
2. **URL:** `https://myyuvan.com/api/razorpay/webhook`
3. **Secret:** make up a long random string (e.g. `node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"`) and put the same value in `RAZORPAY_WEBHOOK_SECRET`.
4. **Events:** tick `payment.captured` and `order.paid`.

Webhooks are set up separately for Test and Live mode; add one in each.

## 5. Check it works (Test mode)

1. Apply at `/join` with a mobile number you can log in with.
2. In `/admin`, open the application and set **Stage: Approved** (fee stays **Pending**).
3. Log in at `/account` with that number, press **Pay**, and pay with one of Razorpay's [test cards or test UPI ids](https://razorpay.com/docs/payments/payments/test-card-details/).
4. The member card shows **Fee: Paid**, and the application in `/admin` shows the payment and a "Membership fee paid online" note.

## Going live

1. Once activated, switch the dashboard to **Live mode**, generate live keys and replace `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` on Vercel.
2. Add the live-mode webhook (step 4) and update `RAZORPAY_WEBHOOK_SECRET` if you used a different secret.
3. Redeploy, then make one small real payment to check, and refund it from the Razorpay dashboard.

**Automatic capture:** keep Razorpay's default (payments captured automatically). If it is ever turned off, the website captures each payment itself when it confirms it.

**Refunds** are made from the Razorpay dashboard. After a refund, set the fee back to **Pending** (or **Waived**) in the application's Membership panel.
