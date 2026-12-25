/* Cloud persistence and global leaderboard (Claude-hosted runtime) */

import { CLOUD_SYNC_DELAY } from '../config/app.js';
import { state } from '../core/state.js';

let db = null;
let uid = null;
let leaderboard = [];
let syncTimer;
const leaderboardListeners = [];

export function isCloudReady() {
  return Boolean(db);
}

export function getUserId() {
  return uid;
}

export function getLeaderboard() {
  return leaderboard;
}

export function onLeaderboard(listener) {
  leaderboardListeners.push(listener);
}

export function syncMe() {
  if (!db || !uid) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    db.doc('players/' + uid)
      .set({
        nick: state.nick,
        dt: state.dt,
        races: state.st.races,
        wins: state.st.wins,
        t: Date.now(),
      })
      .catch(() => {});
  }, CLOUD_SYNC_DELAY);
}

(async () => {
  try {
    const cloud = window.claude;
    if (!cloud) return;
    const [database, user] = await Promise.all([cloud.use('db'), cloud.use('user')]);
    if (!database || !user) return;
    const userId = await user.id();
    if (!userId) return;
    db = database;
    uid = userId;
    db.collection('players')
      .orderBy('dt', 'desc')
      .limit(100)
      .onSnapshot(
        snapshot => {
          leaderboard = snapshot.docs.map(doc => Object.assign({ id: doc.id }, doc.data()));
          leaderboardListeners.forEach(listener => listener());
        },
        () => {},
      );
    syncMe();
  } catch (e) {
    /* cloud features are optional */
  }
})();
