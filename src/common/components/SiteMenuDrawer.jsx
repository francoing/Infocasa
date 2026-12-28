import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, LogIn, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { isMenuItemActive, siteMenuSections } from "../../lib/siteMenu";
import Logo from "./Logo";

/**
 * Menú lateral del sitio (se abre con las tres rayitas, arriba a la izquierda), al estilo de
 * los grandes portales: panel blanco desde la izquierda, opciones agrupadas por intención,
 * cierre con la X, tocando afuera o con Escape. Es el único lugar con toda la navegación.
 */
export default function SiteMenuDrawer({ open, onClose, isAuthenticated, isPublisher }) {
  const { pathname } = useLocation();
  const closeRef = useRef(null);
  const sections = siteMenuSections({ isAuthenticated, isPublisher });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[60] transition-opacity duration-300",
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      )}
      aria-hidden={!open}
      data-testid="site-menu"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        className={cn(
          "absolute top-0 left-0 h-full w-[86%] max-w-[22rem] bg-white shadow-2xl flex flex-col",
          "transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between gap-3 px-5 h-16 bg-blue-600 border-b-[3px] border-[#ffda31]">
          <Link to="/" onClick={onClose} aria-label="Ir al inicio" className="flex items-center">
            <Logo tight white className="h-7 w-auto" />
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white transition-colors"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Menú del sitio" className="flex-1 overflow-y-auto px-3 py-3">
          {sections.map((section) => (
            <div key={section.title} className="py-2 border-b border-slate-100 last:border-b-0">
              <p className="px-3 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{section.title}</p>
              <ul>
                {section.items.map((item) => {
                  const active = isMenuItemActive(pathname, item);
                  return (
                    <li key={`${section.title}-${item.label}`}>
                      <Link
                        to={item.to}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors",
                          active ? "bg-red-50 text-red-700" : "text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        <item.icon className={cn("w-5 h-5 shrink-0", active ? "text-red-600" : "text-slate-400")} />
                        <span className="flex-1">{item.label}</span>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {!isAuthenticated && (
          <div className="border-t border-slate-100 p-4">
            <Link
              to="/login"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <LogIn className="w-4 h-4" /> Iniciar sesión
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
