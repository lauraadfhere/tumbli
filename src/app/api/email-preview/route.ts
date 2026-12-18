import {NextRequest, NextResponse} from 'next/server';
import {notificationEmail} from '@/lib/email';
import type {NotificationKind} from '@/lib/notify';

const KINDS: NotificationKind[] = ['welcome', 'applied', 'newApplication', 'jobLive', 'talentOffer', 'offerAccepted', 'offerDeclined'];

/** GET /api/email-preview?kind=applied — renders a branded email template for preview. */
export function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get('kind') ?? 'welcome';
  const kind = (KINDS as string[]).includes(raw) ? (raw as NotificationKind) : 'welcome';
  const origin = req.nextUrl.origin;
  const msg = notificationEmail(kind, 'Senior Frontend Engineer', origin);
  return new NextResponse(msg.html, {headers: {'content-type': 'text/html; charset=utf-8'}});
}
