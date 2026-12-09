# Background booking push setup

1. Apply `supabase/migrations/20261209_web_push_subscriptions.sql` to the project.
2. Generate a VAPID key pair with `npx web-push generate-vapid-keys`.
3. Configure these Supabase Edge Function secrets:

   ```sh
   supabase secrets set VAPID_PUBLIC_KEY="PASTE_PUBLIC_KEY" VAPID_PRIVATE_KEY="PASTE_PRIVATE_KEY" BOOKING_WEBHOOK_SECRET="PASTE_LONG_RANDOM_SECRET"
   ```

   `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided by Supabase Edge Functions.
4. Set `VITE_VAPID_PUBLIC_KEY` to the same public key in the local environment and the Vercel project environment, then rebuild/redeploy the frontend.
5. Deploy the function with `supabase functions deploy send-booking-push`.
6. In Supabase Database Webhooks, create a webhook for `public.bookings` on `INSERT` and `UPDATE` and point it to:

   ```text
   https://<project-ref>.supabase.co/functions/v1/send-booking-push
   ```

   Add the header `x-booking-webhook-secret` with the exact value of `BOOKING_WEBHOOK_SECRET`.
7. Sign in to `/admin` and select **Aktifkan Notifikasi Latar Belakang** on each device. The device must grant browser notification permission. iPhone/iPad requires the site to be installed on the Home Screen and opened as a web app.

The function ignores updates other than a customer reschedule from `Ditolak` to `Menunggu Konfirmasi Harga`. Invalid subscriptions returning HTTP 404 or 410 are removed automatically.
