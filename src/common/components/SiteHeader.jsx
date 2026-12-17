import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Menu } from "lucide-react";
import { cn } from "../../lib/utils";
import { useAuth } from "../../hooks/useAuth";
import Logo from "./Logo";
import UserMenu from "./UserMenu";
import NotificationBell from "./NotificationBell";
import SettingsMenu from "./SettingsMenu";
import SiteMenuDrawer from "./SiteMenuDrawer";
import { publishTarget } from "../../lib/siteMenu";
import { isChristmasThemeActive } from "../../lib/seasonalTheme";
import { scrollHomeToTop } from "../../lib/scrollHomeToTop";

// Paleta corporativa (según manual de marca)
const BRAND = {
  red: "#ff0019",
  gold: "#ffda31",
};

/**
 * Header del sitio, minimalista (referencia: los grandes portales). A la izquierda las tres
 * rayitas que abren el menú lateral con TODA la navegación (+ flecha para volver fuera del
 * inicio); logo al centro (lleva al inicio); a la derecha solo tuerca de opciones, sesión
 * (o campana + usuario) y "Publicar propiedad". Con el tema navideño usa la imagen roja.
 */
export default function SiteHeader() {
  const location = useLocation();
  const { user, isPublisher, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const xmas = isChristmasThemeActive();
  const isHome = location.pathname === "/";
  const publisher = Boolean(isPublisher || isAdmin || ["owner", "agent", "admin"].includes(user?.role));
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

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
          {/* IZQUIERDA: menú (tres rayitas) + volver atrás */}
          <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className={cn(iconBtn, "gap-2 sm:w-auto sm:px-3")}
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
            >
              <Menu className="w-6 h-6" />
              <span className="hidden lg:inline text-sm font-bold">Menú</span>
            </button>
            {!isHome && (
              <button type="button" onClick={goBack} className={iconBtn} aria-label="Volver a la página anterior" title="Volver">
                <ArrowLeft className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* CENTRO: logo (lleva al inicio). En Navidad queda sobre la rama de pino */}
          <Link to="/" onClick={scrollHomeToTop} className="flex items-center justify-center px-1 sm:px-2 transition-transform active:scale-95 hover:scale-105" aria-label="Ir al inicio">
            <Logo
              tight
              white={xmas}
              className={cn("w-auto h-6 sm:h-8 lg:h-11", xmas ? "xmas-logo-shadow" : "drop-shadow-sm")}
            />
          </Link>

          {/* DERECHA: tuerca + sesión + Publicar propiedad */}
          <div className="flex items-center justify-end gap-0.5 sm:gap-2 min-w-0">
            <SettingsMenu buttonClassName={iconBtn} />
            {user ? (
              <div className="flex items-center gap-0.5 sm:gap-2">
                {publisher && <NotificationBell />}
                <UserMenu hideWallet={user.role === "buyer"} />
              </div>
            ) : (
              <Link
                to="/login"
                className={cn(
                  "hidden sm:inline-flex text-sm font-bold px-3 py-2 rounded-full transition-all whitespace-nowrap",
                  xmas ? "text-white hover:bg-white/20 xmas-text-on-band" : "text-[#4a4a49] hover:bg-white/30"
                )}
              >
                Iniciar sesión
              </Link>
            )}
            <Link
              to={publishTarget({ isAuthenticated: Boolean(user), isPublisher: publisher })}
              className="hidden md:inline-flex items-center px-4 py-2.5 rounded-full text-sm font-black transition-all active:scale-95 whitespace-nowrap"
              style={
                xmas
                  ? { background: "linear-gradient(180deg, #ffe58a 0%, #f5c542 60%, #c9962b 100%)", color: "#7a0618", boxShadow: "0 8px 20px -8px rgba(0,0,0,0.5)" }
                  : { background: BRAND.red, color: "#fff", boxShadow: `0 10px 25px -8px ${BRAND.red}80` }
              }
            >
              Publicar propiedad
            </Link>
          </div>
        </div>

        {/* Franja inferior roja (sin tema navideño: la imagen ya trae franja dorada y nieve) */}
        {!xmas && <div className="h-1 w-full" style={{ background: BRAND.red }} />}
      </header>

      <div id="site-menu">
        <SiteMenuDrawer open={menuOpen} onClose={closeMenu} isAuthenticated={Boolean(user)} isPublisher={publisher} />
      </div>
    </>
  );
}
