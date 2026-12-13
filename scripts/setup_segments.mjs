import { createClient } from '@supabase/supabase-js';

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const segments = [
  {
    name: 'VIP Omnicanal (>150 €)',
    description: 'Clientes recurrentes con gasto acumulado superior a 150 € y compras en más de un canal.',
    rules_json: { min_ltv_eur: 150, min_channels: 2 },
    is_trigger: true,
    trigger_spec: { event: 'ltv_threshold_crossed', action: 'assign_vip_perk' }
  },
  {
    name: 'Habituales de Barra sin Compra Online',
    description: 'Clientes frecuentes en cafetería (TPV) que aún no han comprado grano en la tienda web.',
    rules_json: { has_pos: true, has_web: false, min_pos_visits: 3 },
    is_trigger: true,
    trigger_spec: { event: 'pos_visit_3', action: 'send_web_discount_15' }
  },
  {
    name: 'Asistentes a Catas sin Conversión',
    description: 'Personas inscritas en sesiones de cata que todavía no registran compras de grano online.',
    rules_json: { has_tasting: true, has_web: false },
    is_trigger: true,
    trigger_spec: { event: 'tasting_completed', action: 'send_origin_pack_offer' }
  },
  {
    name: 'Amantes de Café de Filtro',
    description: 'Contactos con preferencia declarada o historial de compra orientado a tueste Filtro / V60.',
    rules_json: { preferred_roast: 'Filtro' },
    is_trigger: false,
    trigger_spec: null
  },
  {
    name: 'En Riesgo de Abandono (+60 días)',
    description: 'Clientes activos durante el año sin ninguna interacción en los últimos 60 días.',
    rules_json: { inactive_days_gt: 60 },
    is_trigger: true,
    trigger_spec: { event: 'inactivity_60d', action: 'send_winback_campaign' }
  }
];

async function run() {
  await sb.from('segment').delete().neq('segment_id', 0);
  const { data: insertedSegments, error } = await sb.from('segment').insert(segments).select('*');
  if (error) throw new Error('Error insertando segmentos: ' + JSON.stringify(error));

  const [{ data: contacts }, { data: interactions }] = await Promise.all([
    sb.from('contact').select('*'),
    sb.from('interaction').select('*')
  ]);

  const now = new Date('2026-12-13T20:00:00Z').getTime();
  const sixtyDaysMs = 60 * 24 * 60 * 60 * 1000;

  const stats = (contacts || []).map((c) => {
    const ints = (interactions || []).filter((i) => i.contact_id === c.contact_id);
    const ltv = ints.reduce((s, i) => s + Number(i.amount_eur || 0), 0);
    const channels = new Set(ints.map((i) => i.channel));
    const posCount = ints.filter((i) => i.channel === 'pos').length;
    const webCount = ints.filter((i) => i.channel === 'web').length;
    const tastingCount = ints.filter((i) => i.channel === 'event').length;
    const lastTs = ints.reduce((m, i) => Math.max(m, new Date(i.occurred_at).getTime()), 0);
    return { c, ltv, channels, posCount, webCount, tastingCount, lastTs };
  });

  const totalRev = stats.reduce((s, x) => s + x.ltv, 0);
  const top5 = [...stats].sort((a, b) => b.ltv - a.ltv).slice(0, 5);

  console.log('=== RESUMEN EJECUTIVO ANUAL BRUMA COFFEE ROASTERS ===');
  console.log(`Facturación total 12 meses: ${totalRev.toFixed(2)} € | Contactos únicos: ${stats.length}`);
  console.log('\nTOP 5 CLIENTES POR LTV:');
  for (const x of top5) {
    console.log(
      `- ${x.c.first_name || ''} ${x.c.last_name || ''} (${x.c.email_norm || x.c.phone_norm}): ${x.ltv.toFixed(2)} € [${[...x.channels].join('+')}]`
    );
  }

  console.log('\nSEGMENTOS CREADOS Y TAMAÑO DE AUDIENCIA:');
  const counts = [
    stats.filter((x) => x.ltv > 150 && x.channels.size >= 2).length,
    stats.filter((x) => x.posCount >= 3 && x.webCount === 0).length,
    stats.filter((x) => x.tastingCount > 0 && x.webCount === 0).length,
    stats.filter((x) => x.c.preferred_roast === 'Filtro').length,
    stats.filter((x) => x.lastTs > 0 && now - x.lastTs > sixtyDaysMs).length
  ];

  insertedSegments.forEach((seg, idx) => {
    console.log(`- #${seg.segment_id} ${seg.name}: ${counts[idx]} contactos`);
  });
}

run().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
