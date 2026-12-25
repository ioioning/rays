/* Telegram Stars payment integration */

import { postPaymentApi } from '../backend/api.js';
import { getTelegramWebApp } from '../backend/telegram.js';

export async function requestStarsPayment(item) {
  const tg = getTelegramWebApp();
  if (!tg || !tg.openInvoice) throw new Error('Stars работают только внутри Telegram');
  const invoice = await postPaymentApi('/invoice', { item, initData: tg.initData });
  return await new Promise(resolve => {
    tg.openInvoice(invoice.url, status => resolve(status === 'paid'));
  });
}
