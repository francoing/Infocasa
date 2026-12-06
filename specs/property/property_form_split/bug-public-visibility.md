# Visibilidad de la ficha y precarga de edición

El formulario y la ficha leen `GET /properties/{id}`. React podía reutilizar durante cinco minutos una respuesta anterior al cambio de privacidad o a la pausa del aviso.

La edición necesita una lectura actual con la sesión del dueño y los valores guardados del inmueble. La ficha presenta el punto exacto permitido o el centro público completo. Al faltar ambos, muestra la ausencia de ubicación. Una respuesta 404 debe mostrar «Aviso no disponible» aunque haya existido una lectura previa.

El recorrido de aceptación abre el aviso reservado desde los resultados, inicia sesión como dueño, abre el formulario de un aviso pausado y vuelve al enlace público después de cerrar sesión. La corrida reproducible y los datos están en el documento de etapa 1.
