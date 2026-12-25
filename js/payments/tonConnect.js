/* TON Connect payment integration */

import { postPaymentApi } from '../backend/api.js';
import { getTelegramInitData } from '../backend/telegram.js';

export async function requestTonPayment(item) {
  if (!window.tonConnectUI) throw new Error('Подключи TON-кошелёк');
  const order = await postPaymentApi('/ton-order', { item, initData: getTelegramInitData() });
  const result = await window.tonConnectUI.sendTransaction(order.tx);
  const verification = await postPaymentApi('/ton-verify', { order: order.order, boc: result.boc });
  return Boolean(verification.ok);
}
