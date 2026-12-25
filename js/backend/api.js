/* Payment backend HTTP client */

import { PAYMENT_CONFIG } from '../config/payments.js';

export function paymentApiReady() {
  return Boolean(PAYMENT_CONFIG.api);
}

export function postPaymentApi(path, body) {
  return fetch(PAYMENT_CONFIG.api + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(response => response.json());
}
