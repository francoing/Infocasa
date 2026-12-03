import React, { useState } from "react";
import { Loader2, Pencil, Trash2, UserPlus, Users, X, Check } from "lucide-react";
import { useSellers, useCreateSeller, useUpdateSeller, useDeleteSeller } from "@/hooks/useSellers";
import { formatSellerPhone, normalizeSellerPhone, sellerFormError } from "@/hooks/sellers.helpers";

const EMPTY = { name: "", area: "", number: "" };
const inputCls =
  "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/5 text-sm font-medium";

/** Form de alta/edición: nombre + celular (área sin 0, número sin 15). */
function SellerForm({ initial = EMPTY, submitLabel, onSubmit, onCancel, isSaving }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const payload = { name: form.name.trim(), ...normalizeSellerPhone(form.area, form.number) };
    const localError = sellerFormError(payload);
    if (localError) return setError(localError);
    setError(null);
    try {
      await onSubmit(payload);
      if (!onCancel) setForm(EMPTY);
    } catch (err) {
      const first = err?.errors && Object.values(err.errors)[0]?.[0];
      setError(first || err?.message || "No se pudo guardar el vendedor.");
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[2fr_1fr_1.5fr_auto] items-end">
      <label className="space-y-1.5">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Nombre</span>
        <input aria-label="Nombre del vendedor" value={form.name} onChange={set("name")} placeholder="Ej. Lucía Gómez" className={inputCls} maxLength={100} />
      </label>
      <label className="space-y-1.5">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Cód. de área</span>
        <input aria-label="Código de área" value={form.area} onChange={set("area")} placeholder="381" inputMode="numeric" className={inputCls} />
      </label>
      <label className="space-y-1.5">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">WhatsApp</span>
        <input aria-label="Número de WhatsApp" value={form.number} onChange={set("number")} placeholder="5123456" inputMode="numeric" className={inputCls} />
      </label>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : onCancel ? <Check className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} aria-label="Cancelar" className="px-3 py-3 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      {error && <p role="alert" className="sm:col-span-4 text-xs font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">{error}</p>}
    </form>
  );
}

function SellerRow({ seller, onUpdate, onDelete, busy }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <SellerForm
          initial={{ name: seller.name, area: seller.phoneArea, number: seller.phoneNumber }}
          submitLabel="Guardar"
          isSaving={busy}
          onSubmit={async (data) => { await onUpdate({ id: seller.id, ...data }); setEditing(false); }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${seller.isActive ? "bg-white border-slate-100" : "bg-slate-50 border-slate-100 opacity-70"}`}>
      <div>
        <p className="font-bold text-slate-900 flex items-center gap-2 flex-wrap">
          {seller.name}
          {seller.isNext && <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Recibe la próxima consulta</span>}
          {!seller.isActive && <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">Pausado</span>}
        </p>
        <p className="text-xs text-slate-500 font-semibold mt-0.5">{formatSellerPhone(seller)} · {seller.leadsCount} {seller.leadsCount === 1 ? "consulta asignada" : "consultas asignadas"}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onUpdate({ id: seller.id, is_active: !seller.isActive })}
          disabled={busy}
          className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          {seller.isActive ? "Pausar" : "Reactivar"}
        </button>
        <button onClick={() => setEditing(true)} aria-label={`Editar ${seller.name}`} className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50">
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={() => { if (window.confirm(`¿Eliminar a ${seller.name}? Sus consultas anteriores se conservan.`)) onDelete(seller.id); }}
          disabled={busy}
          aria-label={`Eliminar ${seller.name}`}
          className="p-2 border border-red-100 rounded-xl text-red-500 hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </li>
  );
}

/**
 * Pestaña "Vendedores" del panel de la inmobiliaria (spec dashboard/sellers): "Añadir vendedor"
 * con su WhatsApp. Cada consulta se manda por mail a la inmobiliaria y el interesado va al
 * WhatsApp de un vendedor, en ciclo (1, 2, 3, 1, 2, 3…).
 */
export default function SellersTab({ enabled = true }) {
  const { data: sellers = [], isLoading, error } = useSellers({ enabled });
  const create = useCreateSeller();
  const update = useUpdateSeller();
  const remove = useDeleteSeller();
  const busy = update.isPending || remove.isPending;

  if (!enabled) return null;

  return (
    <div className="space-y-6">
      <section className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-4">
        <div>
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2"><UserPlus className="w-5 h-5 text-blue-600" /> Añadir vendedor</h3>
          <p className="text-sm text-slate-500 mt-1">
            Cuando alguien consulta por una de tus propiedades, te llega un mail y el interesado pasa al WhatsApp de uno de tus vendedores.
            Las consultas se reparten por turno: primero el vendedor 1, después el 2, y así en ciclo. Si no cargás vendedores, se usa el celular de tu cuenta.
          </p>
        </div>
        <SellerForm submitLabel="Añadir" isSaving={create.isPending} onSubmit={(data) => create.mutateAsync(data)} />
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Users className="w-4 h-4" /> Tus vendedores ({sellers.length})</h3>
        {isLoading ? (
          <p className="text-sm text-slate-400 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Cargando…</p>
        ) : error ? (
          <p className="text-sm font-bold text-red-600">{error.status === 403 ? "Solo el administrador de la inmobiliaria puede gestionar vendedores." : "No pudimos cargar los vendedores."}</p>
        ) : sellers.length === 0 ? (
          <p className="text-sm text-slate-500 bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center">Todavía no cargaste vendedores.</p>
        ) : (
          <ul className="space-y-2">
            {sellers.map((s) => (
              <SellerRow key={s.id} seller={s} busy={busy} onUpdate={(d) => update.mutateAsync(d)} onDelete={(id) => remove.mutate(id)} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
