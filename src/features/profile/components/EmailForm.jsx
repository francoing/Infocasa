import React, { useState } from "react";
import { Mail, Loader2, Save, CheckCircle2, AlertTriangle } from "lucide-react";
import PasswordInput from "../../../common/components/PasswordInput";

/**
 * Correo de la cuenta (v3.1): muestra el correo actual y su estado de verificación,
 * y permite cambiarlo pidiendo la contraseña actual. El correo nuevo queda pendiente
 * de confirmación (le llega un enlace) y el anterior recibe un aviso de seguridad.
 */
export default function EmailForm({ user, loading, onSubmit, onResend, resending }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ email: "", current_password: "" });
  const verified = Boolean(user?.email_verified_at);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSubmit(form);
    if (ok) {
      setForm({ email: "", current_password: "" });
      setEditing(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
        <div className="p-2.5 bg-slate-50 text-slate-600 rounded-xl">
          <Mail className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Correo electrónico</h2>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-700 mb-1">Correo actual</p>
          <p className="text-slate-900 font-semibold break-all" data-testid="current-email">{user?.email}</p>
          {verified ? (
            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verificado
            </span>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                <AlertTriangle className="w-3.5 h-3.5" /> Pendiente de confirmación
              </span>
              {onResend && (
                <button
                  type="button"
                  onClick={onResend}
                  disabled={resending}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 underline underline-offset-2 disabled:opacity-50"
                >
                  {resending ? "Enviando…" : "Reenviar enlace"}
                </button>
              )}
            </div>
          )}
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="shrink-0 px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all"
          >
            Cambiar correo
          </button>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-5 mt-6 pt-6 border-t border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-email" className="block text-sm font-bold text-slate-700 mb-2">Nuevo correo</label>
              <input
                id="new-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={set("email")}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Contraseña actual</label>
              <PasswordInput
                required
                value={form.current_password}
                onChange={set("current_password")}
                autoComplete="current-password"
                className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 focus:border-blue-600 outline-none transition-all"
              />
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Te vamos a enviar un enlace al nuevo correo para confirmarlo. Desde ese momento vas a iniciar sesión con el correo nuevo.
          </p>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
            <button
              type="button"
              onClick={() => { setEditing(false); setForm({ email: "", current_password: "" }); }}
              className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Guardar correo
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
