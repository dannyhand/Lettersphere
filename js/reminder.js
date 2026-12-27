// Daily Puzzle reminder (Android app only; Options → Daily Puzzle reminder).
//
// A notification at the player's chosen time on each of the next two weeks'
// days, skipping today once today's puzzle is done. It's planned again every
// time the app opens and whenever a Daily Puzzle is finished, so a player who
// stops opening the game stops being reminded after two weeks. Uses
// @capacitor/local-notifications (installed by .github/workflows/release.yml);
// tapping a reminder opens today's puzzle.
import { Store, Settings } from './storage.js';
import { Native } from './native.js';
import { Daily, todayKey } from './daily.js';
import { tr } from './i18n.js';

const FIRST_ID = 4100; // notification ids 4100–4113
const DAYS = 14;
const DEFAULT_TIME = '18:00';

/** Capacitor's local notifications plugin (null outside the Android app). */
const notes = () => Native.plugin('LocalNotifications');

export const Reminder = {
  /** Only in the Android app with the notifications plugin. */
  get available() {
    return !!notes();
  },
  /** Has the player turned reminders on? (off by default) */
  get on() {
    return this.available && Settings.get('dailyReminder') === true;
  },
  /** "HH:MM", local time. */
  get time() {
    const t = Settings.get('reminderTime');
    return /^\d\d:\d\d$/.test(t || '') ? t : DEFAULT_TIME;
  },

  /** Turn on (asks Android for permission first). Resolves to true if it's on. */
  async turnOn() {
    const n = notes();
    if (!n) return false;
    let perm = await n.checkPermissions().catch(() => ({}));
    if (perm.display !== 'granted') perm = await n.requestPermissions().catch(() => ({}));
    if (perm.display !== 'granted') return false;
    Settings.set('dailyReminder', true);
    await this.plan();
    return true;
  },

  /** Reminders off: the planned ones are cancelled. */
  async turnOff() {
    Settings.set('dailyReminder', false);
    await this.cancel();
  },

  /** A new time ("HH:MM"): the reminders are planned again for it. */
  async setTime(t) {
    Settings.set('reminderTime', t);
    await this.plan();
  },

  /** Cancel every planned reminder (they use the ids FIRST_ID onward, one a day). */
  async cancel() {
    const n = notes();
    const ids = Array.from({ length: DAYS }, (_, i) => ({ id: FIRST_ID + i }));
    await n?.cancel({ notifications: ids }).catch(() => {});
  },

  /** (Re)plan the next two weeks' reminders. */
  async plan() {
    const n = notes();
    if (!n) return;
    await this.cancel();
    if (!this.on) return;
    const [h, m] = this.time.split(':').map(Number);
    const done = new Set(Store.get('dailyDone', []));
    // the day whose puzzle carries the streak on, if there's one: today, or tomorrow once today's is done
    const carriesOn = Daily.streak() ? Number(done.has(todayKey())) : -1;
    const now = Date.now();
    const list = [];
    for (let i = 0; i < DAYS; i++) {
      const at = new Date();
      at.setDate(at.getDate() + i);
      at.setHours(h, m, 0, 0);
      if (at.getTime() <= now + 60000) continue; // already past today
      if (done.has(todayKey(at))) continue; // today's already done
      list.push({
        id: FIRST_ID + i,
        title: 'Lettersphere',
        body: tr(i === carriesOn ? 'reminder.streak' : 'reminder.ready'),
        schedule: { at, allowWhileIdle: true },
        extra: { daily: todayKey(at) },
      });
    }
    if (list.length) await n.schedule({ notifications: list }).catch(() => {});
  },

  /** Start: plan, re-plan when a Daily Puzzle is finished, open the puzzle when a reminder is tapped. */
  start(openDaily) {
    const n = notes();
    if (!n) return;
    this.plan();
    Store.onChange((key) => {
      if (key === 'dailyDone' && this.on) this.plan();
    });
    n.addListener?.('localNotificationActionPerformed', (e) => {
      const id = e?.notification?.id;
      if (id >= FIRST_ID && id < FIRST_ID + DAYS) openDaily(todayKey());
    });
  },
};
