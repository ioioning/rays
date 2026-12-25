/* Friends screen: tabs, Telegram connection and nickname editing */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { syncMe, onLeaderboard } from '../backend/cloud.js';
import { getTelegramUser } from '../backend/telegram.js';
import { renderFrens } from '../ui/screens/frensScreen.js';
import { uiState } from '../ui/uiState.js';
import { toast } from '../ui/feedback.js';

function setTelegramProfile(profile) {
  state.tg = profile;
  state.nick = (profile.username ? '@' + profile.username : profile.name || 'Racer').slice(0, 14);
  uiState.askTelegram = false;
  saveState();
  syncMe();
  renderFrens();
  toast('Telegram подключён');
}

export function initFrensController() {
  $('#ftabs').addEventListener('click', event => {
    if (event.target.dataset.ft) {
      uiState.frensTab = event.target.dataset.ft;
      renderFrens();
    }
  });

  $('#ftab').addEventListener('error', event => {
    if (event.target.tagName === 'IMG') event.target.style.display = 'none';
  }, true);

  $('#ftab').addEventListener('click', event => {
    const data = event.target.dataset;
    if (data.tg) {
      const telegramUser = getTelegramUser();
      if (telegramUser) {
        setTelegramProfile({
          id: telegramUser.id,
          name: telegramUser.first_name || '',
          username: telegramUser.username || '',
          photo: telegramUser.photo_url || '',
        });
      } else {
        uiState.askTelegram = true;
        renderFrens();
      }
    }
    if (data.tgok) {
      const username = ($('#tgu').value || '').trim().replace(/^@/, '');
      if (!/^[A-Za-z0-9_]{4,32}$/.test(username)) {
        toast('Неверный username');
        return;
      }
      setTelegramProfile({
        id: 0,
        name: username,
        username,
        photo: 'https://t.me/i/userpic/160/' + username + '.jpg',
      });
    }
    if (data.tgoff) {
      state.tg = null;
      saveState();
      renderFrens();
    }
  });

  $('#ftab').addEventListener('change', event => {
    if (event.target.id === 'nick') {
      state.nick = event.target.value.trim().slice(0, 14) || state.nick;
      saveState();
      syncMe();
      renderFrens();
    }
  });

  onLeaderboard(() => {
    if ($('#frens').classList.contains('on')) renderFrens();
  });
}
