// POST /api/vip/attach-email { phone, email }
// Attaches an email address to the early_access row matching the given
// phone digits. Idempotent. The VIP signup flow uses this as the second
// step after the phone submit on the homepage gate.
import { supabaseAdmin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: { phone?: string; email?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }

  const digits = (body.phone || '').replace(/\D/g, '');
  const email = (body.email || '').trim().toLowerCase();

  if (digits.length < 8) {
    return Response.json({ ok: false, error: 'phone_required' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return Response.json({ ok: false, error: 'invalid_email' }, { status: 400 });
  }

  const update = { email, email_captured_at: new Date().toISOString() };
  const attach = (phones: string[]) =>
    supabaseAdmin
      .from('early_access')
      .update(update)
      .in('phone_number', phones)
      .select('id, phone_number, email');

  // The signup form stores "+<country><number>" (international support),
  // so try that exact form first. Fall back to the legacy US formats
  // (10-digit / 11-digit-leading-1) for rows saved before that change.
  let { data, error } = await attach(['+' + digits]);
  if (!error && (!data || data.length === 0)) {
    const tenDigit = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
    const elevenDigit = digits.length === 10 ? '1' + digits : digits;
    ({ data, error } = await attach(Array.from(new Set([tenDigit, elevenDigit]))));
  }

  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
  if (!data || data.length === 0) {
    return Response.json({ ok: false, error: 'phone_not_found' }, { status: 404 });
  }
  return Response.json({ ok: true, updated: data.length });
}
