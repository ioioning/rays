/* Shared HTML templates for player rows */

import { escapeHtml } from '../core/utils.js';

export function avatarTemplate(player) {
  const initial = escapeHtml((player.nick || '?').replace('@', '')[0].toUpperCase());
  const photo = /^https:\/\//.test(player.photo || '')
    ? '<img src="' + escapeHtml(player.photo) + '" alt="">'
    : '';
  return '<div class="av"><span>' + initial + '</span>' + photo + '</div>';
}

export function playerRowTemplate(rank, player, right, isMe) {
  return (
    '<div class="trow' + (isMe ? ' me' : '') + '">' +
    (rank ? '<div class="rk">' + rank + '</div>' : '') +
    avatarTemplate(player) +
    '<div><b>' + escapeHtml(player.nick || 'Racer') + '</b>' +
    '<span class="sm">Number of laps driven: ' + (player.races || 0) + '</span></div>' +
    '<div class="rp">' + right + '</div></div>'
  );
}
