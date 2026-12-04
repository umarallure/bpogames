// All landing-page copy lives here (Spanish, Colombia). Values marked PLACEHOLDER are
// sample data and must be replaced with the real ones before launch.

export const ui = {
  htmlLang: "es-CO",
  metaTitle: "BPO Games Colombia · La liga de los BPO",
  metaDescription:
    "Torneo de eliminación directa para BPO y centros de contacto de Colombia. Compite por rendimiento, sube en la llave y gana premios en efectivo.",
  ogLocale: "es_CO",
  signIn: "Acceder",
  navLabel: "Principal",
  crestAlt: "Escudo de BPO Games Colombia",
  bracketAlt: "Llave de eliminación directa de 16 equipos",
  medalAlt: "Medalla del puesto",
  language: "Idioma",
  switchTo: "English",
  switchToCode: "en",
};

export const nav = [
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#reglas", label: "Reglas" },
  { href: "#premios", label: "Premios" },
  { href: "#calendario", label: "Calendario" },
  { href: "#preguntas", label: "Preguntas" },
];

export const hero = {
  badge: "Inscripciones abiertas · Temporada 2027",
  title: ["La liga de los", "BPO de Colombia"],
  subtitle:
    "Tu centro de contacto contra los mejores del país. Eliminación directa, resultados diarios y premios en efectivo. Aquí no gana el más grande: gana el que mejor juega.",
  primary: "Inscribir mi BPO",
  secondary: "Ver cómo funciona",
  chips: ["16 equipos", "6 semanas de competencia", "Premios en efectivo"],
};

export const stats = [
  { value: "16", label: "BPO en competencia" },
  { value: "6", label: "Semanas de partidos" },
  { value: "1", label: "Punto por cada día ganado" },
  { value: "3", label: "Puntos para avanzar" },
];

export const how = {
  eyebrow: "Cómo funciona",
  title: "Un torneo de eliminación directa, como el Mundial",
  lead: "Cada BPO es un club. Cada día hábil es un partido. Los resultados salen de las ventas reales de tu equipo.",
  steps: [
    {
      n: "1",
      title: "Inscribe tu BPO",
      text: "Registra el nombre y el escudo de tu centro y recibe tu pase de acceso.",
    },
    {
      n: "2",
      title: "Juega cada día",
      text: "De lunes a viernes tu equipo enfrenta a su rival de la llave. Cada día ganado vale 1 punto.",
    },
    {
      n: "3",
      title: "Avanza a la final",
      text: "El primero en llegar a 3 puntos pasa de ronda. Quien llega a 3 derrotas queda eliminado.",
    },
  ],
  space: {
    title: "Tu pase, tu cancha",
    text: "Con tu pase entras a un espacio exclusivo de tu BPO: tu nombre, tu escudo, tus agentes y tus resultados. Nadie más ve tus datos.",
    items: ["Panel con el marcador de tu BPO", "Tu llave y tu próximo rival", "Ranking de tus agentes", "Historial de partidos"],
  },
};

export const fair = {
  eyebrow: "Juego limpio",
  title: "Cualquier tamaño puede ganar",
  text: "Sabemos que algunos centros tienen cientos de agentes y otros apenas un puñado. Por eso el marcador se mide por rendimiento y no por volumen bruto, para que un equipo pequeño y disciplinado pueda superar a un gigante.",
  points: [
    { title: "Puntaje justo", text: "Los resultados se ajustan al tamaño del equipo." },
    { title: "Datos verificados", text: "Cada venta se valida antes de sumar al marcador." },
    { title: "Reglas iguales", text: "El mismo reglamento y las mismas métricas para todos." },
  ],
  note: "El método exacto de puntaje se publicará con el reglamento oficial.",
};

export const rules = {
  eyebrow: "Reglamento",
  title: "Las reglas del partido",
  groups: [
    {
      title: "Formato semanal",
      items: [
        "5 días de competencia por semana, de lunes a viernes.",
        "Cada día cuenta como 1 partido y 1 punto.",
        "Los fines de semana son descanso entre rondas.",
      ],
    },
    {
      title: "Cómo se avanza",
      items: [
        "El primer equipo en ganar 3 días avanza a la siguiente ronda.",
        "Quien acumule 3 días perdidos queda eliminado.",
        "Eliminación directa hasta coronar a un campeón.",
      ],
    },
    {
      title: "Requisitos para participar",
      items: [
        "Inscripción completada y pagada antes del cierre.",
        "Un mínimo de ventas mensuales para ser elegible a premios en efectivo.",
        "Aceptar el reglamento oficial de la liga.",
      ],
    },
  ],
  warning: "Para optar a los premios en efectivo, tu BPO debe cumplir el mínimo mensual de ventas definido en el reglamento.",
};

export const prizes = {
  eyebrow: "Premios",
  title: "Se juega por la gloria y por el premio",
  lead: "Los tres mejores equipos de la liga se llevan premios en efectivo. Montos de ejemplo (PLACEHOLDER).",
  podium: [
    { place: 1, name: "Campeón", amount: "USD 10.000", perks: ["Premio en efectivo", "Trofeo de campeón", "Gerente de cuenta por 1 mes", "Reconocimiento en redes"] },
    { place: 2, name: "Subcampeón", amount: "USD 5.000", perks: ["Premio en efectivo", "Trofeo de subcampeón", "Reconocimiento en redes"] },
    { place: 3, name: "Tercer lugar", amount: "USD 2.500", perks: ["Premio en efectivo", "Trofeo de bronce", "Reconocimiento en redes"] },
  ],
};

export const schedule = {
  eyebrow: "Calendario",
  title: "El camino a la final",
  lead: "Fechas por confirmar. Te avisaremos con tiempo.",
  phases: [
    { name: "Inscripciones", detail: "Registra tu BPO y recibe tu pase", when: "Abiertas" },
    { name: "Semana de clasificación", detail: "Prueba el sistema antes del primer partido", when: "Por confirmar" },
    { name: "Octavos de final", detail: "16 → 8 equipos", when: "Por confirmar" },
    { name: "Cuartos de final", detail: "8 → 4 equipos", when: "Por confirmar" },
    { name: "Semifinales", detail: "4 → 2 equipos", when: "Por confirmar" },
    { name: "La Gran Final", detail: "Se define el campeón", when: "Por confirmar" },
  ],
};

export const faq = {
  eyebrow: "Preguntas frecuentes",
  title: "Antes de salir a la cancha",
  items: [
    { q: "¿Quién puede participar?", a: "Cualquier BPO o centro de contacto que venda por teléfono, sin importar su tamaño. Cada centro compite como un club con su propio nombre." },
    { q: "¿Cómo se deciden los partidos?", a: "Cada día hábil es un partido que se gana con los resultados de ventas del equipo. El primero en acumular 3 días ganados avanza." },
    { q: "¿Mi equipo pequeño tiene opciones contra uno grande?", a: "Sí. El marcador se ajusta al tamaño del equipo para premiar el rendimiento y no solo el volumen." },
    { q: "¿Qué ve mi BPO una vez inscrito?", a: "Un espacio privado con tu nombre y escudo: tu marcador, tu llave, tu próximo rival y el ranking de tus agentes. Los datos de tu centro no son visibles para otros." },
    { q: "¿Cómo pago la inscripción?", a: "Al inscribirte te contactamos para confirmar el pago y activar tu pase. Los medios de pago se publicarán antes del cierre de inscripciones." },
    { q: "¿Qué pasa si mi equipo es eliminado?", a: "Conservas el acceso a tu espacio y a tu historial durante toda la temporada." },
  ],
};

export const contact = {
  title: "¿Listo para saltar a la cancha?",
  text: "Inscribe tu BPO hoy o escríbenos si tienes preguntas. Los cupos son limitados a 16 equipos.",
  primary: "Inscribir mi BPO por WhatsApp",
  secondary: "Escribir por correo",
};

export const footer = {
  tagline: "La liga de los BPO de Colombia",
  legal: "© 2027 BPO Games. Todos los derechos reservados.",
};

export const es = { ui, nav, hero, stats, how, fair, rules, prizes, schedule, faq, contact, footer };
export type Dict = typeof es;
