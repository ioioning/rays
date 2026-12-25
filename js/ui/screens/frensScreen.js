/* Friends and leaderboard screen */

import { $, formatNumber, escapeHtml } from '../../core/utils.js';
import { state } from '../../core/state.js';
import { getLeaderboard, getUserId, isCloudReady } from '../../backend/cloud.js';
import { playerRowTemplate } from '../templates.js';
import { uiState } from '../uiState.js';

function myProfile() {
  return {
    nick: state.tg
      ? (state.tg.username ? '@' + state.tg.username : state.tg.name)
      : state.nick,
    photo: state.tg && state.tg.photo,
    races: state.st.races,
  };
}

export function renderFrens() {
  if (
    document.activeElement &&
    document.activeElement.tagName === 'INPUT' &&
    $('#ftab').contains(document.activeElement)
  ) {
    return;
  }

  document.querySelectorAll('#ftabs button').forEach(button => {
    button.classList.toggle('a', button.dataset.ft === uiState.frensTab);
  });

  let html = '';
  if (uiState.frensTab === 'my') {
    if (!state.tg) {
      const usernameInput = uiState.askTelegram
        ? '<div class="pr m0"><input class="inp" id="tgu" placeholder="@username" maxlength="33">' +
          '<button class="tg-ok" data-tgok="1">OK</button></div>'
        : '';
      html +=
        '<div class="trow tg-connect">' +
        '<b>Подключи Telegram</b>' +
        '<span class="sm">Здесь появятся твоя аватарка и ник, а позже и друзья.</span>' +
        usernameInput +
        '<button class="cta" data-tg="1">Connect Telegram</button>' +
        '</div>';
    } else {
      html +=
        '<div class="meta"><span>FRIENDS <span class="blue">(1)</span></span><span></span></div>' +
        playerRowTemplate(0, myProfile(), 'You', true) +
        '<p class="note">Друзья появятся позже. Пока в списке только ты.</p>' +
        '<button class="btn m0" data-tgoff="1">Отключить Telegram</button>';
    }
  } else {
    if (!state.tg) {
      html +=
        '<div class="pr tg-nick-row">' +
        '<input class="inp" id="nick" maxlength="14" value="' + escapeHtml(state.nick) + '" placeholder="Твой ник">' +
        '</div>';
    }
    const myId = getUserId() || 'me';
    const me = myProfile();
    const players = getLeaderboard()
      .filter(player => player.id !== getUserId())
      .concat([{ id: myId, nick: me.nick, photo: me.photo, dt: state.dt, races: state.st.races }]);
    players.sort((a, b) => (b.dt || 0) - (a.dt || 0));
    html += players.slice(0, 50).map((player, index) =>
      playerRowTemplate(index + 1, player, formatNumber(player.dt || 0) + ' DT', player.id === myId),
    ).join('');
    if (!isCloudReady()) {
      html += '<p class="note">Общий рейтинг подключится, когда игра открыта в Claude под аккаунтом. Пока виден только ты.</p>';
    }
  }

  $('#ftab').innerHTML = html;
}
