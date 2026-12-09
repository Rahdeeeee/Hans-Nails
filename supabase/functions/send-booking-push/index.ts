import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

type BookingRecord = {
  id?: string;
  booking_code?: string;
  customer_name?: string;
  treatment_name?: string;
  booking_date?: string;
  start_time?: string;
  status?: string;
};

type BookingWebhook = {
  type?: string;
  schema?: string;
  table?: string;
  record?: BookingRecord | null;
  old_record?: BookingRecord | null;
};

type PushSubscriptionRow = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function constantTimeEqual(left: string, right: string): boolean {
  const maxLength = Math.max(left.length, right.length);
  let mismatch = left.length ^ right.length;

  for (let index = 0; index < maxLength; index += 1) {
    mismatch |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  }

  return mismatch === 0;
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const webhookSecret = Deno.env.get('BOOKING_WEBHOOK_SECRET');
  if (!webhookSecret) {
    console.error('[send-booking-push] BOOKING_WEBHOOK_SECRET is not configured.');
    return jsonResponse({ error: 'Function is not configured.' }, 500);
  }

  const suppliedSecret = request.headers.get('x-booking-webhook-secret') || '';
  if (!constantTimeEqual(webhookSecret, suppliedSecret)) {
    return jsonResponse({ error: 'Unauthorized.' }, 401);
  }

  let webhook: BookingWebhook;
  try {
    webhook = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  if (webhook.schema !== 'public' || webhook.table !== 'bookings') {
    return jsonResponse({ ignored: true, reason: 'Unsupported table.' }, 202);
  }

  const booking = webhook.record;
  if (!booking || (webhook.type !== 'INSERT' && webhook.type !== 'UPDATE')) {
    return jsonResponse({ ignored: true, reason: 'Unsupported event.' }, 202);
  }

  const isNewBooking = webhook.type === 'INSERT';
  const isReschedule =
    webhook.type === 'UPDATE' &&
    webhook.old_record?.status === 'Ditolak' &&
    booking.status === 'Menunggu Konfirmasi Harga';

  if (!isNewBooking && !isReschedule) {
    return jsonResponse({ ignored: true, reason: 'No push alert for this update.' }, 202);
  }

  const bookingCode = booking.booking_code || booking.id || 'booking';
  const title = isReschedule ? 'Pengajuan Jadwal Baru!' : 'Booking Baru Masuk!';
  const body = isReschedule
    ? `${booking.customer_name || 'Pelanggan'} mengajukan jadwal pengganti untuk ${bookingCode}`
    : `${booking.customer_name || 'Pelanggan'} memesan ${
        booking.treatment_name || 'treatment'
      } (${booking.booking_date || '-'} • ${booking.start_time || '-'})`;
  const message = JSON.stringify({
    title,
    body,
    bookingCode,
    url: '/admin',
  });

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
  const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');

  if (!supabaseUrl || !serviceRoleKey || !vapidPublicKey || !vapidPrivateKey) {
    console.error('[send-booking-push] Required Supabase or VAPID environment is missing.');
    return jsonResponse({ error: 'Function is not configured.' }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let subscriptions: PushSubscriptionRow[];
  try {
    const { data, error } = await supabase
      .from('admin_push_subscriptions')
      .select('endpoint, p256dh, auth');
    if (error) throw error;
    subscriptions = data || [];
  } catch (error) {
    console.error('[send-booking-push] Failed to read push subscriptions.', error);
    return jsonResponse({ error: 'Failed to read push subscriptions.' }, 500);
  }

  if (subscriptions.length === 0) {
    return jsonResponse({ sent: 0, expired: 0, failed: 0 });
  }

  try {
    webpush.setVapidDetails(
      'mailto:admin@hanslashnails.com',
      vapidPublicKey,
      vapidPrivateKey
    );
  } catch (error) {
    console.error('[send-booking-push] Invalid VAPID configuration.', error);
    return jsonResponse({ error: 'Invalid VAPID configuration.' }, 500);
  }

  let sent = 0;
  let expired = 0;
  let failed = 0;

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          message,
          { TTL: 60 }
        );
        sent += 1;
      } catch (error) {
        const statusCode = Number((error as { statusCode?: number })?.statusCode);
        if (statusCode === 404 || statusCode === 410) {
          const { error: deleteError } = await supabase
            .from('admin_push_subscriptions')
            .delete()
            .eq('endpoint', subscription.endpoint);

          if (deleteError) {
            failed += 1;
            console.error(
              '[send-booking-push] Expired subscription cleanup failed.',
              deleteError
            );
            return;
          }

          expired += 1;
          return;
        }

        failed += 1;
        console.error('[send-booking-push] Push delivery failed.', { statusCode });
      }
    })
  );

  return jsonResponse(
    { sent, expired, failed },
    failed > 0 ? 502 : 200
  );
});
