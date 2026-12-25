/* DOM and formatting helpers */

export const $ = selector => document.querySelector(selector);

export const app = $('#app');

export function formatNumber(value) {
  return String(Math.floor(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatCompact(value) {
  if (value >= 1e6) {
    return (value / 1e6).toFixed(3).replace(/0+$/, '').replace(/\.$/, '') + 'M';
  }
  if (value >= 1e3) {
    return (value / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return Math.floor(value) + '';
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

export function hexColor(value) {
  return '#' + value.toString(16).padStart(6, '0');
}
