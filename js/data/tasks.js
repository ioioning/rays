/* In-game tasks. Progress functions receive the current game state. */

export const TASKS = [
  { id: 'ch', title: 'Подпишись на канал Drifterz', reward: 300, icon: 'plane', social: true },
  { id: 'chat', title: 'Вступи в чат гонщиков', reward: 200, icon: 'plane', social: true },
  { id: 'x', title: 'Читай нас в X', reward: 200, icon: 'share', social: true },
  { id: 'inv', title: 'Расскажи другу об игре', reward: 400, icon: 'share', social: true },
  { id: 'r3', title: 'Проедь 3 заезда', reward: 300, icon: 'flag', goal: 3, progress: s => s.st.races },
  { id: 'w2', title: 'Победи 2 раза', reward: 500, icon: 'trophy', goal: 2, progress: s => s.st.wins },
  { id: 'b150', title: 'Набери 150 PTS за заезд', reward: 600, icon: 'flag', goal: 150, progress: s => s.st.best },
  { id: 'car', title: 'Купи вторую машину', reward: 400, icon: 'garage', goal: 1, progress: s => Object.keys(s.own).length - 1 },
];
