import { createClient } from '@supabase/supabase-js';

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const firstNames = [
  'Lucía', 'Mateo', 'Sofía', 'Daniel', 'Elena', 'Carlos', 'Valeria', 'Javier',
  'Clara', 'Alejandro', 'Paula', 'Hugo', 'Martina', 'Pablo', 'Alba', 'Adrián',
  'Sara', 'Diego', 'Carla', 'Álvaro', 'Irene', 'Marcos', 'Nerea', 'David',
  'Laura', 'Gonzalo', 'Marta', 'Sergio', 'Claudia', 'Rubén', 'Andrea', 'Iván',
  'Rocío', 'Manuel', 'Beatriz', 'Jorge', 'Natalia', 'Raúl', 'Patricia', 'Óscar',
  'Celia', 'Víctor', 'Noelia', 'Guillermo', 'Julia', 'Alberto', 'Cristina', 'Mario',
  'Marina', 'Enrique', 'Silvia', 'Andrés', 'Miriam', 'Fernando', 'Teresa', 'Samuel',
  'Alicia', 'Rodrigo', 'Inés', 'Gabriel', 'Carmen', 'Nicolás', 'Olga', 'Héctor',
  'Eva', 'Borja', 'Lola', 'Ángel', 'Vera', 'Emilio', 'Nuria', 'Tomás',
  'Aitana', 'Félix', 'Begoña', 'Jaime', 'Sonia', 'Lucas', 'Belén', 'Iker',
  'Lydia', 'Joaquín', 'Esther', 'Unai', 'Candela', 'Martín', 'Ainhoa', 'Ramiro',
  'Noa', 'César', 'Tamara', 'Sebastián', 'Paloma', 'Gael', 'Luna', 'Teo',
  'Carlota', 'Damián', 'Macarena', 'Bruno', 'Ángela', 'Darío', 'Helena', 'Ignacio',
  'Mónica', 'Oriol', 'Vega', 'Cristian', 'Fátima', 'Leandro'
];

const lastNames = [
  'Navarro', 'Herrera', 'Mendoza', 'Ruiz', 'Castro', 'Vega', 'Santos', 'Ortega',
  'Morales', 'Delgado', 'Ramos', 'Gil', 'Serrano', 'Blanco', 'Molina', 'Suárez',
  'Ortiz', 'Marín', 'Iglesias', 'Medina', 'Garrido', 'Cortés', 'Castillo', 'Lozano',
  'Guerrero', 'Cano', 'Prieto', 'Méndez', 'Cruz', 'Calvo', 'Gallego', 'Vidal',
  'León', 'Peña', 'Flores', 'Cabrera', 'Campos', 'Reyes', 'Fuentes', 'Carrasco',
  'Díez', 'Caballero', 'Nieto', 'Aguilar', 'Pascual', 'Herrero', 'Santana', 'Vargas'
];

const onlineCatalog = [
  { origin: 'Huila, Colombia (250g)', roast: 'Omni', price: 14.5, weight: 3 },
  { origin: 'Yirgacheffe, Etiopía (250g)', roast: 'Filtro', price: 16.0, weight: 3 },
  { origin: 'Nyeri, Kenia (250g)', roast: 'Filtro', price: 17.5, weight: 2 },
  { origin: 'Tarrazú, Costa Rica (250g)', roast: 'Espresso', price: 15.5, weight: 2 },
  { origin: 'Antigua, Guatemala (250g)', roast: 'Espresso', price: 15.0, weight: 2 },
  { origin: 'Cerrado, Brasil (1kg)', roast: 'Espresso', price: 39.0, weight: 2 },
  { origin: 'Pack Degustación 3 Orígenes (3x250g)', roast: 'Omni', price: 42.0, weight: 2 },
  { origin: 'Suscripción Mensual Bruma (2x250g)', roast: 'Omni', price: 29.0, weight: 3 },
  { origin: 'Finca El Paraíso, Colombia (250g)', roast: 'Filtro', price: 21.0, weight: 1 },
  { origin: 'Boquete Geisha, Panamá (150g)', roast: 'Filtro', price: 28.5, weight: 1 },
  { origin: 'Cofre Navidad Especialidad (4x250g)', roast: 'Omni', price: 56.0, weight: 1 }
];

const weightedOnline = [];
for (const item of onlineCatalog) {
  for (let w = 0; w < item.weight; w++) weightedOnline.push(item);
}

const winterPos = [
  { category: 'Bebida', name: 'Flat White Doble', price: 3.8 },
  { category: 'Bebida', name: 'Espresso Doble', price: 2.6 },
  { category: 'Bebida', name: 'Cortado Especialidad', price: 2.9 },
  { category: 'Bebida', name: 'Latte Avena', price: 4.1 },
  { category: 'Bebida', name: 'V60 Etiopía Yirgacheffe', price: 5.2 },
  { category: 'Bebida', name: 'Batch Brew del Día', price: 3.5 },
  { category: 'Pastry', name: 'Croissant de Mantequilla', price: 3.2 },
  { category: 'Pastry', name: 'Rol de Cardamomo', price: 3.9 },
  { category: 'Pastry', name: 'Banana Bread Tostado', price: 4.2 },
  { category: 'Grano 250g', name: 'Huila Colombia 250g', price: 14.5 },
  { category: 'Grano 250g', name: 'Tarrazú Costa Rica 250g', price: 15.5 }
];

const summerPos = [
  { category: 'Bebida', name: 'Cold Brew 250ml', price: 4.4 },
  { category: 'Bebida', name: 'Iced Latte Avena', price: 4.3 },
  { category: 'Bebida', name: 'V60 Frío Kenia Nyeri', price: 5.4 },
  { category: 'Bebida', name: 'Espresso Tonic', price: 4.5 },
  { category: 'Bebida', name: 'Batch Brew Frío', price: 3.6 },
  { category: 'Pastry', name: 'Croissant de Mantequilla', price: 3.2 },
  { category: 'Pastry', name: 'Cookie Chocolate Negro y Sal', price: 3.5 },
  { category: 'Grano 250g', name: 'Yirgacheffe Etiopía 250g', price: 16.0 }
];

const stripAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function randomYearDate(boostEnd = false, forceInactive = false) {
  if (forceInactive) {
    const start = new Date('2025-12-13T08:00:00Z').getTime();
    const cutoff = new Date('2026-09-30T23:59:59Z').getTime();
    return new Date(start + Math.random() * (cutoff - start));
  }
  const start = new Date('2025-12-13T08:00:00Z').getTime();
  const end = new Date('2026-12-13T18:00:00Z').getTime();
  let t = start + Math.random() * (end - start);
  if (boostEnd && Math.random() < 0.35) {
    const q4Start = new Date('2026-10-01T08:00:00Z').getTime();
    t = q4Start + Math.random() * (end - q4Start);
  }
  return new Date(t);
}

// Segmentación intencionada de perfiles en 110 clientes:
// - 0..49 (50): Omnicanal (web + TPV y/o catas; los primeros 22 con alto volumen VIP)
// - 50..77 (28): Solo Cafetería TPV (sin compra web, con 6 a 14 visitas al año)
// - 78..95 (18): Solo Catas (sin compra web, 1 a 2 catas al año)
// - 96..109 (14): Solo Web (incluyendo varios inactivos >60 días para winback)
const customers = firstNames.map((fn, idx) => {
  const ln = lastNames[(idx * 11 + 5) % lastNames.length];
  const slug = `${stripAccents(fn).toLowerCase()}.${stripAccents(ln).toLowerCase()}`;
  const phoneDigits = `6${String(10000000 + idx * 73917).slice(0, 8)}`;

  const isOmni = idx < 50;
  const isPosOnly = idx >= 50 && idx < 78;
  const isTastingOnly = idx >= 78 && idx < 96;
  const isWebOnly = idx >= 96;

  return {
    id: idx + 1,
    firstName: fn,
    lastName: ln,
    fullName: `${fn} ${ln}`,
    email: `${slug}${idx >= 48 ? idx : ''}@ejemplo.es`,
    phone: `+34${phoneDigits}`,
    rawPhone: phoneDigits,
    hasWeb: isOmni || isWebOnly,
    hasPos: isOmni || isPosOnly,
    hasTasting: isTastingOnly || (isOmni && idx % 3 === 0),
    isVipOmni: idx < 22,
    isInactive: idx >= 98 && idx <= 106
  };
});

const onlineOrders = [];
let orderSeq = 2001;
for (const c of customers.filter((x) => x.hasWeb)) {
  const numOrders = c.isVipOmni ? 11 : c.id <= 49 ? 5 : 3;
  for (let i = 0; i < numOrders; i++) {
    const item = weightedOnline[(c.id * 5 + i * 7) % weightedOnline.length];
    const qty = c.isVipOmni && i % 3 === 0 ? 2 : 1;
    onlineOrders.push({
      order_id: `BRM-WEB-${orderSeq++}`,
      customer_name: c.fullName,
      email: c.email,
      phone: c.phone,
      coffee_origin: item.origin,
      roast_type: item.roast,
      ordered_at: randomYearDate(!c.isInactive, c.isInactive).toISOString(),
      amount_eur: Number((item.price * qty).toFixed(2))
    });
  }
}

const cafePos = [];
let ticketSeq = 10001;
for (const c of customers.filter((x) => x.hasPos)) {
  const numTickets = c.isVipOmni ? 16 : c.id >= 50 && c.id <= 78 ? 10 : 6;
  for (let i = 0; i < numTickets; i++) {
    const dt = randomYearDate(!c.isInactive, c.isInactive);
    const month = dt.getUTCMonth() + 1;
    const isSummer = month >= 5 && month <= 9;
    const catalog = isSummer ? summerPos : winterPos;
    const item = catalog[(c.id * 3 + i * 5) % catalog.length];
    cafePos.push({
      ticket_id: `TPV-2026-${ticketSeq++}`,
      customer_email: c.email,
      sold_at: dt.toISOString(),
      item_category: item.category,
      item_name: item.name,
      amount_eur: item.price
    });
  }
}

const levels = ['Principiante', 'Intermedio', 'Avanzado'];
const tastings = [];
let tastingSeq = 501;
for (const c of customers.filter((x) => x.hasTasting)) {
  const sessions = c.id >= 78 && c.id <= 86 ? 2 : 1;
  for (let i = 0; i < sessions; i++) {
    const formattedPhone =
      i % 2 === 0
        ? c.rawPhone
        : `+34 ${c.rawPhone.slice(0, 3)} ${c.rawPhone.slice(3, 6)} ${c.rawPhone.slice(6)}`;
    const nameVariant = i % 2 === 0 ? stripAccents(c.fullName) : c.fullName;
    const dt = randomYearDate(false, c.isInactive).toISOString().slice(0, 10);
    tastings.push({
      signup_id: `CATA-2026-${tastingSeq++}`,
      full_name: nameVariant,
      mobile: formattedPhone,
      experience_level: levels[(c.id + i) % levels.length],
      signed_up_on: dt
    });
  }
}

// 6 casos ambiguos repartidos a lo largo del año (mismo nombre completo, distinto email, sin teléfono)
for (let k = 0; k < 6; k++) {
  const base = customers[k * 3];
  const item = weightedOnline[k % weightedOnline.length];
  onlineOrders.push({
    order_id: `BRM-WEB-99${10 + k}`,
    customer_name: base.fullName,
    email: `${stripAccents(base.firstName).toLowerCase()}.alt${k}@otro-dominio.es`,
    phone: null,
    coffee_origin: item.origin,
    roast_type: item.roast,
    ordered_at: randomYearDate(true, false).toISOString(),
    amount_eur: item.price
  });
}

async function run() {
  await sb.from('interaction').delete().neq('interaction_id', 0);
  await sb.from('contact_source_link').delete().neq('link_id', 0);
  await sb.from('identity_review_queue').delete().neq('review_id', 0);
  await sb.from('contact').delete().neq('contact_id', 0);
  await sb.from('source_online_orders').delete().neq('order_id', '');
  await sb.from('source_cafe_pos').delete().neq('ticket_id', '');
  await sb.from('source_tastings').delete().neq('signup_id', '');

  for (let i = 0; i < onlineOrders.length; i += 200) {
    const { error } = await sb.from('source_online_orders').insert(onlineOrders.slice(i, i + 200));
    if (error) throw new Error('online_orders: ' + JSON.stringify(error));
  }

  for (let i = 0; i < cafePos.length; i += 200) {
    const { error } = await sb.from('source_cafe_pos').insert(cafePos.slice(i, i + 200));
    if (error) throw new Error('cafe_pos: ' + JSON.stringify(error));
  }

  for (let i = 0; i < tastings.length; i += 200) {
    const { error } = await sb.from('source_tastings').insert(tastings.slice(i, i + 200));
    if (error) throw new Error('tastings: ' + JSON.stringify(error));
  }

  console.log('SEED AJUSTADO COMPLETADO:');
  console.log(`- source_online_orders: ${onlineOrders.length}`);
  console.log(`- source_cafe_pos: ${cafePos.length}`);
  console.log(`- source_tastings: ${tastings.length}`);
}

run().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
