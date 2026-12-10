import React from "react";

const TabButton = ({ id, activeTab, setActiveTab, children, accent = "blue" }) => {
  const isActive = activeTab === id;
  const activeText = accent === "amber" ? "text-amber-600" : "text-blue-600";
  const hover = accent === "amber" ? "hover:text-amber-600" : "hover:text-slate-600";
  const bar = accent === "amber" ? "bg-amber-600" : "bg-blue-600";
  return (
    <button
      onClick={() => setActiveTab(id)}
      className={`shrink-0 whitespace-nowrap pb-3 md:pb-4 text-sm md:text-base font-bold transition-all relative ${isActive ? activeText : `text-slate-400 ${hover}`}`}
    >
      {children}
      {isActive && <span className={`absolute bottom-0 left-0 w-full h-1 ${bar} rounded-t-full`}></span>}
    </button>
  );
};

/** Barra de tabs del dashboard, según rol (buyer / seller / admin). */
export default function DashboardTabs({ isBuyer, isAdmin, activeTab, setActiveTab, pendingCertCount = 0, showSellers = false }) {
  const tabProps = { activeTab, setActiveTab };

  return (
    <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-6 md:gap-8 overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible border-b border-slate-200 mb-6 md:mb-8">
      {isBuyer ? (
        <>
          {/* 👇 NUEVA TAB: Mis Avisos de Búsqueda (primera en el orden) */}
          <TabButton id="search_alerts" {...tabProps}>Mis Avisos de Búsqueda</TabButton>
          <TabButton id="favorites" {...tabProps}>Mis Favoritos</TabButton>
          <TabButton id="sent_leads" {...tabProps}>Mis Consultas</TabButton>
          <TabButton id="guia" {...tabProps}>InfoCasa Guía</TabButton>
        </>
      ) : (
        <>
          {/* El admin no publica → no tiene "Mis Propiedades". */}
          {!isAdmin && <TabButton id="properties" {...tabProps}>Mis Propiedades</TabButton>}
          {!isAdmin && <TabButton id="received_alerts" {...tabProps}>Clientes Interesados</TabButton>}
          <TabButton id="leads" {...tabProps}>Consultas Recibidas</TabButton>
          {/* Inmobiliarias: vendedores que reciben las consultas en ciclo (spec dashboard/sellers). */}
          {!isAdmin && showSellers && <TabButton id="sellers" {...tabProps}>Vendedores</TabButton>}
          {!isAdmin && <TabButton id="guia" {...tabProps}>InfoCasa Guía</TabButton>}
          {isAdmin && (
            <>
              <TabButton id="admin_metrics" accent="amber" {...tabProps}>Métricas</TabButton>
              <TabButton id="admin_users" accent="amber" {...tabProps}>Gestión de Usuarios</TabButton>
              <TabButton id="admin_properties" accent="amber" {...tabProps}>Moderación Propiedades</TabButton>
              <TabButton id="certifications" accent="amber" {...tabProps}>
                <span className="inline-flex items-center gap-2">
                  Certificaciones
                  {pendingCertCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full bg-amber-500 text-white text-[10px] font-black">
                      {pendingCertCount}
                    </span>
                  )}
                </span>
              </TabButton>
              <TabButton id="guia" accent="amber" {...tabProps}>InfoCasa Guía</TabButton>
            </>
          )}
        </>
      )}
    </div>
  );
}
