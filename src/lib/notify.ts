import Parse, {initParse} from './parse';

export type NotificationKind = 'welcome' | 'applied' | 'newApplication' | 'jobLive' | 'talentOffer' | 'offerAccepted' | 'offerDeclined';

export async function pushNotification(
  toUser: Parse.User,
  kind: NotificationKind,
  jobTitle?: string,
) {
  try {
    initParse();
    const n = new Parse.Object('Notification');
    n.set('user', toUser);
    n.set('type', kind);
    n.set('payload', {job: jobTitle || ''});
    const acl = new Parse.ACL();
    acl.setReadAccess(toUser, true);
    acl.setWriteAccess(toUser, true);
    n.setACL(acl);
    await n.save();
  } catch {
    // notification delivery is best-effort
  }
}

export async function listNotifications(user: Parse.User, limit = 20) {
  initParse();
  const q = new Parse.Query('Notification');
  q.equalTo('user', user);
  q.descending('createdAt');
  q.limit(limit);
  return q.find();
}

export async function markAllRead(items: Parse.Object[]) {
  const unread = items.filter((n) => !n.get('readAt'));
  unread.forEach((n) => n.set('readAt', new Date()));
  await Parse.Object.saveAll(unread);
}
