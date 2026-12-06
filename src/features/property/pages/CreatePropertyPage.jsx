import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import PropertyForm from "../components/PropertyForm";
import { propertySaveMessage, submitNewProperty } from "../propertyCreate.helpers";
import { createProperty, uploadPropertyImages, uploadPropertyVideos } from "../../../hooks/useProperties";
import ArchivePolicyNote from "../../../common/components/ArchivePolicyNote";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";

export default function CreatePropertyPage() {
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const userPlan = user?.subscription?.plan || null;

  const handleSubmit = async (formData, imageFiles, _imageOps, videoOps = {}) => {
    try {
      setLoading(true);

      // formData ya es un FormData (construido en PropertyForm.handleSubmit)
      formData.append("userId", user.id);
      formData.append("publishedAt", new Date().toISOString());

      // Un error al subir fotos o videos no debe inducir a reenviar un aviso ya creado.
      const result = await submitNewProperty({
        formData,
        imageFiles,
        videoFiles: videoOps.videoFiles || [],
        create: createProperty,
        upload: uploadPropertyImages,
        uploadVideos: uploadPropertyVideos,
        onVideoProgress: (n, total, fraction) =>
          setUploadStatus(`Subiendo video ${n} de ${total}… ${Math.round(fraction * 100)}%`),
      });
      setUploadStatus("");

      // El alta pudo usar destacados o InfoMonedas: refrescamos los saldos del usuario.
      await refreshUser?.();

      const notify = result.status === "published" && !result.issues.length ? toast.success : toast.info;
      notify(propertySaveMessage(result));
      navigate("/dashboard");
    } catch (err) {
      console.error("Error al crear la propiedad:", err);
      toast.error(err.message || "Error al crear la propiedad.");
    } finally {
      setLoading(false);
      setUploadStatus("");
    }
  };

  return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-slate-900">Publicar Nueva Propiedad</h1>
          <p className="text-slate-500 mt-2">Completa la información detallada para atraer a potenciales clientes.</p>
          <ArchivePolicyNote className="mt-4" />
        </div>

        <PropertyForm 
          onSubmit={handleSubmit} 
          onCancel={() => navigate("/dashboard")} 
          loading={loading}
          uploadStatus={uploadStatus}
          userPlan={userPlan}
        />
      </div>
  );
}
