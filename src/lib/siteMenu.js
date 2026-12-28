import { searchViewUrl } from "../features/search/search.helpers";
import {
  Home, Search, Tag, Key, CalendarDays, Map, BookOpen, Newspaper, Info, Mail, Sparkles, PlusCircle,
  KeyRound, Building2, HeartHandshake, LayoutDashboard, UserRound,
} from "lucide-react";

/**
 * Opciones del menú lateral del header (las tres rayitas, arriba a la izquierda), agrupadas
 * por intención. El header solo deja a la vista logo, tuerca, sesión y "Publicar propiedad";
 * todo lo demás vive acá. Puro: se testea sin renderizar.
 */
export const publishTarget = ({ isAuthenticated, isPublisher }) => {
  if (!isAuthenticated) return "/register";
  return isPublisher ? "/dashboard/properties/create" : "/publicar-gratis";
};

export function siteMenuSections({ isAuthenticated = false, isPublisher = false } = {}) {
  const sections = [];
  if (isAuthenticated) {
    sections.push({
      title: "Mi cuenta",
      items: [
        { to: "/dashboard", label: "Mi panel", icon: LayoutDashboard },
        { to: "/profile", label: "Mi perfil", icon: UserRound },
      ],
    });
  }
  sections.push(
    {
      title: "Buscar",
      items: [
        { to: "/", label: "Inicio", icon: Home, end: true },
        { to: searchViewUrl("/search", { operation: "sale" }), label: "Comprar", icon: Tag },
        { to: searchViewUrl("/search", { operation: "rent" }), label: "Alquilar", icon: Key },
        { to: searchViewUrl("/search", { operation: "temporary_rent" }), label: "Temporario", icon: CalendarDays },
        { to: "/search", label: "Marketplace", icon: Search },
        { to: "/explore", label: "Explorar mapa", icon: Map },
      ],
    },
    {
      title: "¿Qué sos?",
      items: [
        { to: "/interesados", label: "Busco propiedad", icon: HeartHandshake },
        { to: "/publicar-gratis", label: "Soy dueño directo", icon: KeyRound },
        { to: "/plan-fundador", label: "Soy inmobiliaria", icon: Building2 },
      ],
    },
    {
      title: "Publicar",
      items: [{ to: publishTarget({ isAuthenticated, isPublisher }), label: "Publicar propiedad", icon: PlusCircle }],
    },
    {
      title: "Infocasa",
      items: [
        { to: "/guia", label: "InfoCasa Guía", icon: BookOpen },
        { to: "/noticias", label: "Noticias", icon: Newspaper },
        { to: "/sobre-nosotros", label: "Sobre nosotros", icon: Info },
        { to: "/contacto", label: "Contacto", icon: Mail },
        { to: "/versiones", label: "Novedades", icon: Sparkles },
      ],
    }
  );
  return sections;
}

/** ¿El link del menú corresponde a la página actual? */
export const isMenuItemActive = (pathname, item) =>
  item.end || item.to === "/" ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
