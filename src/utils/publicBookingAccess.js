const LAST_BOOKING_CODE_KEY = 'last_booking_code';
const LAST_BOOKING_TOKEN_KEY = 'last_booking_token';

export function storeLastBookingAccess(bookingCode, publicToken) {
  window.localStorage.setItem(LAST_BOOKING_CODE_KEY, bookingCode);
  window.localStorage.setItem(LAST_BOOKING_TOKEN_KEY, publicToken);
}

export function getLastBookingCode() {
  try {
    return window.localStorage.getItem(LAST_BOOKING_CODE_KEY) || '';
  } catch (error) {
    console.error('Gagal membaca kode booking terakhir dari localStorage.', error);
    return '';
  }
}

export function getStoredPublicToken(bookingCode) {
  try {
    if (window.localStorage.getItem(LAST_BOOKING_CODE_KEY) !== bookingCode) return '';
    return window.localStorage.getItem(LAST_BOOKING_TOKEN_KEY) || '';
  } catch (error) {
    console.error('Gagal membaca token booking dari localStorage.', error);
    return '';
  }
}
