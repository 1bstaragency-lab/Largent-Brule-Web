// GET /api/public/waitlist-count → { count }
// Public read-only waitlist counter for the homepage gate. The displayed
// number starts at WAITLIST_BASE and goes up by one for every phone added
// to `early_access` after WAITLIST_BASE_SINCE.
import { supabaseAdmin } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

const WAITLIST_BASE = 641;
const WAITLIST_BASE_SINCE = '2026-12-20T19:00:00Z';

export async function GET() {
  const { count, error } = await supabaseAdmin
    .from('early_access')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', WAITLIST_BASE_SINCE);

  return Response.json(
    { count: WAITLIST_BASE + (error ? 0 : count ?? 0) },
    { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': 'public, max-age=10, stale-while-revalidate=30' } }
  );
}
