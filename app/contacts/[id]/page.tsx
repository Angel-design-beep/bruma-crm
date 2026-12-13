import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';


export const dynamic = "force-dynamic";
type PageProps = {
  params: Promise<{ id: string }>;
};

async function ContactDetailContent({ contactId }: { contactId: number }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-semibold text-red-800">Error de configuración</h1>
        <p className="mt-2 text-sm text-red-700">
          Faltan variables de entorno de Supabase en el servidor.
        </p>
      </div>
    );
  }

  const supabase = createClient(url, key);

  const [{ data: contact, error: cErr }, { data: interactions, error: iErr }, { data: links, error: lErr }] =
    await Promise.all([
      supabase.from('contact').select('*').eq('contact_id', contactId).maybeSingle(),
      supabase
        .from('interaction')
        .select('*')
        .eq('contact_id', contactId)
        .order('occurred_at', { ascending: false }),
      supabase
        .from('contact_source_link')
        .select('*')
        .eq('contact_id', contactId)
        .order('link_id', { ascending: true }),
    ]);

  if (cErr || iErr || lErr) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-semibold text-red-800">Error al cargar el contacto</h1>
        <p className="mt-2 text-sm text-red-700">
          {cErr?.message || iErr?.message || lErr?.message}
        </p>
      </div>
    );
  }

  if (!contact) {
    notFound();
  }

  const safeInteractions = interactions || [];
  const safeLinks = links || [];
  const totalLtv = safeInteractions.reduce((sum, item) => sum + Number(item.amount_eur || 0), 0);
  const fullName =
    [contact.first_name, contact.last_name].filter(Boolean).join(' ') || `Contacto #${contact.contact_id}`;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <Link
            href="/"
            className="text-sm font-medium text-stone-600 underline-offset-4 hover:text-stone-950 hover:underline"
          >
            ← Volver al panel principal
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-950">{fullName}</h1>
          <p className="text-sm text-stone-500">
            ID CRM: <span className="font-mono font-medium text-stone-800">#{contact.contact_id}</span>
            {contact.lifecycle_stage ? ` · Etapa: ${contact.lifecycle_stage}` : ''}
            {contact.preferred_roast ? ` · Tueste: ${contact.preferred_roast}` : ''}
          </p>
        </div>

        <div>
          {contact.consent_marketing ? (
            <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800">
              Consentimiento activo
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
              Sin consentimiento de marketing
            </span>
          )}
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">LTV acumulado</p>
          <p className="mt-1 text-2xl font-bold text-stone-950">{totalLtv.toFixed(2)} €</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Interacciones</p>
          <p className="mt-1 text-2xl font-bold text-stone-950">{safeInteractions.length}</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">Fuentes vinculadas</p>
          <p className="mt-1 text-2xl font-bold text-stone-950">{safeLinks.length}</p>
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">Datos consolidados del contacto</h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-stone-500">Email normalizado</dt>
            <dd className="mt-0.5 font-medium text-stone-900">{contact.email_norm || '—'}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Teléfono normalizado</dt>
            <dd className="mt-0.5 font-medium text-stone-900">{contact.phone_norm || '—'}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Ciudad</dt>
            <dd className="mt-0.5 font-medium text-stone-900">{contact.city || '—'}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Origen del consentimiento</dt>
            <dd className="mt-0.5 font-medium text-stone-900">{contact.consent_source || '—'}</dd>
          </div>
          <div>
            <dt className="text-stone-500">Fecha de consentimiento</dt>
            <dd className="mt-0.5 font-medium text-stone-900">
              {contact.consent_date ? String(contact.consent_date).slice(0, 10) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">Fusionado en</dt>
            <dd className="mt-0.5 font-medium text-stone-900">
              {contact.merged_into ? `#${contact.merged_into}` : 'Registro principal (no fusionado)'}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">
          Fuentes resueltas en este contacto
        </h2>
        <p className="mt-1 text-xs text-stone-500">
          Trazabilidad desde <span className="font-mono">contact_source_link</span> con la regla aplicada en cada caso.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-stone-500">
                <th className="py-2.5 pr-4">Fuente</th>
                <th className="py-2.5 pr-4">ID fila origen</th>
                <th className="py-2.5 pr-4">Método de coincidencia</th>
                <th className="py-2.5">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {safeLinks.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-stone-500">
                    No hay registros en contact_source_link para este contacto.
                  </td>
                </tr>
              ) : (
                safeLinks.map((lnk) => (
                  <tr key={lnk.link_id}>
                    <td className="py-2.5 pr-4 font-mono text-xs font-medium text-stone-900">
                      {lnk.source_name}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-stone-700">
                      {lnk.source_row_id}
                    </td>
                    <td className="py-2.5 pr-4 text-stone-800">{lnk.match_method}</td>
                    <td className="py-2.5 text-stone-700">{lnk.match_score ?? '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">
          Línea de tiempo de interacciones
        </h2>
        <p className="mt-1 text-xs text-stone-500">
          Ordenadas de más reciente a más antigua en todos los canales.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-stone-500">
                <th className="py-2.5 pr-4">Fecha</th>
                <th className="py-2.5 pr-4">Canal / Fuente</th>
                <th className="py-2.5 pr-4">Tipo</th>
                <th className="py-2.5 text-right">Importe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {safeInteractions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-stone-500">
                    Este contacto aún no tiene interacciones registradas.
                  </td>
                </tr>
              ) : (
                safeInteractions.map((ev) => (
                  <tr key={ev.interaction_id}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-stone-700">
                      {ev.occurred_at ? new Date(ev.occurred_at).toLocaleString('es-ES') : '—'}
                    </td>
                    <td className="py-2.5 pr-4 text-stone-800">
                      {ev.channel || '—'}
                      {ev.source_name ? ` (${ev.source_name})` : ''}
                    </td>
                    <td className="py-2.5 pr-4 text-stone-800">{ev.type || '—'}</td>
                    <td className="py-2.5 text-right font-medium text-stone-950">
                      {ev.amount_eur !== null && ev.amount_eur !== undefined
                        ? `${Number(ev.amount_eur).toFixed(2)} €`
                        : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default async function ContactDetailPage({ params }: PageProps) {
  const { id } = await params;
  const contactId = Number(id);

  if (!Number.isInteger(contactId) || contactId <= 0) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-stone-50 p-6 text-stone-900 md:p-10">
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
            Cargando ficha del contacto...
          </div>
        }
      >
        <ContactDetailContent contactId={contactId} />
      </Suspense>
    </main>
  );
}
