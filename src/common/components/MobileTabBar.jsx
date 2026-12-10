import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { cn } from "../../lib/utils";
import { isTabBarHidden, mobileTabs } from "../../lib/mobileNav";

/**
 * Barra de navegación inferior para celulares (< md), estilo app: pegada al borde de abajo
 * (no flota), respeta la zona segura del iPhone. En tablet y escritorio manda el header.
 */
export default function MobileTabBar() {
  const { pathname } = useLocation();
  const { isAuthenticated, isPublisher, isAdmin } = useAuth();
  if (isTabBarHidden(pathname)) return null;

  const tabs = mobileTabs({ isAuthenticated, isPublisher: isPublisher || isAdmin });

  return (
    <nav
      aria-label="Navegación principal"
      data-testid="mobile-tab-bar"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) => cn(
                "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors",
                isActive ? "text-blue-600" : "text-slate-500 active:text-slate-900"
              )}
            >
              {({ isActive }) => (
                <>
                  <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", isActive && "bg-blue-50")}>
                    <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
