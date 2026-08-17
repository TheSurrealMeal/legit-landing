// Read-only status check: has this waitlist contact confirmed yet?
// EmailOctopus moves a contact from PENDING -> SUBSCRIBED once they click the
// double opt-in link. The landing page polls this endpoint so it can flip its
// "pending" note to "confirmed" live, without a refresh.
// Reuses the same list + server-side API key as waitlist.mjs. The key never
// touches the browser.

import crypto from 'node:crypto';

const API_BASE = 'https://emailoctopus.com/api/1.6';
const LIST_ID = 'b5bde56e-82e0-11f1-ba13-b7ba0729686b';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'method not allowed' }, 405);

  const key = process.env.EMAILOCTOPUS_API_KEY;
  if (!key) return json({ error: 'server not configured' }, 500);

  const params = new URL(req.url).searchParams;
  const debug = params.get('debug') === '1';
  const email = String(params.get('email') || '')
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return json({ error: 'invalid email' }, 400);
  }

  // EmailOctopus addresses a contact by the MD5 of the lowercased email.
  const memberId = crypto.createHash('md5').update(email).digest('hex');
  const url =
    API_BASE +
    '/lists/' +
    LIST_ID +
    '/contacts/' +
    memberId +
    '?api_key=' +
    encodeURIComponent(key);

  try {
    const res = await fetch(url);
    const data = await res.json();

    // Temporary diagnostics — no secrets, safe to remove before merge.
    if (debug) {
      return json({
        httpStatus: res.status,
        ok: res.ok,
        listId: LIST_ID,
        memberId: memberId,
        upstreamStatus: data && data.status,
        upstreamErrorCode: data && data.error && data.error.code,
        upstreamEmail: data && data.email_address,
      });
    }

    if (!res.ok) {
      // Not on the list yet (e.g. a race right after signup) — treat as pending.
      if (data && data.error && data.error.code === 'MEMBER_NOT_FOUND') {
        return json({ status: 'PENDING' });
      }
      console.error('EmailOctopus status error:', JSON.stringify(data));
      return json({ error: 'provider error' }, 502);
    }

    // Only ever return the status, never the rest of the contact record.
    return json({ status: data.status || 'PENDING' });
  } catch (err) {
    console.error('waitlist-status function failed:', err);
    return json({ error: 'server error' }, 500);
  }
};

export const config = { path: '/api/waitlist-status' };
