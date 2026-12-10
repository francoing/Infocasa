import { Home, Search, Map, PlusCircle, LayoutDashboard, UserRound, BookOpen } from "lucide-react";

/** Rutas sin barra inferior: la ficha tiene su barra de contacto y los formularios, sus botones. */
const HIDDEN_ON = [/^\/property\//, /^\/dashboard\/properties\//, /^\/dashboard\/guia\//, /^\/login/, /^\/register/];

/** ¿Se oculta la barra inferior del celular en esta ruta? */
export const isTabBarHidden = (pathname) => HIDDEN_ON.some((re) => re.test(pathname));

/** Pestañas de la barra inferior según quién navega (visitante, interesado o quien publica). */
export function mobileTabs({ isAuthenticated, isPublisher }) {
  const tabs = [
    { to: "/", label: "Inicio", icon: Home, end: true },
    { to: "/search", label: "Buscar", icon: Search },
    { to: "/explore", label: "Mapa", icon: Map },
  ];
  if (!isAuthenticated) {
    tabs.push({ to: "/publicar-gratis", label: "Publicar", icon: PlusCircle });
    tabs.push({ to: "/login", label: "Ingresar", icon: UserRound });
    return tabs;
  }
  tabs.push(isPublisher
    ? { to: "/dashboard/properties/create", label: "Publicar", icon: PlusCircle }
    : { to: "/guia", label: "Guía", icon: BookOpen });
  tabs.push({ to: "/dashboard", label: "Mi panel", icon: LayoutDashboard, end: true });
  return tabs;
}
