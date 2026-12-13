"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function BrumaCrmPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");

  async function loadData() {
    try {
      const res = await fetch("/api/crm", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error cargando datos");
      setData(json);
    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => { loadData(); }, []);

  async function updateReview(review_id: number, status: "resolved" | "dismissed") {
    await fetch("/api/crm", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ review_id, status })
    });
    loadData();
  }

  if (error) {
    
  function exportSegmentCsv(seg: any) {
    const consentedContacts = (data?.contacts || []).filter((c: any) => Boolean(c.consent_marketing));
    const rows = consentedContacts.map((c: any) => {
      const fullName = [c.first_name, c.last_name].filter(Boolean).join(" ") || ("Contacto #" + c.contact_id);
      return [
        c.contact_id,
        JSON.stringify(fullName),
        JSON.stringify(c.email_norm || ""),
        JSON.stringify(c.preferred_roast || "")
      ].join(",");
    });
    const csvContent = ["contact_id,nombre,email_norm,preferred_roast", ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "segmento_" + (seg.segment_id || "export") + "_consentidos.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const exportSegmentCsv = (seg: any) => {
    const list =
      typeof data !== "undefined" && Array.isArray(data?.contacts)
        ? data.contacts
        : [];
    const consented = list.filter((c: any) => Boolean(c.consent_marketing));
    const rows = consented.map((c: any) => {
      const name =
        [c.first_name, c.last_name].filter(Boolean).join(" ") ||
        `Contacto #${c.contact_id}`;
      return [
        c.contact_id,
        JSON.stringify(name),
        JSON.stringify(c.email_norm || ""),
        JSON.stringify(c.preferred_roast || ""),
      ].join(",");
    });
    const csv = ["contact_id,nombre,email_norm,preferred_roast", ...rows].join(
      "\n"
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `segmento_${seg?.segment_id || "export"}_consentidos.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
      <main className="min-h-screen bg-stone-50 p-8 text-stone-900">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-lg font-semibold text-red-800">Error de conexión</h1>
          <p className="mt-2 text-sm text-red-700">{error}</p>
        </div>
      </main>
    );
  }

  if (!data) {
    return <main className="min-h-screen bg-stone-50 p-8 text-stone-700">Cargando CRM de Bruma Coffee Roasters...</main>;
  }

  const filtered = (data.contacts || []).filter((c: any) => {
    const txt = [c.first_name || "", c.last_name || "", c.email_norm || "", c.phone_norm || ""].join(" ").toLowerCase();
    return txt.includes(search.toLowerCase()) && (channelFilter === "all" || (c.channels || []).includes(channelFilter));
  });

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">Bruma Coffee Roasters · CRM Operativo (12 meses)</p>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">Panel de Clientes, Segmentos e Identidad</h1>
          </div>
          <div className="text-right text-sm text-stone-600">
            <div>Web: <strong className="text-stone-900">{Number(data.kpis.webRevenue).toFixed(2)} €</strong></div>
            <div>Cafetería TPV: <strong className="text-stone-900">{Number(data.kpis.posRevenue).toFixed(2)} €</strong></div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-medium text-stone-500">Facturación Anual</p>
            <p className="mt-1 text-2xl font-bold text-stone-900">{Number(data.kpis.totalRevenue).toFixed(2)} €</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-medium text-stone-500">Contactos Únicos</p>
            <p className="mt-1 text-2xl font-bold text-stone-900">{data.kpis.contactsCount}</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-medium text-stone-500">Interacciones</p>
            <p className="mt-1 text-2xl font-bold text-stone-900">{data.kpis.interactionsCount}</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-medium text-stone-500">Revisión Pendiente</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">{data.kpis.pendingReviewsCount}</p>
          </div>
        </section>

        
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-stone-900">Calidad de Datos</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data.dataQuality || []).map((m: any) => (
              <div key={m.key} className="rounded-xl border border-stone-200 bg-white p-4">
                <p className="text-xs font-medium text-stone-500">{m.label}</p>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-stone-950">{m.value} <span className="text-xs font-normal text-stone-500">/ {m.total}</span></span>
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-800">{m.pct}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-stone-900">Segmentos Activos</h2>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
            {(data.segments || []).map((seg: any) => (
              <div key={seg.segment_id} className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-stone-900">{seg.name}</h3>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">{seg.contactCount}</span>
                </div>
                <p className="mt-2 text-xs text-stone-600">{seg.description}</p>
                  <button type="button" onClick={() => exportSegmentCsv(seg)} className="mt-3 inline-flex items-center rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-800 hover:bg-stone-100">
                    Exportar CSV (solo consentidos)
                  </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-stone-900">Clientes Consolidados ({filtered.length})</h2>
            <div className="flex flex-wrap gap-2">
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar nombre, email o teléfono..." className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm" />
              <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value)} className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm">
                <option value="all">Todos los canales</option>
                <option value="web">Tienda Online (web)</option>
                <option value="pos">Cafetería (pos)</option>
                <option value="event">Catas (event)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                <tr>
                  <th className="py-2 pr-4">Cliente</th>
                  <th className="py-2 pr-4">Contacto</th>
                  <th className="py-2 pr-4">Canales</th>
                  <th className="py-2 pr-4">Tueste</th>
                  <th className="py-2 pr-4 text-right">Interacciones</th>
                  <th className="py-2 text-right">LTV (12m)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.slice(0, 35).map((c: any) => (
                  <tr key={c.contact_id}>
                    <td className="py-2.5 pr-4 font-medium text-stone-900"><Link href={`/contacts/${c.contact_id}`} className="font-semibold text-amber-900 underline decoration-amber-400 underline-offset-4 hover:text-amber-700">{[c.first_name, c.last_name].filter(Boolean).join(" ") || ("Contacto #" + c.contact_id)}</Link> <span className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ${c.consent_marketing ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-stone-100 text-stone-500 border border-stone-200"}`}>{c.consent_marketing ? "Consentido" : "Sin consent."}</span></td>
                    <td className="py-2.5 pr-4 text-stone-600">{c.email_norm || c.phone_norm || "—"}</td>
                    <td className="py-2.5 pr-4">
                      <div className="flex gap-1">
                        {(c.channels || []).map((ch: string) => (
                          <span key={ch} className="rounded bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">{ch}</span>
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 pr-4 text-stone-600">{c.preferred_roast || "—"}</td>
                    <td className="py-2.5 pr-4 text-right text-stone-700">{c.interactionsCount}</td>
                    <td className="py-2.5 text-right font-semibold text-stone-900">{Number(c.ltv).toFixed(2)} €</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-stone-900">Cola de Resolución de Identidad</h2>
          <div className="space-y-2">
            {(data.queue || []).map((item: any) => (
              <div key={item.review_id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 p-3 text-sm">
                <div>
                  <span className="font-semibold text-stone-900">#{item.review_id} · {item.source_name} ({item.source_row_id})</span>
                  <p className="text-xs text-stone-600">{item.reason}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">{item.status}</span>
                  {item.status === "pending" && (
                    <>
                      <button onClick={() => updateReview(item.review_id, "resolved")} className="rounded bg-emerald-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-800">Resolver</button>
                      <button onClick={() => updateReview(item.review_id, "dismissed")} className="rounded bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-800 hover:bg-stone-300">Descartar</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
