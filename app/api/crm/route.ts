import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      return NextResponse.json({ error: 'Faltan variables de entorno' }, { status: 500 });
    }
    const sb = createClient(url, key);

    const [
      { data: contacts, error: cErr },
      { data: interactions, error: iErr },
      { data: links, error: lErr },
      { data: segments, error: sErr },
      { data: queue, error: qErr }
    ] = await Promise.all([
      sb.from('contact').select('*').order('contact_id', { ascending: true }),
      sb.from('interaction').select('*'),
      sb.from('contact_source_link').select('*'),
      sb.from('segment').select('*').order('segment_id', { ascending: true }),
      sb.from('identity_review_queue').select('*').order('review_id', { ascending: true })
    ]);

    if (cErr || iErr || lErr || sErr || qErr) {
      throw new Error(JSON.stringify({ cErr, iErr, lErr, sErr, qErr }));
    }

    const now = new Date('2026-12-13T20:00:00Z').getTime();
    const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;

    const enrichedContacts = (contacts || []).map((c: any) => {
      const ints = (interactions || []).filter((i: any) => i.contact_id === c.contact_id);
      const ltv = ints.reduce((acc: number, i: any) => acc + Number(i.amount_eur || 0), 0);
      const channels = [...new Set(ints.map((i: any) => i.channel))];
      const posCount = ints.filter((i: any) => i.channel === 'pos').length;
      const webCount = ints.filter((i: any) => i.channel === 'web').length;
      const tastingCount = ints.filter((i: any) => i.channel === 'event').length;
      const lastTs = ints.reduce((m: number, i: any) => Math.max(m, new Date(i.occurred_at).getTime()), 0);
      return {
        ...c,
        ltv: Number(ltv.toFixed(2)),
        interactionsCount: ints.length,
        channels,
        posCount,
        webCount,
        tastingCount,
        lastTs
      };
    });

    const segmentCounts = [
      enrichedContacts.filter((x: any) => x.ltv > 150 && x.channels.length >= 2).length,
      enrichedContacts.filter((x: any) => x.posCount >= 3 && x.webCount === 0).length,
      enrichedContacts.filter((x: any) => x.tastingCount > 0 && x.webCount === 0).length,
      enrichedContacts.filter((x: any) => x.preferred_roast === 'Filtro').length,
      enrichedContacts.filter((x: any) => x.lastTs > 0 && now - x.lastTs > sixtyDaysMs).length
    ];

    const segmentsWithCounts = (segments || []).map((seg: any, idx: number) => ({
      ...seg,
      contactCount: segmentCounts[idx] ?? 0
    }));

    const totalRevenue = enrichedContacts.reduce((acc: number, x: any) => acc + x.ltv, 0);
    const webRevenue = (interactions || [])
      .filter((i: any) => i.channel === 'web')
      .reduce((acc: number, i: any) => acc + Number(i.amount_eur || 0), 0);
    const posRevenue = (interactions || [])
      .filter((i: any) => i.channel === 'pos')
      .reduce((acc: number, i: any) => acc + Number(i.amount_eur || 0), 0);

    return NextResponse.json({
      kpis: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        webRevenue: Number(webRevenue.toFixed(2)),
        posRevenue: Number(posRevenue.toFixed(2)),
        contactsCount: enrichedContacts.length,
        interactionsCount: (interactions || []).length,
        linksCount: (links || []).length,
        pendingReviewsCount: (queue || []).filter((q: any) => q.status === 'pending').length
      },
      dataQuality: (() => {
          const allContacts = contacts || [];
          const activeContacts = enrichedContacts || [];
          const totalActive = activeContacts.length || 1;
          const totalAll = allContacts.length || 1;
          const withUsableEmail = activeContacts.filter((c: any) => Boolean(c.email_norm)).length;
          const withConsent = activeContacts.filter((c: any) => Boolean(c.consent_marketing)).length;
          const mergedDuplicates = allContacts.filter((c: any) => c.merged_into !== null && c.merged_into !== undefined).length;
          const unresolvedQueue = (queue || []).filter((q: any) => q.status === "pending").length;
          const cutoff24m = Date.now() - 24 * 30 * 24 * 60 * 60 * 1000;
          const stale24m = activeContacts.filter((c: any) => {
            if (!c.lastInteractionAt) return true;
            return new Date(c.lastInteractionAt).getTime() < cutoff24m;
          }).length;
          const unreachable = activeContacts.filter((c: any) => {
            const hasEmail = Boolean(c.email_norm && c.consent_marketing);
            const hasPhone = Boolean(c.phone_norm && c.consent_marketing);
            return !hasEmail && !hasPhone;
          }).length;
          const pct = (n: number, d: number) => ((n / (d || 1)) * 100).toFixed(1) + "%";
          return [
            { key: "usable_email", label: "Contactos con email útil", value: withUsableEmail, total: activeContacts.length, pct: pct(withUsableEmail, totalActive) },
            { key: "consent", label: "Contactos con consentimiento", value: withConsent, total: activeContacts.length, pct: pct(withConsent, totalActive) },
            { key: "merged", label: "Duplicados fusionados", value: mergedDuplicates, total: allContacts.length, pct: pct(mergedDuplicates, totalAll) },
            { key: "unresolved", label: "Filas sin resolver (cola)", value: unresolvedQueue, total: (queue || []).length || unresolvedQueue, pct: pct(unresolvedQueue, (queue || []).length || 1) },
            { key: "stale_24m", label: "Sin interacción en 24 meses", value: stale24m, total: activeContacts.length, pct: pct(stale24m, totalActive) },
            { key: "unreachable", label: "No alcanzables por ningún canal", value: unreachable, total: activeContacts.length, pct: pct(unreachable, totalActive) }
          ];
        })(),
        segments: segmentsWithCounts,
      contacts: [...enrichedContacts].sort((a: any, b: any) => b.ltv - a.ltv),
      queue: queue || []
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error interno' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { review_id, status } = await req.json();
    const sb = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    const { error } = await sb
      .from('identity_review_queue')
      .update({ status })
      .eq('review_id', review_id);
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
