/**
 * ═══════════════════════════════════════════════════════
 *  CONFIGURACIÓN DEL CRONOGRAMA
 *  Modificá este archivo para personalizar colores,
 *  estados, feriados y estilos generales.
 * ═══════════════════════════════════════════════════════
 */

const CONFIG = {

  // ─── Título del cronograma ───
  title: "Cronograma de Desarrollo",

  // ─── Ancho de cada columna de día (en px) ───
  dayWidth: 14,
  
  // ─── Mostrar la línea de "Hoy" en el PDF ───
  showTodayInPDF: false,

  // ─── Feriados ───
  // Agregá o eliminá fechas. La columna se pinta con el color de feriado.
  holidays: [
    { date: "2025-12-08", label: "Virgen de Caacupe" },
    { date: "2025-12-25", label: "Navidad" },
    { date: "2025-12-26", label: "Decreto" },
    { date: "2026-01-01", label: "Año Nuevo" },
    { date: "2026-03-02", label: "Día de los Heroes" },
    { date: "2026-04-02", label: "Jueves Santo" },
    { date: "2026-04-03", label: "Viernes Santo" },
    { date: "2026-05-01", label: "Día del Trabajador" },
    { date: "2026-05-14", label: "Día de la Patria" },
    { date: "2026-05-15", label: "Día de la Madre" },
    { date: "2026-06-12", label: "Paz del chaco" },
    { date: "2026-06-20", label: "Día de la Cosntitución" },
    { date: "2026-08-15", label: "Fundacion de Asunción" },
    { date: "2026-09-29", label: "Batalalla de Boqueron" },
    { date: "2026-12-08", label: "Virgen de Caacupe" },
    { date: "2026-12-25", label: "Navidad" },
    { date: "2027-01-01", label: "Año Nuevo" }
    ,
    // Agregá más feriados así:
    // { date: "2026-05-15", label: "Día de la Independencia" },
  ],

  // ─── Color de la columna de feriado ───
  holidayColor: "rgba(239, 68, 68, 0.56)",
  holidayBorder: "rgba(239, 68, 68, 0.5)",

  // ─── Estados (configurables) ───
  // Cada estado tiene: value (nombre), color (texto/barra), bg (fondo del badge)
  statuses: [
    { value: "Pendiente",   color: "#94a3b8", bg: "rgba(148,163,184,0.15)" },
    { value: "En progreso", color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
    { value: "Finalizado",  color: "#22c55e", bg: "rgba(34,197,94,0.15)"  },
    { value: "Demostración",  color: "#630e98", bg: "rgba(151, 34, 197, 0.15)"  },
    // Agregá más estados así:
    // { value: "Bloqueado", color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
  ],

  // ─── Colores del tema ───
  theme: {
    bgPrimary:    "#ffffff",
    bgSecondary:  "#f1f5f9",
    textPrimary:  "#1e293b",
    textSecondary:"#475569",
    textMuted:    "#94a3b8",
    accent:       "#0ea5e9",
    accentLight:  "#0284c7",
    todayLine:    "#ef4444",
    border:       "rgba(0,0,0,0.08)",
    borderLight:  "rgba(0,0,0,0.04)",
    sprintRowBg:  "rgba(14,165,233,0.06)",
    sprintBarBg:  "rgba(14,165,233,0.15)",
    sprintBarBorder: "rgba(14,165,233,0.35)",
  },

  // ─── Meses en español ───
  months: ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
  dayLabels: ["L","M","X","J","V"],

  // ─── Datos iniciales de ejemplo ───
  initialData: [
    {
      id: 1,
      sprint: "Sprint 1 - Fase 1: Configuración Inicial",
      activities: [
        { id:"a1", description:"Desarrollo del módulo base", responsible:"Carlos", start:"2025-11-03", end:"2025-11-28", status:"Finalizado" },
        { id:"a2", description:"QA y testing", responsible:"Ana", start:"2025-12-01", end:"2025-12-12", status:"Finalizado" },
        { id:"a3", description:"Ajustes post-QA", responsible:"Carlos", start:"2025-12-15", end:"2025-12-26", status:"Finalizado" },
      ]
    },
    {
      id: 2,
      sprint: "Sprint 2 - Fase 2: Registro y Aplicaciones",
      activities: [
        { id:"a4", description:"Desarrollo de formularios", responsible:"Luis", start:"2025-12-01", end:"2026-01-09", status:"Finalizado" },
        { id:"a5", description:"QA integración", responsible:"Ana", start:"2026-01-12", end:"2026-01-23", status:"En progreso" },
        { id:"a6", description:"Correcciones finales", responsible:"Luis", start:"2026-01-26", end:"2026-02-06", status:"Pendiente" },
      ]
    },
    {
      id: 3,
      sprint: "Sprint 3 - Fase 3: Circuito de Liberación",
      activities: [
        { id:"a7", description:"Backend liberación", responsible:"Carlos", start:"2026-01-12", end:"2026-02-20", status:"Pendiente" },
        { id:"a8", description:"Testing E2E", responsible:"Ana", start:"2026-02-23", end:"2026-03-06", status:"Pendiente" },
        { id:"a9", description:"Ajustes y deploy", responsible:"Luis", start:"2026-03-09", end:"2026-03-20", status:"Pendiente" },
      ]
    },
  ],
};
