// Historial de versiones de InfoCasa (página /versiones y pie de página).
// Para publicar una versión nueva: agregarla ARRIBA de la lista (la primera es la actual).
// Regla de oro (CLAUDE.md → "Regla de oro: versionado"): cada cambio sube la versión menor
// (1.5 → 1.6); la mayor (2.0) solo si lo pide el usuario. El número es el mismo en el front
// (package.json), el back (config/app.php) y los CHANGELOG.md de ambos repos.
// Solo novedades para usuarios en lenguaje simple: nada de rutas, endpoints, librerías,
// servidores, configuración ni detalles de fallas de seguridad.

export const VERSIONS = [
  {
    version: "3.5",
    date: "2026-12-29",
    title: "Ubicaciones más precisas y una búsqueda que te entiende mejor",
    highlights: [
      "Al publicar, el mapa sigue a la dirección que escribís. Podés arrastrar el pin y lo confirmás antes de publicar.",
      "Te avisamos si encontramos la calle pero no la altura, o si el pin quedó lejos del lugar que elegiste.",
      "Podés comparar el pin con Google Maps mientras cargás o editás un aviso, y te marcamos los que conviene revisar.",
      "Sumamos ciudades y pueblos de Tucumán, Salta, Jujuy, Catamarca, La Rioja y Santiago del Estero para publicar en todo el NOA.",
      "La búsqueda por voz y por texto reconoce mejor los nombres de ciudades y barrios, aunque estén mal escritos.",
      "Si corregimos la ubicación de alguna de tus propiedades en el mapa, te llega un único aviso en la campanita.",
    ],
  },
  {
    version: "3.2",
    date: "2026-12-28",
    title: "Un inicio más simple y directo",
    highlights: [
      "Nuevo inicio: el buscador es lo primero que ves y con un solo paso elegís operación, lugar y tipo de propiedad.",
      "El menú de la izquierda ahora te lleva directo a comprar, alquilar o temporario.",
      "Accesos a la vista para quien busca, para dueños directos y para inmobiliarias, sin ventanas que se abren al entrar.",
      "Nuevo encabezado en todo el sitio, con los colores de Infocasa.",
      "Nos despedimos de la decoración navideña.",
    ],
  },
  {
    version: "3.1",
    date: "2026-12-17",
    title: "Tu panel muestra todas tus propiedades y podés cambiar tu correo",
    highlights: [
      "Tu panel ahora muestra y cuenta todas tus propiedades, aunque tengas más de 100.",
      "Elegir un plan desde tu panel es más claro: cada plan muestra su precio, qué incluye y cuál es el tuyo.",
      "Desde tu perfil podés cambiar el correo de tu cuenta. Te enviamos un enlace para confirmarlo y un aviso al correo anterior.",
    ],
  },
  {
    version: "3.0",
    date: "2026-12-17",
    title: "Navegación más simple y fotos a un toque",
    highlights: [
      "Header más limpio: todas las secciones ahora están en el menú de las tres rayitas, arriba a la izquierda.",
      "Pasá las fotos de cada propiedad con las flechas, sin entrar al aviso: en el inicio, el marketplace y el mapa.",
      "El mapa ocupa toda la pantalla y los filtros quedan a un costado.",
      "Tarjetas más compactas en el celular, también en el mapa.",
      "Nueva bienvenida con video: contanos si sos inmobiliaria, dueño directo o interesado y te llevamos a tu página.",
      "Nueva página para quienes buscan propiedad.",
    ],
  },
  {
    version: "2.5",
    date: "2026-12-10",
    title: "Filtros, mapa y marketplace renovados",
    highlights: [
      "Nuevo selector de operación (Comprar, Alquilar, Temporario y más) para empezar a buscar más rápido.",
      "Antes de aplicar los filtros ves cuántas propiedades vas a encontrar.",
      "El mapa muestra cuántas propiedades hay en la zona que estás mirando y tiene accesos rápidos a los filtros.",
      "Filtros del marketplace más ordenados y cómodos, también en el celular.",
    ],
  },
  {
    version: "2.4",
    date: "2026-12-10",
    title: "Conocé las inmobiliarias que ya están en Infocasa",
    highlights: [
      "En el inicio vas a ver los logos de las inmobiliarias que ya publican en Infocasa, pasando de a poco.",
      "Si sos inmobiliaria, tu logo aparece solo cuando tenés tu foto de perfil cargada y al menos una propiedad publicada.",
    ],
  },
  {
    version: "2.3",
    date: "2026-12-10",
    title: "Infocasa más cómoda en el celular",
    highlights: [
      "Nueva barra de navegación abajo de la pantalla, al alcance del pulgar: Inicio, Buscar, Mapa, Publicar y tu panel a un toque.",
      "En las propiedades, deslizá las fotos con el dedo, mirá el precio apenas entrás y consultá o llamá desde la barra de abajo sin buscar el formulario.",
      "El inicio y tu panel ocupan menos lugar: el buscador aparece enseguida, las destacadas y las noticias se deslizan de costado y tus números se leen de un vistazo.",
    ],
  },
  {
    version: "2.2",
    date: "2026-12-10",
    title: "Modo nocturno más cómodo de leer",
    highlights: [
      "El modo nocturno se ve bien en todo el sitio: ya no quedan letras oscuras sobre fondo oscuro en el menú, tu panel, las fichas de propiedades ni las páginas informativas.",
      "Colores pensados para cada cosa: títulos y textos en grises claros, fondos en grises neutros, y avisos de estado (borrador, pausada, error, éxito) que se distinguen sin encandilar.",
    ],
  },
  {
    version: "2.1",
    date: "2026-12-09",
    title: "Tu panel te cuenta cómo les va a tus propiedades",
    highlights: [
      "En tu panel ves cuántas veces miraron tus propiedades, cuántas personas te contactaron y cuántas las guardaron en favoritos, comparado con el período anterior.",
      "Elegí ver los últimos 7 días, 30 días o 3 meses, y mirá cuáles de tus propiedades son las más vistas.",
      "Si alguna de tus propiedades publicadas no recibe visitas, te avisamos con consejos para mejorarla.",
      "Nuevo botón \"Detectar duplicadas\": encuentra propiedades que cargaste más de una vez y te deja revisarlas, pausarlas o eliminarlas en un solo lugar.",
    ],
  },
  {
    version: "2.0",
    date: "2026-12-06",
    title: "Llegó Infocasa 2.0",
    highlights: [
      "Infocasa se renueva: menú nuevo con el logo al centro que te lleva al inicio, una flecha para volver a la página anterior y una tuerca con tus opciones.",
      "Modo nocturno para todo el sitio, para navegar de noche con colores oscuros y más cómodos.",
      "Buscá dibujando tu zona en el mapa o pintando barrios y localidades del NOA, y pasá del mapa al listado sin perder lo elegido.",
      "Para estas fiestas, Infocasa se viste de Navidad: fondos que cambian con el momento del día, Papá Noel con la llave de tu nuevo hogar, nieve y música navideña que podés apagar cuando quieras.",
    ],
  },
  {
    version: "1.12",
    date: "2026-12-06",
    title: "Buscá dibujando tu zona en el mapa",
    highlights: [
      "En el mapa podés dibujar la zona que te interesa, punto por punto o a mano alzada, y ver solo las propiedades de esa área.",
      "Podés pintar barrios o localidades del NOA para buscar en varios a la vez, y pasar del mapa al listado sin perder la zona elegida.",
      "Nuevas capas para recorrer las seis provincias del NOA: Catamarca, Jujuy, La Rioja, Salta, Santiago del Estero y Tucumán.",
      "Si un barrio existe en más de una ciudad (por ejemplo, Barrio Norte), te preguntamos cuál querés en lugar de adivinar.",
      "En los filtros con listas largas podés escribir para encontrar la opción más rápido.",
      "Al publicar, el formulario te avisa si el barrio escrito no existe o es ambiguo, y te informa cuando un alquiler temporario queda pendiente de aprobación.",
    ],
  },
  {
    version: "1.11",
    date: "2026-12-05",
    title: "Llegó el modo nocturno",
    highlights: [
      "Nuevo modo nocturno para todo Infocasa: tocá la luna en el menú para pasar a colores oscuros, más cómodos de noche.",
      "Recordamos tu elección para la próxima visita y, si nunca elegiste, usamos la preferencia de tu celular o computadora.",
      "Menú renovado: el logo al centro te lleva al inicio, una flecha para volver a la página anterior y una tuerca con tus opciones (modo nocturno y nieve). Para las fiestas, el menú se viste de rojo con una rama de pino y la nieve es más realista.",
      "Navidad con música: la página de inicio cambia de fondo cada 5 minutos (día, tarde y noche) y suena una música navideña suave. Podés silenciarla con la nota musical de abajo a la izquierda y cambiar el fondo desde la tuerca.",
    ],
  },
  {
    version: "1.10",
    date: "2026-12-05",
    title: "Infocasa se viste de Navidad",
    highlights: [
      "Llegó \"La llave de la Navidad\": la página de inicio estrena de fondo la imagen de nuestra campaña de Navidad 2026, con un buscador navideño y una guirnalda de pino con lucecitas, muérdago, moño dorado y esferas.",
      "El sitio se viste de fiesta: menú rojo con una rama de pino, franja dorada y nieve, y una nieve muy suave que cae en todas las páginas.",
      "Todas las fotos de perfil llevan su gorrito de Navidad: en tu menú, en las tarjetas de las propiedades y en la ficha de cada aviso.",
    ],
  },
  {
    version: "1.9",
    date: "2026-12-03",
    title: "Tus vendedores reciben las consultas por WhatsApp",
    highlights: [
      "Las inmobiliarias tienen una nueva sección \"Vendedores\" en su panel para añadir a su equipo con el WhatsApp de cada uno.",
      "Cada consulta se reparte por turno entre los vendedores: primero uno, después el siguiente, y así en ciclo, para que todos reciban la misma cantidad.",
      "Al tocar \"Enviar consulta\", el interesado pasa directo al WhatsApp del vendedor que le tocó, con un mensaje listo sobre la propiedad.",
      "La inmobiliaria recibe un mail con cada consulta: qué propiedad, quién preguntó y qué vendedor la atiende.",
      "Podés pausar a un vendedor (por ejemplo, si está de vacaciones) y deja de recibir consultas hasta que lo reactives.",
    ],
  },
  {
    version: "1.8",
    date: "2026-12-03",
    title: "Planes e InfoMonedas más accesibles",
    highlights: [
      "Nuevos precios más accesibles para planes y paquetes de InfoMonedas.",
    ],
  },
  {
    version: "1.7",
    date: "2026-12-02",
    title: "Más control sobre las visitas y los contactos",
    highlights: [
      "Nuevo panel de métricas para el equipo de InfoCasa: cuántas personas visitan el sitio, en qué días y horarios, y desde qué dispositivos.",
      "Ranking de las propiedades más vistas y de las que generan más consultas, con su tasa de conversión.",
      "Filtros por fechas, zona, tipo de propiedad, operación e inmobiliaria para analizar cada segmento.",
      "Resumen por inmobiliaria con sus visitas, consultas, destacados e InfoMonedas, y reportes diarios, semanales y mensuales que llegan por mail y se pueden descargar en Excel.",
      "En la ficha de cada propiedad, el teléfono del anunciante ahora se puede tocar para llamar directo.",
    ],
  },
  {
    version: "1.6",
    date: "2026-11-30",
    title: "Importación en tiempo real y publicación en un clic",
    highlights: [
      "La barra de progreso de la importación avanza en tiempo real, propiedad por propiedad, y tus borradores van apareciendo en \"Mis propiedades\" mientras se importan.",
      "Publicá un borrador directamente desde la lista con el botón \"Publicar\", sin tener que entrar a editarlo.",
      "Seleccioná varios borradores y publicalos juntos con \"Publicar seleccionadas\".",
      "Al terminar una importación te preguntamos si querés publicar todas las propiedades importadas en ese momento o dejarlas como borrador para revisarlas.",
    ],
  },
  {
    version: "1.5",
    date: "2026-11-28",
    title: "Importá tus propiedades desde un archivo",
    highlights: [
      "Cargá muchas propiedades de una sola vez con un archivo CSV, desde \"Publicar propiedad\" → \"Importar desde CSV\".",
      "Plantilla para descargar y una guía paso a paso con las columnas que tenés que completar.",
      "Traemos las fotos de cada propiedad automáticamente y te mostramos el avance de la importación.",
      "Las propiedades importadas quedan como borradores para que las revises antes de publicarlas, con un resumen de las filas que necesitan corrección.",
    ],
  },
  {
    version: "1.4",
    date: "2026-11-25",
    title: "Llega InfoCasa Guía",
    highlights: [
      "InfoCasa Guía: un directorio de profesionales, oficios y servicios, comercios y proveedores, y empresas del NOA.",
      "Buscá por rubro, categoría, provincia o localidad, y encontrá quién trabaja cerca tuyo con el filtro \"Cerca mío\".",
      "Cada publicación tiene fotos, horarios, zona de trabajo y contacto directo por WhatsApp, consulta o pedido de presupuesto.",
      "Publicá tu negocio gratis desde tu panel y respondé las consultas que te llegan.",
    ],
  },
  {
    version: "1.3",
    date: "2026-11-24",
    title: "Visitas en las tarjetas y nuevos canales de contacto",
    highlights: [
      "Las tarjetas de propiedades muestran cuántas visitas recibió cada publicación.",
      "Nuevo correo de soporte: soporte@infocasa.com.ar.",
      "Textos del sitio actualizados: InfoCasa es el portal inmobiliario del NOA, especializado en Tucumán.",
    ],
  },
  {
    version: "1.2",
    date: "2026-11-23",
    title: "Planos y bienvenida",
    highlights: [
      "Ahora podés subir el plano de tu propiedad al publicarla o editarla.",
      "Botones para ver el plano y el video directamente desde las tarjetas de propiedades, sin entrar a la ficha.",
      "Pop-up de bienvenida para quienes visitan InfoCasa por primera vez, con el Plan Fundador.",
    ],
  },
  {
    version: "1.1",
    date: "2026-11-20",
    title: "Destacados para siempre y súper destacadas",
    highlights: [
      "Destacar una propiedad usa 1 destacado de tu billetera y la deja destacada para siempre.",
      "Asignale 1 o más InfoMonedas y tu propiedad pasa a ser súper destacada: aparece antes que todas.",
      "Nuevo orden del marketplace: primero las súper destacadas (las que tienen más InfoMonedas arriba), después las destacadas y luego el resto.",
      "Los planes cargan destacados e InfoMonedas en tu billetera para que los uses cuando quieras.",
      "Los planes pagos se abonan una sola vez y cubren 30 días: no hay débitos automáticos.",
      "Si tu plan vence, tus propiedades quedan archivadas durante 30 días y vuelven a publicarse cuando renovás. Te avisamos por correo al archivarlas y 5 días antes de que se borren.",
      "Las tarjetas de propiedades muestran si la publicación tiene video y la foto de quien publica.",
      "Mejoras de seguridad y estabilidad.",
    ],
  },
  {
    version: "1.0",
    date: "2026-11-17",
    title: "Lanzamiento de InfoCasa",
    highlights: [
      "Buscador de propiedades con mapa interactivo para el NOA, especializado en Tucumán.",
      "Publicación de propiedades con hasta 30 fotos y hasta 3 videos, comprimidos automáticamente en calidad 720p.",
      "Planes para dueños directos e inmobiliarias, incluido el Plan Fundador.",
      "Marketplace con propiedades destacadas.",
      "InfoMonedas para posicionar tus propiedades más arriba.",
      "Punto InfoCasa: póster con código QR que lleva a la ficha online de la propiedad.",
      "Consultas directas al anunciante, favoritos y avisos de búsqueda.",
    ],
  },
];

export const CURRENT_VERSION = VERSIONS[0].version;

/** "2026-11-17" → "17/11/2026" (sin pasar por Date para evitar corrimientos de zona horaria). */
export const formatVersionDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
