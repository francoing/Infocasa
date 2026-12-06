// La respuesta del alta manda: un alquiler temporario queda pendiente de moderación y no
// puede usar destacado ni InfoMonedas hasta aprobarse. El destacado y las InfoMonedas viajan
// en el mismo POST de la propiedad (spec backend monetization/featured_and_archive): la
// billetera del usuario decide si alcanzan, no el plan.
export async function submitNewProperty({ formData, imageFiles, videoFiles, create, upload, uploadVideos, onVideoProgress }) {
  const temporary = formData.get("operation") === "temporary_rent";
  if (temporary) {
    formData.set("publication_type", "basic");
    formData.set("infocoins_amount", "0");
  } else if (!formData.get("publication_type")) {
    formData.set("publication_type", "basic");
  }

  const { data: property } = await create(formData);
  const issues = [];
  if (imageFiles?.length) {
    try {
      await upload(property.id, imageFiles);
    } catch {
      issues.push("No se pudieron guardar todas las fotos.");
    }
  }

  // Videos: se suben en partes y el servidor los comprime a 720p en segundo plano.
  if (videoFiles?.length && uploadVideos) {
    const failed = await uploadVideos(property.id, videoFiles, onVideoProgress);
    if (failed > 0) issues.push("No se pudieron subir algunos videos. Podés volver a intentarlo editándola.");
  }

  return { status: property.status, issues };
}

export function propertySaveMessage({ status, issues }) {
  const message = {
    pending_approval: "Propiedad guardada. El alquiler temporario quedó pendiente de aprobación.",
    published: issues.length ? "Propiedad publicada." : "Propiedad publicada correctamente.",
  }[status] || "Propiedad guardada. Revisá su estado en tu panel.";

  return [message, ...issues].join(" ");
}
