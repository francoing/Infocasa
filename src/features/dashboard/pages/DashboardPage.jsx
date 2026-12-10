import { useTogglePropertyStatus } from "@/hooks/usePropertyStatus";
import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import Loader from "@/common/components/Loader";
import CheckoutModal from "@/features/dashboard/components/CheckoutModal";
import { useDashboardData } from "@/hooks/useDashboardData";
import { usePublicationQuota } from "@/hooks/usePublicationQuota";
import DashboardStats from "../components/DashboardStats";
import DashboardTabs from "../components/DashboardTabs";
import FavoritesTab from "../components/FavoritesTab";
import SentLeadsTab from "../components/SentLeadsTab";
import PropertiesTab from "../components/PropertiesTab";
import AdminUsersTab from "../components/AdminUsersTab";
import AdminPropertiesTab from "../components/AdminPropertiesTab";
import AdminMetricsTab from "../components/metrics/AdminMetricsTab";
import CertificationsTab from "../components/CertificationsTab";
import LeadsTab from "../components/LeadsTab";
import SellersTab from "../components/SellersTab";
import PlanPickerModal from "../components/PlanPickerModal";
import SellerHeaderActions from "../components/SellerHeaderActions";
import CsvImportModal from "../components/CsvImportModal";
import OwnerStatsPanel from "../components/OwnerStatsPanel";
import DuplicatesModal from "../components/DuplicatesModal";
import AssignInfocoinsModal from "@/features/infocoins/components/AssignInfocoinsModal";
import FeaturePropertyModal from "@/features/infocoins/components/FeaturePropertyModal";
import MySearchAlertsList from "@/features/searchAlerts/components/MySearchAlertsList";
import ReceivedSearchAlertsList from "@/features/searchAlerts/components/ReceivedSearchAlertsList";
import GuideAdvertiserPanel from "@/features/guide/components/GuideAdvertiserPanel";
import GuideAdminPanel from "@/features/guide/components/GuideAdminPanel";

// `?tab=guia` | `?tab=vendedores` (link directo a "Añadir vendedor").
const TAB_PARAMS = { guia: "guia", vendedores: "sellers" };
const tabFromParam = (param) => TAB_PARAMS[param] ?? null;

/** Pestaña Vendedores: cuentas de inmobiliaria (no admin ni comprador). Spec dashboard/sellers. */
const canManageSellers = (user, isAdmin, isBuyer) => Boolean(user?.agency) && !isAdmin && !isBuyer;

export default function DashboardPage() {

  const {
    user, isAdmin, isBuyer,
    favorites, sentLeads, removeFavorite,
    properties, leads, adminUsers, pendingCertifications,
    userPlan, plansList, loading,
    showCheckout, setShowCheckout,
    reductionPercent, setReductionPercent, reductionCustom, setReductionCustom, reducingId, handleReducePrice,
    deleteProperty, updateLeadStatus, replyToLead, isReplying, moderateCertification, isModerating,
    filterStatus, setFilterStatus, filterDateFrom, setFilterDateFrom, filterDateTo, setFilterDateTo,
    propSearch, setPropSearch, propStatus, setPropStatus, propOperation, setPropOperation,
    handleAssignPlan, updateUserStatus, deleteUser,
  } = useDashboardData();

  const { data: quota } = usePublicationQuota({ enabled: !isBuyer && !isAdmin });
  const noPropsLeft =
    !!quota?.properties &&
    quota.properties.available !== null &&
    quota.properties.available <= 0;

  // `?tab=guia` (CTA de la Guía, mail de consultas) abre la pestaña InfoCasa Guía; `?guia=` su sub-pestaña.
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = tabFromParam(searchParams.get("tab"));
  const sellersEnabled = canManageSellers(user, isAdmin, isBuyer);

  // "Importar desde CSV" (menú Publicar o `?import=csv` desde el menú de usuario). Spec dashboard/csv_import.
  const [showCsvImport, setShowCsvImport] = useState(searchParams.get("import") === "csv");
  const [csvImportId, setCsvImportId] = useState(null);
  const importRequested = searchParams.get("import") === "csv";
  useEffect(() => {
    if (importRequested) setShowCsvImport(true);
  }, [importRequested]);
  const closeCsvImport = useCallback(() => {
    setShowCsvImport(false);
    if (searchParams.get("import")) {
      const next = new URLSearchParams(searchParams);
      next.delete("import");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const [activeTab, setActiveTab] = useState(requestedTab ?? "properties");

  useEffect(() => {
    setActiveTab(requestedTab ?? (isBuyer ? "search_alerts" : isAdmin ? "admin_properties" : "properties"));
  }, [isBuyer, isAdmin, requestedTab]);

  const [expandedId, setExpandedId] = useState(null);
  const [replyingLeadId, setReplyingLeadId] = useState(null);
  const [replyBody, setReplyBody] = useState("");

  const [localSearch, setLocalSearch] = useState("");
  const [localStatus, setLocalStatus] = useState("");
  const [localOperation, setLocalOperation] = useState("");

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPlanPicker, setShowPlanPicker] = useState(false);
  const [showDuplicates, setShowDuplicates] = useState(false);
  const closeDuplicates = useCallback(() => setShowDuplicates(false), []);

  const [assignTarget, setAssignTarget] = useState(null);
  const [featureTarget, setFeatureTarget] = useState(null);

  const applyPropertyFilters = () => {
    setPropSearch(localSearch);
    setPropStatus(localStatus);
    setPropOperation(localOperation);
  };

  const clearPropertyFilters = () => {
    setLocalSearch("");
    setLocalStatus("");
    setLocalOperation("");
    setPropSearch("");
    setPropStatus("");
    setPropOperation("");
  };

  const handleSendReply = async (leadId) => {
    if (!replyBody.trim()) return;
    try {
      await replyToLead(leadId, replyBody);
      setReplyBody("");
      setReplyingLeadId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const openCheckout = (plan) => {
    setSelectedPlan(plan);
    setShowPlanPicker(false);
    setShowCheckout(true);
  };

  const confirmDeleteProperty = (id) => {
    if (window.confirm("¿Estás seguro de eliminar esta propiedad?")) deleteProperty(id);
  };

  const confirmModerateProperty = (id) => {
    if (window.confirm("¿Dar de baja esta propiedad?")) deleteProperty(id);
  };

  const confirmDeleteUser = (id) => {
    if (window.confirm("¿Borrar este usuario permanentemente?")) deleteUser(id);
  };

  const toggleExpand = (id) => setExpandedId(expandedId === id ? null : id);

  // Las invalidaciones (mis propiedades, marketplace, billetera) las hacen los hooks de mutación.
  const handleAssignInfocoinsSuccess = () => setAssignTarget(null);
  const handleFeatureSuccess = () => setFeatureTarget(null);

  const { mutate: toggleStatus } = useTogglePropertyStatus();

  const handleToggleStatus = (propertyId) => {
    toggleStatus(propertyId, {
      onError: (err) => alert(err.message || "Error al cambiar el estado de la propiedad"),
    });
  };

  const renderTab = () => {
    switch (activeTab) {
      case "guia":
        return isAdmin ? <GuideAdminPanel /> : <GuideAdvertiserPanel initialTab={searchParams.get("guia") ?? undefined} />;
      case "search_alerts":
        return <MySearchAlertsList />;
      case "received_alerts":
        return <ReceivedSearchAlertsList />;
      case "favorites":
        return <FavoritesTab favorites={favorites} onRemoveFavorite={removeFavorite} />;
      case "sent_leads":
        return (
          <SentLeadsTab
            sentLeads={sentLeads}
            filterStatus={filterStatus} setFilterStatus={setFilterStatus}
            filterDateFrom={filterDateFrom} setFilterDateFrom={setFilterDateFrom}
            filterDateTo={filterDateTo} setFilterDateTo={setFilterDateTo}
          />
        );
      case "properties":
        return isAdmin ? null : (
          <PropertiesTab
            properties={properties}
            filters={{
              localSearch, setLocalSearch, localStatus, setLocalStatus, localOperation, setLocalOperation,
              propSearch, propStatus, propOperation,
              onApply: applyPropertyFilters, onClear: clearPropertyFilters,
            }}
            rowProps={{
              expandedId, onToggleExpand: toggleExpand, onDelete: confirmDeleteProperty,
              onAssignInfocoins: (prop) => setAssignTarget(prop),
              onFeature: (prop) => setFeatureTarget(prop),
              onToggleStatus: handleToggleStatus,
              reductionPercent, setReductionPercent, reductionCustom, setReductionCustom, reducingId, onReducePrice: handleReducePrice,
            }}
          />
        );
      case "sellers":
        return <SellersTab enabled={sellersEnabled} />;
      case "admin_metrics":
        return isAdmin ? <AdminMetricsTab /> : null;
      case "admin_users":
        return isAdmin ? (
          <AdminUsersTab
            adminUsers={adminUsers}
            currentUserId={user.id}
            onUpdateUserStatus={updateUserStatus}
            onDeleteUser={confirmDeleteUser}
          />
        ) : null;
      case "admin_properties":
        return isAdmin ? (
          <AdminPropertiesTab onDeleteProperty={confirmModerateProperty} />
        ) : null;
      case "certifications":
        return isAdmin ? (
          <CertificationsTab
            items={pendingCertifications}
            onModerate={moderateCertification}
            disabled={isModerating}
          />
        ) : null;
      case "leads":
        return (
          <LeadsTab
            leads={leads}
            filterStatus={filterStatus} setFilterStatus={setFilterStatus}
            filterDateFrom={filterDateFrom} setFilterDateFrom={setFilterDateFrom}
            filterDateTo={filterDateTo} setFilterDateTo={setFilterDateTo}
            replyingLeadId={replyingLeadId} setReplyingLeadId={setReplyingLeadId}
            replyBody={replyBody} setReplyBody={setReplyBody}
            onSendReply={handleSendReply} isReplying={isReplying}
            onUpdateLeadStatus={updateLeadStatus}
          />
        );
      default:
        return null;
    }
  };

  const isFreePlan = Number(user?.subscription?.plan?.price) === 0;

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-6 md:py-12">
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center mb-6 md:mb-10 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Panel de Control</h1>
            <p className="text-slate-500">
              {isBuyer
                ? `Bienvenido, ${user?.name}. Gestioná tus avisos y consultas.`
                : `Bienvenido, ${user?.name}. Gestiona tus publicaciones y contactos.`}
            </p>
          </div>

          {!isBuyer && !isAdmin && (
            <SellerHeaderActions
              canPublish={Boolean(userPlan) && !noPropsLeft}
              noPropsLeft={noPropsLeft}
              onImportCsv={() => setShowCsvImport(true)}
              onDetectDuplicates={() => setShowDuplicates(true)}
            />
          )}

          {isBuyer && (
            <Link to="/dashboard/search-alerts/create" className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20">
              <Search className="w-5 h-5" /> Nuevo Aviso de Búsqueda
            </Link>
          )}
        </div>

        <DashboardStats
          isBuyer={isBuyer}
          isAdmin={isAdmin}
          favorites={favorites}
          sentLeads={sentLeads}
          userPlan={userPlan}
          properties={properties}
          leads={leads}
          planExpiresAt={quota?.expires_at}
          onUpgrade={() => setShowPlanPicker(true)}
          isFreePlan={isFreePlan}
        />

        {!isBuyer && !isAdmin && <OwnerStatsPanel />}

        <DashboardTabs
          isBuyer={isBuyer}
          isAdmin={isAdmin}
          showSellers={sellersEnabled}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          pendingCertCount={pendingCertifications.length}
        />

        {loading ? (
          <Loader inline className="py-20" />
        ) : (
          <div>{renderTab()}</div>
        )}
      </div>

      {showPlanPicker && plansList.length > 0 && (
        <PlanPickerModal
          plans={plansList}
          userPlan={userPlan}
          onChoose={openCheckout}
          onClose={() => setShowPlanPicker(false)}
        />
      )}

      {showCheckout && selectedPlan && (
        <CheckoutModal
          plan={selectedPlan}
          onConfirm={() => handleAssignPlan(selectedPlan)}
          onCancel={() => setShowCheckout(false)}
        />
      )}

      <AssignInfocoinsModal
        open={!!assignTarget}
        property={assignTarget}
        onClose={() => setAssignTarget(null)}
        onSuccess={handleAssignInfocoinsSuccess}
      />

      <FeaturePropertyModal
        open={!!featureTarget}
        property={featureTarget}
        onClose={() => setFeatureTarget(null)}
        onSuccess={handleFeatureSuccess}
      />

      {!isBuyer && !isAdmin && (
        <>
          <DuplicatesModal open={showDuplicates} onClose={closeDuplicates} userId={user?.id} />
          <CsvImportModal
            open={showCsvImport}
            onClose={closeCsvImport}
            importId={csvImportId}
            onImportStarted={setCsvImportId}
          />
        </>
      )}
    </>
  );
}
