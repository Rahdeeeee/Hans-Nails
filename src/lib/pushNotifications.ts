import { supabase } from './supabase.js';

type PushSubscriptionStatus = {
  enabled: boolean;
};

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);

  return Uint8Array.from(rawData, (character) => character.charCodeAt(0));
}

function getVapidPublicKey(): string {
  const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY?.trim();
  if (!publicKey || publicKey === 'your-vapid-public-key') {
    throw new Error('VITE_VAPID_PUBLIC_KEY belum dikonfigurasi.');
  }
  return publicKey;
}

async function getCurrentAdminSubscription(): Promise<PushSubscription | null> {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Push notification tidak didukung browser ini.');
  }

  await navigator.serviceWorker.register('/sw.js');
  const registration = await navigator.serviceWorker.ready;
  return registration.pushManager.getSubscription();
}

export async function isAdminPushEnabled(): Promise<PushSubscriptionStatus> {
  if (!supabase) return { enabled: false };

  const subscription = await getCurrentAdminSubscription();
  if (!subscription) return { enabled: false };

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return { enabled: false };

  const { data, error } = await supabase
    .from('admin_push_subscriptions')
    .select('endpoint')
    .eq('endpoint', subscription.endpoint)
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw error;
  return { enabled: Boolean(data) };
}

export async function subscribeAdminPush(): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('Push notification tidak didukung browser ini.');
  }
  if (!('Notification' in window)) {
    throw new Error('Notifikasi sistem tidak didukung browser ini.');
  }

  const permission = await window.Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error(
      permission === 'denied'
        ? 'Izin notifikasi diblokir. Ubah izin situs melalui pengaturan browser.'
        : 'Izin notifikasi belum diberikan.'
    );
  }

  const publicKey = getVapidPublicKey();
  const registration = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const subscriptionData = subscription.toJSON();
  const p256dh = subscriptionData.keys?.p256dh;
  const auth = subscriptionData.keys?.auth;
  if (!p256dh || !auth) {
    throw new Error('Kunci push subscription tidak lengkap.');
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session?.user) throw new Error('Sesi admin tidak ditemukan. Silakan masuk kembali.');

  const { error } = await supabase.from('admin_push_subscriptions').upsert(
    {
      user_id: session.user.id,
      endpoint: subscription.endpoint,
      p256dh,
      auth,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'endpoint' }
  );

  if (error) throw error;
}
