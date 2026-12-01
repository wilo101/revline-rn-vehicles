// Local daily reminder. Scheduled on the phone by the OS through Notifee. No server, no push service, no account.
import {Platform} from 'react-native';
export const HOURS = [16, 18, 20];
export const hourLabel = (h: number) => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'PM' : 'AM'}`;
export type Result = {ok: true} | {ok: false; error: string};
export const reminderAvailable = () => Platform.OS !== 'web';
const ID = 'daily-stock-reminder';
const CHANNEL = 'stock-reminders';
// Next occurrence of hour:00 local time, strictly in the future.
export const nextAt = (hour: number, now: Date) => { const t = new Date(now); t.setHours(hour, 0, 0, 0); if (t.getTime() <= now.getTime()) t.setDate(t.getDate() + 1); return t.getTime(); };
export async function enableReminder(hour: number, now: Date = new Date()): Promise<Result> {
  if (!reminderAvailable()) return {ok: false, error: 'Reminders need the phone app. They are not available in the web preview.'};
  try {
    const nf = require('@notifee/react-native'); const notifee = nf.default;
    const perm = await notifee.requestPermission();
    if (perm.authorizationStatus === nf.AuthorizationStatus.DENIED) return {ok: false, error: 'Notifications are turned off for Revline in the phone settings. Turn them on there, then try again.'};
    const channelId = await notifee.createChannel({id: CHANNEL, name: 'Stock reminders', importance: nf.AndroidImportance.DEFAULT});
    await notifee.createTriggerNotification(
      {id: ID, title: 'Vehicles waiting', body: 'Open Revline and publish or assign the vehicles that are still waiting.', android: {channelId, pressAction: {id: 'default'}}},
      {type: nf.TriggerType.TIMESTAMP, timestamp: nextAt(hour, now), repeatFrequency: nf.RepeatFrequency.DAILY},
    );
    return {ok: true};
  } catch {
    return {ok: false, error: 'The reminder could not be scheduled on this phone.'};
  }
}
export async function disableReminder(): Promise<Result> {
  if (!reminderAvailable()) return {ok: true};
  try { const nf = require('@notifee/react-native'); await nf.default.cancelTriggerNotification(ID); return {ok: true}; } catch { return {ok: false, error: 'The reminder could not be turned off. Try again.'}; }
}
