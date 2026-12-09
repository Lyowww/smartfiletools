# Sign-in code emails

Sign-in and sign-up use a 6-digit code. With `RESEND_API_KEY` set, the server (`src/app/api/auth/otp/route.ts`)
creates the code with Supabase, emails it from your own address using Resend, and the browser confirms it with
`verifyOtp`. The code never appears in an API response. Without the key the page falls back to Supabase's own email.

1. Create a free account at resend.com. API Keys → Create (sending access) → `RESEND_API_KEY`.
2. Domains → add `smartfiletools.app` and add the DNS records Resend shows. Until it is verified Resend only
   delivers to your own account email, which is enough for testing (set `MAIL_FROM="SmartFileTools <onboarding@resend.dev>"`).
3. `MAIL_FROM` = `SmartFileTools <noreply@smartfiletools.app>` once the domain is verified.
4. Run `supabase/migrations/0003_otp.sql` (rate-limit log and the `auth_user_exists` helper).
5. Put the same variables in the Vercel project's environment and redeploy.

Limits: one code per address every 30 s, 6 per hour per address, 25 per hour per visitor.
