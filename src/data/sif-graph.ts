export type GroupId =
  | "firma"
  | "finanzas"
  | "inteligencia"
  | "tecnologia"
  | "marketing"
  | "persona";

export type NodeKind = "hub" | "firma" | "persona" | "rol" | "area" | "servicio";

export type SifNode = {
  id: string;
  label: string;
  short: string;
  kind: NodeKind;
  tags: GroupId[];
  role?: string;
  summary: string;
};

export type SifEdge = {
  source: string;
  target: string;
  label: string;
};

export type FilterId = "todos" | GroupId;

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "finanzas", label: "Finanzas" },
  { id: "inteligencia", label: "Inteligencia" },
  { id: "tecnologia", label: "Tecnología" },
  { id: "marketing", label: "Marketing" },
  { id: "persona", label: "Personas" },
];

export const KIND_LABEL: Record<NodeKind, string> = {
  hub: "Mapa",
  firma: "Firma",
  persona: "Persona",
  rol: "Puesto vacante",
  area: "Área",
  servicio: "Servicio",
};

export const GROUP_LABEL: Record<GroupId, string> = {
  firma: "Firma",
  finanzas: "Finanzas",
  inteligencia: "Inteligencia",
  tecnologia: "Tecnología",
  marketing: "Marketing",
  persona: "Personas",
};

export const ANCHOR: Record<GroupId, { x: number; y: number }> = {
  firma: { x: 0, y: 0 },
  finanzas: { x: 340, y: 30 },
  inteligencia: { x: 70, y: 390 },
  tecnologia: { x: -380, y: 20 },
  marketing: { x: -40, y: -370 },
  persona: { x: 0, y: -20 },
};

/** Estructura pública de Strategic Intelligence Firm. Sin montos ni proyecciones. */
export const NODES: SifNode[] = [
  {
    id: "sif",
    label: "SIF",
    short: "SIF",
    kind: "firma",
    tags: ["firma"],
    role: "Strategic Intelligence Firm",
    summary:
      "Firma que une ingeniería de software, inteligencia estratégica, marketing y formación para dar a empresas y personas una ventaja real.",
  },
  {
    id: "finance",
    label: "Finanzas",
    short: "Finanzas",
    kind: "hub",
    tags: ["finanzas", "firma"],
    role: "Lectura financiera de la firma",
    summary:
      "Mapa de administración y finanzas: cómo se relacionan presupuesto, control, informes y el resto de la firma. No muestra montos, precios ni proyecciones.",
  },
  {
    id: "ceo",
    label: "Gomez Diego Alexander",
    short: "Gomez Diego A.",
    kind: "persona",
    tags: ["firma", "persona"],
    role: "CEO · Sector de Bienvenida",
    summary:
      "Fundador y director general. Visión, estrategia, objetivos y evaluación institucional. Supervisa a los ejecutivos y a Administración y Finanzas.",
  },
  {
    id: "bienvenida",
    label: "Sector de Bienvenida",
    short: "Bienvenida",
    kind: "area",
    tags: ["firma"],
    summary:
      "Puerta de la firma. Evalúa capacidades, analiza errores y ordena el día a día de los ejecutivos.",
  },
  {
    id: "coo",
    label: "Dante",
    short: "Dante",
    kind: "persona",
    tags: ["inteligencia", "persona"],
    role: "COO · Inteligencia y Consultoría",
    summary:
      "Responsable de ejecución, procedimientos, calidad y plazos. Supervisa Inteligencia Estratégica y, de forma provisional, Comercial.",
  },
  {
    id: "cmo",
    label: "Alan",
    short: "Alan",
    kind: "persona",
    tags: ["marketing", "persona"],
    role: "CMO · Marketing y Academia",
    summary:
      "Estrategia de marca, campañas, métricas y catálogo de la Academia SIF.",
  },
  {
    id: "cto",
    label: "CTO",
    short: "CTO · vacante",
    kind: "rol",
    tags: ["tecnologia", "persona"],
    role: "Desarrollo e Investigación",
    summary:
      "Puesto vacante. Arquitectura, seguridad, infraestructura, despliegues y validación de versiones.",
  },
  {
    id: "cfo",
    label: "CFO",
    short: "CFO · vacante",
    kind: "rol",
    tags: ["finanzas", "persona"],
    role: "Administración y Finanzas",
    summary:
      "Puesto vacante. Presupuesto, flujo de caja, facturación y control financiero interno.",
  },
  {
    id: "gabi",
    label: "Gabi",
    short: "Gabi",
    kind: "persona",
    tags: ["marketing", "persona"],
    role: "Closer de ventas · Comercial",
    summary: "Closer de ventas del área comercial. Reporta al COO.",
  },
  {
    id: "exequiel",
    label: "Exequiel",
    short: "Exequiel",
    kind: "persona",
    tags: ["tecnologia", "persona"],
    role: "Desarrollador full stack · Tecnología",
    summary: "Desarrollador full stack del área de tecnología. Reporta al CTO.",
  },
  {
    id: "admin",
    label: "Administración y Finanzas",
    short: "Admin. y Finanzas",
    kind: "area",
    tags: ["finanzas"],
    summary:
      "Presupuestos, costos, márgenes y los procesos que sostienen cada proyecto. Incluye flujo de caja, facturación y control interno.",
  },
  {
    id: "presupuesto",
    label: "Presupuesto",
    short: "Presupuesto",
    kind: "servicio",
    tags: ["finanzas"],
    summary: "Ordena prioridades y límites de cada proyecto antes de ejecutar.",
  },
  {
    id: "flujo",
    label: "Flujo de caja",
    short: "Flujo de caja",
    kind: "servicio",
    tags: ["finanzas"],
    summary: "Seguimiento de entradas y salidas para que la operación no se desordene.",
  },
  {
    id: "facturacion",
    label: "Facturación",
    short: "Facturación",
    kind: "servicio",
    tags: ["finanzas"],
    summary: "Emisión y registro de lo facturado por la firma. Sin listar importes.",
  },
  {
    id: "control",
    label: "Control interno",
    short: "Control interno",
    kind: "servicio",
    tags: ["finanzas"],
    summary: "Revisa que el flujo, los costos y los procesos coincidan con lo previsto.",
  },
  {
    id: "costos",
    label: "Costos",
    short: "Costos",
    kind: "servicio",
    tags: ["finanzas"],
    summary: "Qué insume cada proyecto. El mapa nombra la relación, no un valor.",
  },
  {
    id: "margenes",
    label: "Márgenes",
    short: "Márgenes",
    kind: "servicio",
    tags: ["finanzas"],
    summary: "Resultado de contrastar lo previsto con los costos de cada trabajo.",
  },
  {
    id: "procesos",
    label: "Procesos",
    short: "Procesos",
    kind: "servicio",
    tags: ["finanzas"],
    summary: "Rutinas que sostienen presupuesto, entrega y control de cada proyecto.",
  },
  {
    id: "servemp",
    label: "Servicios empresariales",
    short: "Serv. empresariales",
    kind: "servicio",
    tags: ["finanzas"],
    summary:
      "Apoyo en presupuestos, análisis económico y organización administrativa.",
  },
  {
    id: "inteligencia",
    label: "Inteligencia estratégica",
    short: "Intel. estratégica",
    kind: "area",
    tags: ["inteligencia"],
    summary:
      "Informes competitivos y financieros, investigación y evaluación de riesgos. La elabora el equipo de analistas.",
  },
  {
    id: "infcomp",
    label: "Informe competitivo",
    short: "Inf. competitivo",
    kind: "servicio",
    tags: ["inteligencia"],
    summary: "Análisis de mercado y competidores elaborado por los analistas de SIF.",
  },
  {
    id: "inffin",
    label: "Informe financiero",
    short: "Inf. financiero",
    kind: "servicio",
    tags: ["finanzas", "inteligencia"],
    summary:
      "Análisis financiero de empresas, sectores u oportunidades. Informa a Administración y Finanzas.",
  },
  {
    id: "finint",
    label: "FININT",
    short: "FININT",
    kind: "servicio",
    tags: ["finanzas", "inteligencia"],
    summary:
      "Inteligencia financiera: información financiera pública para evaluar contrapartes y oportunidades.",
  },
  {
    id: "osint",
    label: "OSINT",
    short: "OSINT",
    kind: "servicio",
    tags: ["inteligencia"],
    summary: "Inteligencia de fuentes abiertas. Investigación ética con información pública verificable.",
  },
  {
    id: "geoint",
    label: "GEOINT",
    short: "GEOINT",
    kind: "servicio",
    tags: ["inteligencia"],
    summary:
      "Inteligencia geoespacial. Información geográfica y territorial aplicada a decisiones de negocio.",
  },
  {
    id: "cyberint",
    label: "CYBERINT",
    short: "CYBERINT",
    kind: "servicio",
    tags: ["inteligencia"],
    summary:
      "Inteligencia de ciberseguridad. Exposición digital y vulnerabilidades, con enfoque ético.",
  },
  {
    id: "due",
    label: "Due diligence",
    short: "Due diligence",
    kind: "servicio",
    tags: ["finanzas", "inteligencia"],
    summary: "Evaluación de empresas, socios o proveedores antes de una decisión relevante.",
  },
  {
    id: "consultoria",
    label: "Consultoría estratégica",
    short: "Consultoría",
    kind: "servicio",
    tags: ["inteligencia"],
    summary:
      "Acompañamiento para definir prioridades, evaluar alternativas y ordenar la ejecución.",
  },
  {
    id: "riesgos",
    label: "Evaluación de riesgos",
    short: "Riesgos",
    kind: "servicio",
    tags: ["inteligencia"],
    summary: "Lectura de riesgos que condiciona informes, due diligence y la decisión de avanzar.",
  },
  {
    id: "operaciones",
    label: "Operaciones",
    short: "Operaciones",
    kind: "area",
    tags: ["inteligencia"],
    summary: "Ejecución, procedimientos, calidad y plazos. La dirige el COO.",
  },
  {
    id: "tecnologia",
    label: "Tecnología",
    short: "Tecnología",
    kind: "area",
    tags: ["tecnologia"],
    summary:
      "Apps que venden, plataformas web, sistemas y tecnología de bajo nivel propia.",
  },
  {
    id: "appventas",
    label: "App para ventas",
    short: "App para ventas",
    kind: "servicio",
    tags: ["tecnologia"],
    summary:
      "Aplicaciones para vender: catálogo, captación, seguimiento y cierre en un mismo producto.",
  },
  {
    id: "web",
    label: "Desarrollo web",
    short: "Desarrollo web",
    kind: "servicio",
    tags: ["tecnologia"],
    summary:
      "Sitios corporativos y plataformas a medida, con arquitectura moderna y foco en rendimiento.",
  },
  {
    id: "apps",
    label: "Aplicaciones",
    short: "Aplicaciones",
    kind: "servicio",
    tags: ["tecnologia"],
    summary: "Aplicaciones móviles y multiplataforma del sector de desarrollo.",
  },
  {
    id: "kernel",
    label: "Kernel y sistemas",
    short: "Kernel",
    kind: "servicio",
    tags: ["tecnologia"],
    summary:
      "Programación de bajo nivel: kernel, controladores e integración con hardware en C y Rust.",
  },
  {
    id: "prototipo",
    label: "Prototipo de ingeniería",
    short: "Prototipo",
    kind: "servicio",
    tags: ["tecnologia"],
    summary:
      "Del concepto al prototipo funcional: modelado, impresión 3D, electrónica y microcontroladores.",
  },
  {
    id: "marketing",
    label: "Marketing y comunicación",
    short: "Marketing",
    kind: "area",
    tags: ["marketing"],
    summary:
      "Estrategia de marca, campañas, contenido, edición y captación comercial.",
  },
  {
    id: "academia",
    label: "Academia SIF",
    short: "Academia",
    kind: "area",
    tags: ["marketing"],
    summary:
      "Formación para equipos y personas, dictada por las áreas que hacen ese trabajo.",
  },
  {
    id: "mkt",
    label: "Marketing digital",
    short: "Mkt. digital",
    kind: "servicio",
    tags: ["marketing"],
    summary: "Estrategia digital: posicionamiento, contenido, anuncios y analítica.",
  },
  {
    id: "redes",
    label: "Redes sociales",
    short: "Redes",
    kind: "servicio",
    tags: ["marketing"],
    summary: "Planificación, producción y publicación en los canales de la marca.",
  },
  {
    id: "campanas",
    label: "Campañas",
    short: "Campañas",
    kind: "servicio",
    tags: ["marketing"],
    summary: "Diseño y gestión de campañas pagas orientadas a captación y conversión.",
  },
  {
    id: "video",
    label: "Edición de vídeo",
    short: "Vídeo",
    kind: "servicio",
    tags: ["marketing"],
    summary: "Piezas audiovisuales para redes, campañas y formación.",
  },
  {
    id: "comercial",
    label: "Dirección comercial",
    short: "Comercial",
    kind: "area",
    tags: ["marketing"],
    summary:
      "Captación y cierre. Hoy la cubre de forma provisional el COO, con el closer de ventas en el equipo.",
  },
];

export const EDGES: SifEdge[] = [
  { source: "ceo", target: "sif", label: "conduce" },
  { source: "sif", target: "finance", label: "enmarca" },
  { source: "sif", target: "bienvenida", label: "abre con" },
  { source: "ceo", target: "bienvenida", label: "dirige" },
  { source: "ceo", target: "coo", label: "supervisa" },
  { source: "ceo", target: "cmo", label: "supervisa" },
  { source: "ceo", target: "cto", label: "supervisa" },
  { source: "ceo", target: "cfo", label: "supervisa" },
  { source: "ceo", target: "admin", label: "supervisa" },
  { source: "coo", target: "operaciones", label: "dirige" },
  { source: "coo", target: "inteligencia", label: "dirige" },
  { source: "coo", target: "comercial", label: "cubre" },
  { source: "gabi", target: "coo", label: "reporta a" },
  { source: "gabi", target: "comercial", label: "integra" },
  { source: "cmo", target: "marketing", label: "dirige" },
  { source: "cmo", target: "academia", label: "dirige" },
  { source: "cto", target: "tecnologia", label: "dirige" },
  { source: "exequiel", target: "cto", label: "reporta a" },
  { source: "exequiel", target: "tecnologia", label: "integra" },
  { source: "cfo", target: "admin", label: "dirige" },
  { source: "finance", target: "admin", label: "ordena" },
  { source: "finance", target: "cfo", label: "corresponde" },
  { source: "admin", target: "presupuesto", label: "cubre" },
  { source: "admin", target: "flujo", label: "cubre" },
  { source: "admin", target: "facturacion", label: "cubre" },
  { source: "admin", target: "control", label: "cubre" },
  { source: "admin", target: "costos", label: "cubre" },
  { source: "admin", target: "margenes", label: "cubre" },
  { source: "admin", target: "procesos", label: "sostiene" },
  { source: "admin", target: "servemp", label: "ofrece" },
  { source: "servemp", target: "presupuesto", label: "ordena" },
  { source: "presupuesto", target: "costos", label: "limita" },
  { source: "costos", target: "margenes", label: "condicionan" },
  { source: "flujo", target: "facturacion", label: "acompaña" },
  { source: "control", target: "flujo", label: "revisa" },
  { source: "procesos", target: "operaciones", label: "sostienen" },
  { source: "inteligencia", target: "infcomp", label: "elabora" },
  { source: "inteligencia", target: "inffin", label: "elabora" },
  { source: "inteligencia", target: "finint", label: "elabora" },
  { source: "inteligencia", target: "osint", label: "elabora" },
  { source: "inteligencia", target: "geoint", label: "elabora" },
  { source: "inteligencia", target: "cyberint", label: "elabora" },
  { source: "inteligencia", target: "due", label: "elabora" },
  { source: "inteligencia", target: "consultoria", label: "elabora" },
  { source: "consultoria", target: "riesgos", label: "pondera" },
  { source: "finint", target: "inffin", label: "nutre" },
  { source: "osint", target: "infcomp", label: "nutre" },
  { source: "geoint", target: "consultoria", label: "aporta" },
  { source: "cyberint", target: "due", label: "aporta" },
  { source: "inffin", target: "admin", label: "informa" },
  { source: "finint", target: "due", label: "evalúa" },
  { source: "due", target: "admin", label: "precede" },
  { source: "riesgos", target: "due", label: "condiciona" },
  { source: "finance", target: "inffin", label: "sigue" },
  { source: "finance", target: "finint", label: "sigue" },
  { source: "tecnologia", target: "appventas", label: "construye" },
  { source: "tecnologia", target: "web", label: "construye" },
  { source: "tecnologia", target: "apps", label: "construye" },
  { source: "tecnologia", target: "kernel", label: "construye" },
  { source: "tecnologia", target: "prototipo", label: "construye" },
  { source: "marketing", target: "mkt", label: "impulsa" },
  { source: "marketing", target: "redes", label: "impulsa" },
  { source: "marketing", target: "campanas", label: "impulsa" },
  { source: "marketing", target: "video", label: "impulsa" },
  { source: "comercial", target: "appventas", label: "cierra" },
  { source: "campanas", target: "comercial", label: "apoya" },
  { source: "mkt", target: "comercial", label: "apoya" },
  { source: "academia", target: "tecnologia", label: "forma" },
  { source: "academia", target: "inteligencia", label: "forma" },
  { source: "redes", target: "mkt", label: "sostiene" },
  { source: "video", target: "campanas", label: "alimenta" },
];

export const NODE_BY_ID = new Map(NODES.map((node) => [node.id, node]));

export function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export function primaryGroup(node: SifNode): GroupId {
  const operational = node.tags.find((tag) => tag !== "persona");
  return operational ?? "persona";
}

export function nodeRadius(kind: NodeKind): number {
  switch (kind) {
    case "hub":
      return 28;
    case "firma":
      return 22;
    case "area":
      return 16;
    case "persona":
    case "rol":
      return 14;
    default:
      return 11;
  }
}

export function nodeMatches(node: SifNode, filter: FilterId, query: string): boolean {
  if (filter !== "todos" && !node.tags.includes(filter)) return false;
  const q = fold(query.trim());
  if (!q) return true;
  if (fold(node.label).includes(q) || fold(node.short).includes(q)) return true;
  if (node.role && fold(node.role).includes(q)) return true;
  if (fold(node.summary).includes(q)) return true;
  if (fold(KIND_LABEL[node.kind]).includes(q)) return true;
  for (const edge of EDGES) {
    if (edge.source !== node.id && edge.target !== node.id) continue;
    if (fold(edge.label).includes(q)) return true;
  }
  return false;
}
