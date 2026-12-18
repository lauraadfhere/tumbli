/**
 * Points ("connects") system — Upwork-style.
 * Stored on Entitlement rows: {user, type: 'points', remaining}.
 * Candidates start with FREE_POINTS (200), companies with EMPLOYER_POINTS (2000).
 * Posting a job costs POST_JOB_COST (50).
 */
import Parse from './parse';

export const FREE_POINTS = 200;
export const EMPLOYER_POINTS = 2000;
export const POST_JOB_COST = 50;

/** Get the user's points wallet, creating it on first use. */
export async function getPoints(user: Parse.User): Promise<{wallet: Parse.Object; balance: number}> {
  const q = new Parse.Query('Entitlement');
  q.equalTo('user', user);
  q.equalTo('type', 'points');
  let wallet = await q.first().catch(() => undefined);

  if (!wallet) {
    wallet = new Parse.Object('Entitlement');
    wallet.set('user', user);
    wallet.set('type', 'points');
    wallet.set('remaining', user.get('accountType') === 'employer' ? EMPLOYER_POINTS : FREE_POINTS);
    const acl = new Parse.ACL(user);
    acl.setPublicReadAccess(false);
    await wallet.save();
  }
  return {wallet, balance: wallet.get('remaining') ?? 0};
}

/** Try to spend `cost` points. Returns the new balance, or -1 when insufficient. */
export async function spendPoints(wallet: Parse.Object, cost: number): Promise<number> {
  const balance = wallet.get('remaining') ?? 0;
  if (balance < cost) return -1;
  wallet.set('remaining', balance - cost);
  await wallet.save();
  return wallet.get('remaining');
}
