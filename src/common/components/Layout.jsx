import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "../../lib/utils";
import FooterLogo from "./FooterLogo";
import { CURRENT_VERSION } from "../../data/versions";
import WhatsAppButton from "./WhatsAppButton";
import EmailVerificationBanner from "./EmailVerificationBanner";
import SiteHeader from "./SiteHeader";
import MobileTabBar from "./MobileTabBar";
import ChristmasEffects from "./ChristmasEffects";
import { isChristmasThemeActive } from "../../lib/seasonalTheme";
import { scrollHomeToTop } from "../../lib/scrollHomeToTop";

// Paleta corporativa (según manual de marca)
const BRAND = {
  red: "#ff0019",
  gold: "#ffda31",
  gray: "#1a1a1a",
};
  
export default function Layout({ children }) {
  const xmas = isChristmasThemeActive();
  // El mapa ocupa toda la pantalla (2.6): sin pie de página debajo.
  const fullScreen = useLocation().pathname.startsWith("/explore");

  return (
    <div className={cn("flex flex-col min-h-screen pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0", xmas && "theme-navidad")}>
      <SiteHeader />
      <main className="flex-grow pt-16 lg:pt-20">
        <EmailVerificationBanner />
        {children}
      </main>
      {!fullScreen && <Footer />}
      <WhatsAppButton />
      <MobileTabBar />
      {xmas && <ChristmasEffects />}
    </div>
  );
}

/* ============================================================
  FOOTER
  ============================================================ */
function Footer() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <footer
      className={cn(
        "w-full bg-[#1a1a1a] text-white xmas-footer",
        isHome ? "mt-0" : "mt-20"
      )}
    >
      <div className="h-1.5 w-full" style={{ background: BRAND.gold }} />
      <div className="h-1 w-full" style={{ background: BRAND.red }} />

      <div className="grid grid-cols-2 lg:grid-cols-[2fr_repeat(3,1fr)] gap-8 md:gap-12 px-6 md:px-12 py-10 md:py-16 max-w-7xl mx-auto w-full">
        <div className="col-span-2 lg:col-span-1 text-center lg:text-left">
          <div className="mb-4 flex justify-center lg:justify-start">
            <Link to="/" onClick={scrollHomeToTop} className="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" aria-label="Ir al inicio">
              <FooterLogo size="text-2xl" />
            </Link>
          </div>
          <p className="text-sm text-slate-300 font-medium mb-6">
            Más opciones, mejores decisiones.
          </p>
          <div className="flex justify-center lg:justify-start gap-4">
            <SocialIcon href="https://www.instagram.com/infocasa.com.ar/">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </SocialIcon>
            <SocialIcon href="https://www.facebook.com/profile.php?id=61594163471679">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
              </svg>
            </SocialIcon>
          </div>
        </div>

        <div className="text-center lg:text-left">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6" style={{ color: BRAND.gold }}>
            Plataforma
          </h3>
          <ul className="space-y-4">
            <li><Link to="/search" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Comprar</Link></li>
            <li><Link to="/search" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Alquilar</Link></li>
            <li><Link to="/search" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Temporario</Link></li>
            <li><Link to="/register" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Publicar propiedad</Link></li>
            <li><Link to="/guia" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">InfoCasa Guía</Link></li>
          </ul>
        </div>

        <div className="text-center lg:text-left">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6" style={{ color: BRAND.gold }}>
            Empresa
          </h3>
          <ul className="space-y-4">
            <li><Link to="/sobre-nosotros" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Nosotros</Link></li>
            <li><Link to="/noticias" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Noticias</Link></li>
            <li><Link to="/contacto" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Contacto</Link></li>
            <li><Link to="/versiones" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Versiones</Link></li>
          </ul>
        </div>

        <div className="text-center lg:text-left">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6" style={{ color: BRAND.gold }}>
            Legal
          </h3>
          <ul className="space-y-4">
            <li><Link to="/terminos-y-condiciones" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Términos y condiciones</Link></li>
            <li><Link to="/politica-de-privacidad" className="text-xs text-slate-300 font-medium hover:text-[#ffda31] hover:translate-x-0.5 transition-all block">Política de privacidad</Link></li>            </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 md:px-12 py-6 max-w-7xl mx-auto w-full">
        <p className="text-xs text-slate-400 font-medium text-center">
          © 2026 Infocasa. Todos los derechos reservados. ·{" "}
          <Link to="/versiones" className="hover:text-[#ffda31] transition-colors">
            Versión {CURRENT_VERSION}
          </Link>
        </p>
      </div>
    </footer>
  );
}

function SocialIcon({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="p-2 bg-white/10 rounded-xl border border-white/10 text-white cursor-pointer transition-all hover:-translate-y-1 shadow-sm inline-flex items-center justify-center"
      onMouseEnter={(e) => (e.currentTarget.style.background = BRAND.red)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
    >
      {children}
    </a>
  );
}
