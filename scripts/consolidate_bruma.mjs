import { createClient } from '@supabase/supabase-js';

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const normEmail = (e) => (e || '').trim().toLowerCase() || null;
const normName = (n) =>
  (n || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
const normPhone = (p) => {
  const digits = (p || '').replace(/\D/g, '');
  if (!digits) return null;
  return digits.startsWith('34') && digits.length === 11 ? `+${digits}` : `+34${digits.slice(-9)}`;
};
const splitName = (full) => {
  const parts = (full || '').trim().split(/\s+/).filter(Boolean);
  return {
    first_name: parts[0] || null,
    last_name: parts.slice(1).join(' ') || null
  };
};

async function run() {
  const [{ data: orders }, { data: pos }, { data: tastings }] = await Promise.all([
    sb.from('source_online_orders').select('*'),
    sb.from('source_cafe_pos').select('*'),
    sb.from('source_tastings').select('*')
  ]);

  const byEmail = new Map();
  const byPhone = new Map();
  const byName = new Map();
  const reviewsToInsert = [];

  async function findOrCreateContact({ email, phone, fullName, roast, source, sourceRowId }) {
    const em = normEmail(email);
    const ph = normPhone(phone);
    const nm = normName(fullName);

    let contact = (em && byEmail.get(em)) || (ph && byPhone.get(ph)) || null;
    let ambiguousCandidate = null;

    if (!contact && nm && byName.has(nm)) {
      if (!em && !ph) {
        contact = byName.get(nm);
      } else {
        ambiguousCandidate = byName.get(nm);
      }
    }

    const { first_name, last_name } = splitName(fullName);

    if (!contact) {
      const { data, error } = await sb
        .from('contact')
        .insert({
          email_norm: em,
          phone_norm: ph,
          first_name,
          last_name,
          lifecycle_stage: 'customer',
          preferred_roast: roast || null,
          consent_marketing: true,
          consent_source: source,
          consent_date: new Date().toISOString()
        })
        .select('*')
        .single();
      if (error) throw new Error('Insert contact: ' + JSON.stringify(error));
      contact = data;

      if (ambiguousCandidate) {
        reviewsToInsert.push({
          source_name: source,
          source_row_id: String(sourceRowId),
          candidate_contact_id: ambiguousCandidate.contact_id,
          reason: `Coincidencia exacta de nombre ("${fullName}") con distinto email/teléfono`,
          status: 'pending'
        });
      }
    } else {
      const patch = {};
      if (!contact.email_norm && em) patch.email_norm = em;
      if (!contact.phone_norm && ph) patch.phone_norm = ph;
      if (!contact.first_name && first_name) patch.first_name = first_name;
      if (!contact.last_name && last_name) patch.last_name = last_name;
      if (!contact.preferred_roast && roast) patch.preferred_roast = roast;

      if (Object.keys(patch).length > 0) {
        const { data } = await sb
          .from('contact')
          .update(patch)
          .eq('contact_id', contact.contact_id)
          .select('*')
          .single();
        if (data) contact = data;
      }
    }

    if (contact.email_norm) byEmail.set(contact.email_norm, contact);
    if (contact.phone_norm) byPhone.set(contact.phone_norm, contact);
    const fullContactName = normName(`${contact.first_name || ''} ${contact.last_name || ''}`);
    if (fullContactName) byName.set(fullContactName, contact);

    return contact;
  }

  const linksToInsert = [];
  const interactionsToInsert = [];

  for (const o of orders || []) {
    const c = await findOrCreateContact({
      email: o.email,
      phone: o.phone,
      fullName: o.customer_name,
      roast: o.roast_type,
      source: 'source_online_orders',
      sourceRowId: o.order_id
    });
    linksToInsert.push({
      contact_id: c.contact_id,
      source_name: 'source_online_orders',
      source_row_id: String(o.order_id),
      match_method: 'email_or_phone',
      match_score: 1.0
    });
    interactionsToInsert.push({
      contact_id: c.contact_id,
      occurred_at: o.ordered_at,
      type: 'online_order',
      amount_eur: o.amount_eur,
      channel: 'web',
      source_name: 'source_online_orders'
    });
  }

  for (const t of pos || []) {
    const c = await findOrCreateContact({
      email: t.customer_email,
      phone: null,
      fullName: null,
      roast: null,
      source: 'source_cafe_pos',
      sourceRowId: t.ticket_id
    });
    linksToInsert.push({
      contact_id: c.contact_id,
      source_name: 'source_cafe_pos',
      source_row_id: String(t.ticket_id),
      match_method: 'email',
      match_score: 1.0
    });
    interactionsToInsert.push({
      contact_id: c.contact_id,
      occurred_at: t.sold_at,
      type: 'cafe_sale',
      amount_eur: t.amount_eur,
      channel: 'pos',
      source_name: 'source_cafe_pos'
    });
  }

  for (const s of tastings || []) {
    const c = await findOrCreateContact({
      email: null,
      phone: s.mobile,
      fullName: s.full_name,
      roast: null,
      source: 'source_tastings',
      sourceRowId: s.signup_id
    });
    linksToInsert.push({
      contact_id: c.contact_id,
      source_name: 'source_tastings',
      source_row_id: String(s.signup_id),
      match_method: 'phone_or_name',
      match_score: 0.95
    });
    interactionsToInsert.push({
      contact_id: c.contact_id,
      occurred_at: `${s.signed_up_on}T18:00:00Z`,
      type: 'tasting_signup',
      amount_eur: 0,
      channel: 'event',
      source_name: 'source_tastings'
    });
  }

  for (let i = 0; i < linksToInsert.length; i += 250) {
    const { error } = await sb.from('contact_source_link').insert(linksToInsert.slice(i, i + 250));
    if (error) throw new Error('links: ' + JSON.stringify(error));
  }

  for (let i = 0; i < interactionsToInsert.length; i += 250) {
    const { error } = await sb.from('interaction').insert(interactionsToInsert.slice(i, i + 250));
    if (error) throw new Error('interactions: ' + JSON.stringify(error));
  }

  if (reviewsToInsert.length > 0) {
    const { error } = await sb.from('identity_review_queue').insert(reviewsToInsert);
    if (error) throw new Error('review_queue: ' + JSON.stringify(error));
  }

  const [{ count: cCount }, { count: lCount }, { count: iCount }, { count: qCount }] =
    await Promise.all([
      sb.from('contact').select('*', { count: 'exact', head: true }),
      sb.from('contact_source_link').select('*', { count: 'exact', head: true }),
      sb.from('interaction').select('*', { count: 'exact', head: true }),
      sb.from('identity_review_queue').select('*', { count: 'exact', head: true })
    ]);

  console.log('CONSOLIDACIÓN ANUAL COMPLETADA:');
  console.log('- contact únicos:', cCount);
  console.log('- contact_source_link:', lCount);
  console.log('- interaction totales:', iCount);
  console.log('- identity_review_queue (pendientes):', qCount);
}

run().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
