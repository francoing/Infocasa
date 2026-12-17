import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../../../common/components/Layout";
import Loader from "../../../common/components/Loader";
import PropertyForm from "../components/PropertyForm";
import { fetchPropertyById, updateProperty, uploadPropertyImages, deletePropertyImage, updatePropertyImagesOrder, uploadPropertyVideos, deletePropertyVideo } from "../../../hooks/useProperties";
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";

export default function EditPropertyPage() {
  const { id } = useParams();
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (!user) return;
    const fetchProperty = async () => {
      try {
        const data = await fetchPropertyById(id);
        // Validar que la propiedad pertenezca al usuario o sea admin
        if (data.owner?.id !== user.id && user.role !== 'admin') {
          toast.error("No tienes permiso para editar esta propiedad.");
          navigate("/dashboard");
          return;
        }
        setInitialData(data);
      } catch (err) {
        console.error("Error fetching property:", err);
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id, user?.id, user?.role, navigate]);

  const handleSubmit = async (formData, imageFiles, imageOps = {}, videoOps = {}) => {
    try {
      setSubmitting(true);

      // formData es un FormData del PropertyForm
      // Actualizar la propiedad con FormData
      await updateProperty(id, formData);

      // Gestión de imágenes (borrar → subir nuevas → fijar orden). Ver spec property/image_management.
      try {
        const { deletedImageIds = [], order = [], changed = false } = imageOps;

        // 1. Borrar las imágenes existentes que el usuario quitó.
        for (const imageId of deletedImageIds) {
          await deletePropertyImage(id, imageId);
        }

        // 2. Subir las imágenes nuevas; devuelven sus IDs en el orden enviado.
        let uploaded = [];
        if (imageFiles && imageFiles.length > 0) {
          uploaded = await uploadPropertyImages(id, imageFiles);
        }

        // 3. Fijar orden + portada según la UI (la 1ª del array es la portada).
        if (changed && order.length > 0) {
          const uploadedIds = uploaded.map(img => img.id);
          let cursor = 0;
          const finalIds = order
            .map(item => (item.type === "new" ? uploadedIds[cursor++] : item.id))
            .filter(imageId => imageId != null);
          if (finalIds.length > 1) {
            await updatePropertyImagesOrder(id, finalIds);
          }
        }
      } catch (imgErr) {
        console.error("Error gestionando imágenes:", imgErr);
        toast.error("La propiedad se actualizó, pero hubo un problema al guardar algunas fotos.");
      }

      // Videos: borrar los quitados y subir los nuevos (se comprimen a 720p en el servidor).
      try {
        for (const videoId of videoOps.deletedVideoIds || []) {
          await deletePropertyVideo(id, videoId);
        }
        const failed = await uploadPropertyVideos(id, videoOps.videoFiles || [], (n, total, fraction) =>
          setUploadStatus(`Subiendo video ${n} de ${total}… ${Math.round(fraction * 100)}%`),
        );
        if (failed > 0) throw new Error(`${failed} video(s) no se pudieron subir`);
      } catch (videoErr) {
        console.error("Error gestionando videos:", videoErr);
        toast.error("La propiedad se actualizó, pero hubo un problema al guardar algunos videos.");
      }

      toast.success("Propiedad actualizada correctamente.");
      navigate(backTo);
    } catch (err) {
      console.error("Error al actualizar la propiedad:", err);
      toast.error("Error al actualizar la propiedad.");
    } finally {
      setSubmitting(false);
      setUploadStatus("");
    }
  };

  // Admin editando una propiedad ajena: aviso arriba (al terminar vuelve al panel, que para
  // el admin abre en Moderación de propiedades).
  const editingAsAdmin = user?.role === "admin" && initialData && initialData.owner?.id !== user.id;
  const backTo = "/dashboard";

  if (loading) {
    return (
        <Loader inline className="min-h-[60vh]" />
    );
  }

  return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-slate-900">Editar Propiedad</h1>
          <p className="text-slate-500 mt-2">Actualiza los datos de tu publicación.</p>
          {editingAsAdmin && (
            <p role="note" className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">
              Estás editando como administrador la publicación de {initialData.owner?.name || "otro usuario"}. Los cambios se guardan en su propiedad.
            </p>
          )}
        </div>
        <PropertyForm 
          initialData={initialData}
          onSubmit={handleSubmit} 
          onCancel={() => navigate(backTo)} 
          loading={submitting}
          uploadStatus={uploadStatus}
        />
      </div>
  );
}
