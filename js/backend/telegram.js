/* Telegram Mini App helpers */

export function getTelegramWebApp() {
  return window.Telegram && window.Telegram.WebApp;
}

export function getTelegramInitData() {
  const tg = getTelegramWebApp();
  return tg && tg.initData;
}

export function getTelegramUser() {
  const tg = getTelegramWebApp();
  return (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
}
