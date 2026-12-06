import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Menu, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { useAuth } from "../../hooks/useAuth";
import Logo from "./Logo";
import UserMenu from "./UserMenu";
import NotificationBell from "./NotificationBell";
import SettingsMenu from "./SettingsMenu";
import { isChristmasThemeActive } from "../../lib/seasonalTheme";
import { scrollHomeToTop } from "../../lib/scrollHomeToTop";

// Paleta corporativa (según manual de marca)
const BRAND = {
  red: "#ff0019",
  gold: "#ffda31",
};

const NAV_ITEMS = [
  { name: "Marketplace", path: "/search" },
  { name: "Explorar mapa", path: "/explore" },
  { name: "InfoCasa Guía", path: "/guia" },
  { name: "Sobre nosotros", path: "/sobre-nosotros" },
  { name: "Noticias", path: "/noticias" },
  { name: "Contacto", path: "/contacto" },
];

const isActive = (pathname, path) => pathname === path || (path !== "/" && pathname.startsWith(path));

/** Link del header (desktop). En Navidad va en blanco sobre la imagen roja. */
function NavLink({ item, active, xmas }) {
  return (
    <Link
      to={item.path}
      className={cn(
        "relative px-3 py-2 rounded-full text-sm font-bold tracking-wide whitespace-nowrap transition-all duration-200",
        xmas
          ? cn("xmas-text-on-band text-white hover:bg-white hover:text-[#b3061b]", active && "bg-white/20")
          : cn("text-[#4a4a49] hover:bg-[#ff0019] hover:text-white", active && "bg-white/40")
      )}
    >
      {item.name}
    </Link>
  );
}

/**
 * Header del sitio: flecha para volver a la página anterior a la izquierda, logo al centro
 * (lleva al inicio), navegación repartida a los costados y acciones a la derecha (tuerca de
 * opciones, campana, usuario). Con el tema navideño usa la imagen roja con pino y nieve.
 */
export default function SiteHeader() {
  const location = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const xmas = isChristmasThemeActive();
  const isHome = location.pathname === "/";

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  const primary = NAV_ITEMS.slice(0, 3);
  const secondary = NAV_ITEMS.slice(3);
  const iconBtn = cn(
    "inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-colors",
    xmas ? "text-white hover:bg-white/20 xmas-text-on-band" : "text-[#4a4a49] hover:bg-white/30"
  );

  return (
    <>
      <header
        className={cn("fixed top-0 left-0 w-full z-50", xmas ? "xmas-header" : "shadow-[0_4px_20px_rgba(74,74,73,0.15)]")}
        style={xmas ? undefined : { background: BRAND.gold }}
        data-testid="site-header"
      >
        {xmas && <div className="xmas-header-bg" aria-hidden="true" data-testid="xmas-header-bg" />}
        <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-2 sm:px-4 lg:px-6 h-16 lg:h-20 w-full">
          {/* IZQUIERDA: volver atrás + menú + navegación principal */}
          <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
            {!isHome && (
              <button type="button" onClick={goBack} className={iconBtn} aria-label="Volver a la página anterior" title="Volver">
                <ArrowLeft className="w-6 h-6" />
              </button>
            )}
            <button type="button" onClick={() => setMobileOpen(true)} className={cn(iconBtn, "2xl:hidden")} aria-label="Abrir menú">
              <Menu className="w-6 h-6" />
            </button>
            <nav className="hidden xl:flex items-center gap-0.5" aria-label="Principal">
              {primary.map((item) => (
                <NavLink key={item.path} item={item} xmas={xmas} active={isActive(location.pathname, item.path)} />
              ))}
            </nav>
          </div>

          {/* CENTRO: logo (lleva al inicio). En Navidad queda sobre la rama de pino */}
          <Link to="/" onClick={scrollHomeToTop} className="flex items-center justify-center px-1 sm:px-2 transition-transform active:scale-95 hover:scale-105" aria-label="Ir al inicio">
            <Logo
              tight
              white={xmas}
              className={cn("w-auto h-6 sm:h-8 lg:h-11", xmas ? "xmas-logo-shadow" : "drop-shadow-sm")}
            />
          </Link>

          {/* DERECHA: navegación secundaria (pantallas grandes) + acciones */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-2 min-w-0">
            <nav className="hidden 2xl:flex items-center gap-0.5 mr-1" aria-label="Secundaria">
              {secondary.map((item) => (
                <NavLink key={item.path} item={item} xmas={xmas} active={isActive(location.pathname, item.path)} />
              ))}
            </nav>
            <SettingsMenu buttonClassName={iconBtn} />
            {user ? (
              <div className="flex items-center gap-0.5 sm:gap-2">
                {(user.role === "owner" || user.role === "agent" || user.role === "admin") && <NotificationBell />}
                <UserMenu hideWallet={user.role === "buyer"} />
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className={cn(
                    "hidden sm:inline-flex text-sm font-bold px-3 py-2 rounded-full transition-all whitespace-nowrap",
                    xmas ? "text-white hover:bg-white/20 xmas-text-on-band" : "text-[#4a4a49] hover:bg-white/30"
                  )}
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="hidden md:inline-flex items-center px-4 py-2.5 rounded-full text-sm font-black transition-all active:scale-95 whitespace-nowrap"
                  style={
                    xmas
                      ? { background: "linear-gradient(180deg, #ffe58a 0%, #f5c542 60%, #c9962b 100%)", color: "#7a0618", boxShadow: "0 8px 20px -8px rgba(0,0,0,0.5)" }
                      : { background: BRAND.red, color: "#fff", boxShadow: `0 10px 25px -8px ${BRAND.red}80` }
                  }
                >
                  Publicar propiedad
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Franja inferior roja (sin tema navideño: la imagen ya trae franja dorada y nieve) */}
        {!xmas && <div className="h-1 w-full" style={{ background: BRAND.red }} />}
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} navItems={NAV_ITEMS} user={user} />
    </>
  );
}

/* ============================================================
MOBILE MENU (HEADER ROJO + OPCIONES PULIDAS)
============================================================ */
function MobileMenu({ open, onClose, navItems, user }) {
  const location = useLocation();

  // Iconos SVG para cada opción del menú
  const menuIcons = {
    "Marketplace": (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    ),
    "Explorar mapa": (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
        <line x1="8" y1="2" x2="8" y2="18"></line>
        <line x1="16" y1="6" x2="16" y2="22"></line>
      </svg>
    ),
    "Sobre nosotros": (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>
    ),
    "Noticias": (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path>
      </svg>
    ),
    "Contacto": (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"></path>
      </svg>
    ),
  };

  return (
    <div
      className={cn(
        "fixed inset-0 z-[60] 2xl:hidden transition-opacity duration-300",
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      )}
      aria-hidden={!open}
    >
      {/* Overlay oscuro con blur */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Menú lateral */}
      <aside
        className={cn(
          "absolute top-0 right-0 h-full w-[85%] max-w-sm bg-white shadow-2xl",
          "flex flex-col transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header rojo con "Menú" */}
        <div
          className="flex items-center justify-between px-6 h-20 border-b-4"
          style={{ 
            background: BRAND.red,
            borderColor: BRAND.gold
          }}
        >
          <div className="flex items-center gap-3">
            <span className="text-white text-2xl font-black tracking-wide">
              Menú
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-all active:scale-95"
            aria-label="Cerrar menú"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Items de navegación */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <div className="space-y-1.5">
            {navItems.map((item, index) => {
              const active =
                location.pathname === item.path ||
                (item.path !== "/" && location.pathname.startsWith(item.path));
              
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={onClose}
                  className={cn(
                    "group relative flex items-center gap-4 px-5 py-4 rounded-xl text-base font-bold transition-all duration-300 overflow-hidden",
                    active
                      ? "text-white shadow-lg"
                      : "text-[#4a4a49] hover:text-[#4a4a49]"
                  )}
                  style={{
                    background: active 
                      ? `linear-gradient(135deg, ${BRAND.red} 0%, #ff334d 100%)`
                      : "transparent",
                    boxShadow: active ? `0 8px 20px -6px ${BRAND.red}60` : "none",
                    transform: active ? "scale(1.02)" : "scale(1)",
                  }}
                >
                  {/* Fondo hover sutil */}
                  {!active && (
                    <div className="absolute inset-0 bg-[#ffda31]/0 group-hover:bg-[#ffda31]/15 transition-colors duration-300 rounded-xl" />
                  )}
                  
                  {/* Icono */}
                  <div className={cn(
                    "relative z-10 flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-300",
                    active 
                      ? "bg-white/20 text-white" 
                      : "bg-[#ffda31]/30 text-[#4a4a49] group-hover:bg-[#ffda31]/50 group-hover:scale-110"
                  )}>
                    {menuIcons[item.name]}
                  </div>

                  {/* Texto */}
                  <span className="relative z-10 flex-1 tracking-wide">
                    {item.name}
                  </span>

                  {/* Flecha indicadora */}
                  <svg 
                    className={cn(
                      "relative z-10 w-5 h-5 transition-all duration-300",
                      active 
                        ? "translate-x-0 opacity-100 text-white" 
                        : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                    )}
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>

                  {/* Borde izquierdo activo */}
                  {active && (
                    <div 
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                      style={{ background: BRAND.gold }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Separador decorativo */}
          <div className="my-6 flex items-center gap-3 px-5">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#ffda31]/50 to-transparent" />
            <div className="w-2 h-2 rounded-full" style={{ background: BRAND.gold }} />
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#ffda31]/50 to-transparent" />
          </div>

          {/* Info de contacto rápida */}
          <div className="px-5 py-4 rounded-xl bg-[#ffda31]/10 border border-[#ffda31]/30">
            <p className="text-xs font-bold text-[#4a4a49] uppercase tracking-wider mb-1">
              ¿Necesitas ayuda?
            </p>
            <p className="text-xs text-[#4a4a49]/70">
              Escríbenos por WhatsApp o email
            </p>
          </div>
        </nav>

        {/* Botones de autenticación */}
        {!user && (
          <div className="p-5 border-t-2 border-slate-100 space-y-3 bg-gradient-to-t from-slate-50 to-white">
            <Link
              to="/login"
              onClick={onClose}
              className="group relative flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl text-sm font-bold text-[#4a4a49] bg-[#ffda31]/30 hover:bg-[#ffda31]/50 transition-all overflow-hidden"
            >
              <svg className="w-4 h-4 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
              </svg>
              Iniciar sesión
            </Link>
            <Link
              to="/register"
              onClick={onClose}
              className="group relative flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl text-sm font-black text-white transition-all shadow-lg overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${BRAND.red} 0%, #ff334d 100%)`,
                boxShadow: `0 10px 25px -8px ${BRAND.red}90`,
              }}
            >
              <svg className="w-4 h-4 transition-transform group-hover:rotate-90" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"></path>
              </svg>
              Publicar propiedad
              <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

