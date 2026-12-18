import type {NotificationKind} from './notify';

export interface EmailMessage {
  subject: string;
  html: string;
  text: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const BRAND_YELLOW = '#ffd900';
export const BRAND_BLACK = '#18181b';

/**
 * Risette-branded email shell — table-based, inline CSS (email-client safe).
 * Logo is a pure-HTML » tile so it renders even with remote images blocked.
 */
export function brandedEmail({
  heading,
  bodyHtml,
  ctaLabel,
  ctaUrl,
  preheader = '',
}: {
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  preheader?: string;
}): string {
  const cta =
    ctaLabel && ctaUrl
      ? `<tr><td style="padding:24px 40px 0;" align="left">
          <a href="${esc(ctaUrl)}" style="display:inline-block;background:${BRAND_BLACK};color:${BRAND_YELLOW};font:bold 14px Arial,Helvetica,sans-serif;text-decoration:none;padding:12px 26px;border-radius:6px;">${esc(ctaLabel)}</a>
        </td></tr>`
      : '';
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</div>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e4e4e7;">
    <tr><td style="background:${BRAND_YELLOW};padding:20px 40px;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="background:${BRAND_BLACK};color:${BRAND_YELLOW};font:bold 20px Arial,Helvetica,sans-serif;width:34px;height:34px;border-radius:6px;text-align:center;vertical-align:middle;">&#187;</td>
        <td style="padding-left:10px;font:bold 20px Arial,Helvetica,sans-serif;color:${BRAND_BLACK};letter-spacing:-0.5px;">Risette</td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:32px 40px 8px;font:bold 22px Arial,Helvetica,sans-serif;color:${BRAND_BLACK};">${esc(heading)}</td></tr>
    <tr><td style="padding:8px 40px 0;font:15px/1.6 Arial,Helvetica,sans-serif;color:#3f3f46;">${bodyHtml}</td></tr>
    ${cta}
    <tr><td style="padding:32px 40px;font:12px/1.5 Arial,Helvetica,sans-serif;color:#a1a1aa;border-top:1px solid #f4f4f5;margin-top:32px;">
      Sent by Risette &mdash; your CV &amp; job-search workspace.
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}

/** Ready-made templates matching the in-app Notification kinds. */
export function notificationEmail(kind: NotificationKind, jobTitle: string, appUrl: string): EmailMessage {
  const app = appUrl.replace(/\/$/, '');
  switch (kind) {
    case 'welcome':
      return {
        subject: 'Welcome to Risette',
        text: 'Welcome to Risette — pick a pre-filled template, tailor it to the role, and export to PDF, Word or LaTeX.',
        html: brandedEmail({
          heading: 'Welcome to Risette',
          preheader: 'Your CV workspace is ready.',
          bodyHtml: `<p style="margin:0 0 12px;">Your workspace is ready. Pick a <b>pre-filled template</b>, tailor it to the role, and export to PDF, Word or LaTeX.</p><p style="margin:0;">You can also scan your CV against a job description with the built-in ATS check.</p>`,
          ctaLabel: 'Create your CV',
          ctaUrl: `${app}/app/cv/new`,
        }),
      };
    case 'applied':
      return {
        subject: `Application sent${jobTitle ? ` — ${jobTitle}` : ''}`,
        text: `Your application${jobTitle ? ` for ${jobTitle}` : ''} was sent. Track it from your dashboard.`,
        html: brandedEmail({
          heading: 'Application sent',
          preheader: jobTitle ? `Your application for ${jobTitle} is in.` : 'Your application is in.',
          bodyHtml: `<p style="margin:0;">Your application${jobTitle ? ` for <b>${esc(jobTitle)}</b>` : ''} was submitted with your CV attached. Track its status from your dashboard.</p>`,
          ctaLabel: 'View applications',
          ctaUrl: `${app}/app`,
        }),
      };
    case 'newApplication':
      return {
        subject: `New application${jobTitle ? ` — ${jobTitle}` : ''}`,
        text: `A candidate applied${jobTitle ? ` to ${jobTitle}` : ''}. Review it from your employer dashboard.`,
        html: brandedEmail({
          heading: 'New application received',
          preheader: jobTitle ? `A candidate applied to ${jobTitle}.` : 'A candidate applied to your job.',
          bodyHtml: `<p style="margin:0;">A candidate just applied${jobTitle ? ` to <b>${esc(jobTitle)}</b>` : ''}. Open your dashboard to review their CV and cover letter.</p>`,
          ctaLabel: 'Review applicants',
          ctaUrl: `${app}/app`,
        }),
      };
    case 'talentOffer':
      return {
        subject: `You received an offer${jobTitle ? ` — ${jobTitle}` : ''}`,
        text: `A company sent you an offer${jobTitle ? ` for ${jobTitle}` : ''}. View it on your dashboard.`,
        html: brandedEmail({
          heading: 'You received an offer',
          preheader: 'A company wants to talk to you.',
          bodyHtml: `<p style="margin:0;">A company reviewed your talent profile${jobTitle ? ` and sent an offer for <b>${esc(jobTitle)}</b>` : ' and sent you an offer'}. Open your dashboard to read the message and respond.</p>`,
          ctaLabel: 'View offers',
          ctaUrl: `${app}/app`,
        }),
      };
    case 'offerAccepted':
      return {
        subject: `Offer accepted${jobTitle ? ` — ${jobTitle}` : ''}`,
        text: `The candidate accepted your offer${jobTitle ? ` for ${jobTitle}` : ''}.`,
        html: brandedEmail({
          heading: 'Offer accepted',
          preheader: 'Good news — the candidate said yes.',
          bodyHtml: `<p style="margin:0;">The candidate <b>accepted</b> your offer${jobTitle ? ` for <b>${esc(jobTitle)}</b>` : ''}. Time to follow up and schedule next steps.</p>`,
          ctaLabel: 'Open dashboard',
          ctaUrl: `${app}/app`,
        }),
      };
    case 'offerDeclined':
      return {
        subject: `Offer declined${jobTitle ? ` — ${jobTitle}` : ''}`,
        text: `The candidate declined your offer${jobTitle ? ` for ${jobTitle}` : ''}.`,
        html: brandedEmail({
          heading: 'Offer declined',
          preheader: 'The candidate passed this time.',
          bodyHtml: `<p style="margin:0;">The candidate <b>declined</b> your offer${jobTitle ? ` for <b>${esc(jobTitle)}</b>` : ''}. You can adjust the terms and try again, or browse other talent.</p>`,
          ctaLabel: 'Browse talent',
          ctaUrl: `${app}/app`,
        }),
      };
    case 'jobLive':
      return {
        subject: `Your job is live${jobTitle ? ` — ${jobTitle}` : ''}`,
        text: `${jobTitle || 'Your job'} is now visible to candidates on Risette.`,
        html: brandedEmail({
          heading: 'Your job is live',
          preheader: `${jobTitle || 'Your job'} is now visible to candidates.`,
          bodyHtml: `<p style="margin:0;"><b>${esc(jobTitle || 'Your job')}</b> passed moderation and is now visible to candidates. You'll be notified as applications arrive.</p>`,
          ctaLabel: 'View posting',
          ctaUrl: `${app}/app`,
        }),
      };
  }
}
