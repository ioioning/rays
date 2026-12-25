/* Car upgrade attributes */

export const UPGRADE_STATS = [
  { key: 'pts', name: 'PTS multiplier', describe: l => '+' + 8 * (l - 1) + '% очков за заезд' },
  { key: 'spd', name: 'Top speed', describe: l => '+' + 3 * (l - 1) + '% к максимальной скорости' },
  { key: 'hdl', name: 'Handling', describe: l => '+' + 4 * (l - 1) + '% к скорости поворота' },
  { key: 'time', name: 'Race time', describe: l => '+' + (l - 1) + ' с к таймеру' },
];
