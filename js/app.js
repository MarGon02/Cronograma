/**
 * ═══════════════════════════════════════════════════════
 *  APP - Lógica principal de la aplicación
 * ═══════════════════════════════════════════════════════
 */

const App = (() => {
  let tasks = [];
  let projectTitle = "Cronograma de Desarrollo";
  let currentSprintId = null;
  let editingActId = null; // null = adding, string = editing
  let idCounter = 1000;

  function init() {
    applyTheme();
    buildLegend();
    buildStatusOptions("act-status");
    buildStatusOptions("edit-act-status");
    loadData();
    Gantt.render(tasks); buildLegend();

    document.getElementById("sprint-name")
      .addEventListener("keydown", e => { if (e.key === "Enter") addSprint(); });
    document.getElementById("edit-sprint-name")
      .addEventListener("keydown", e => { if (e.key === "Enter") saveSprint(); });
  }

  function applyTheme() {
    const t = CONFIG.theme;
    const root = document.documentElement.style;
    root.setProperty("--bg-primary", t.bgPrimary);
    root.setProperty("--bg-secondary", t.bgSecondary);
    root.setProperty("--text-primary", t.textPrimary);
    root.setProperty("--text-secondary", t.textSecondary);
    root.setProperty("--text-muted", t.textMuted);
    root.setProperty("--accent", t.accent);
    root.setProperty("--accent-light", t.accentLight);
    root.setProperty("--today-line", t.todayLine);
    root.setProperty("--border", t.border);
    root.setProperty("--border-light", t.borderLight);
    root.setProperty("--sprint-row-bg", t.sprintRowBg);
    root.setProperty("--sprint-bar-bg", t.sprintBarBg);
    root.setProperty("--sprint-bar-border", t.sprintBarBorder);
    document.getElementById("app-title").textContent = projectTitle;
  }

  function buildLegend() {
    const container = document.getElementById("legend-items");
    // Recopilar estados en uso
    const usedStatuses = new Set();
    tasks.forEach(t => t.activities.forEach(a => usedStatuses.add(a.status)));

    let html = "";
    CONFIG.statuses.forEach(s => {
      if (usedStatuses.has(s.value)) {
        html += `<div class="legend-item">
          <div class="legend-dot" style="background:${s.color}"></div>${s.value}
        </div>`;
      }
    });

    // Mostrar feriado solo si hay al menos uno en el rango de fechas
    let minD = "2099-12-31", maxD = "2000-01-01";
    tasks.forEach(t => t.activities.forEach(a => {
      if (a.start < minD) minD = a.start;
      if (a.end > maxD) maxD = a.end;
    }));
    const hasHoliday = CONFIG.holidays.some(h => h.date >= minD && h.date <= maxD);
    if (hasHoliday) {
      html += `<div class="legend-item"><div class="legend-dot" style="background:${CONFIG.holidayColor};border:1px solid ${CONFIG.holidayBorder}"></div>Feriado</div>`;
    }

    html += `<div class="legend-item"><div class="legend-line"></div>Hoy</div>`;
    container.innerHTML = html;
  }

  function buildStatusOptions(selectId) {
    const sel = document.getElementById(selectId);
    sel.innerHTML = "";
    CONFIG.statuses.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.value;
      opt.textContent = s.value;
      sel.appendChild(opt);
    });
  }

  // ─── Persistencia ───
  function saveData() {
    try {
      localStorage.setItem("cronograma_data", JSON.stringify({ title: projectTitle, tasks }));
    } catch(e) {}
  }

  function loadData() {
    try {
      const d = localStorage.getItem("cronograma_data");
      if (d) {
        const parsed = JSON.parse(d);
        if (Array.isArray(parsed)) {
          tasks = parsed;
        } else {
          tasks = parsed.tasks || [];
          projectTitle = parsed.title || projectTitle;
        }
        let maxId = 2000;
        tasks.forEach(t => {
          if (t.id > maxId) maxId = t.id;
          t.activities.forEach(a => {
            const n = parseInt(String(a.id).replace("a", ""));
            if (!isNaN(n) && n > maxId) maxId = n;
          });
        });
        idCounter = maxId + 1;
      } else {
        tasks = JSON.parse(JSON.stringify(CONFIG.initialData));
      }
    } catch(e) {
      tasks = JSON.parse(JSON.stringify(CONFIG.initialData));
    }
    document.getElementById("app-title").textContent = projectTitle;
  }

  // ─── Título ───
  function updateTitle(text) {
    projectTitle = text.trim() || "Cronograma";
    document.getElementById("app-title").textContent = projectTitle;
    saveData();
  }

  // ─── Sprint CRUD ───
  function openSprintModal() {
    document.getElementById("sprint-modal").classList.remove("hidden");
    const inp = document.getElementById("sprint-name");
    inp.value = "";
    inp.focus();
  }
  function closeSprintModal() {
    document.getElementById("sprint-modal").classList.add("hidden");
  }
  function addSprint() {
    const name = document.getElementById("sprint-name").value.trim();
    if (!name) return;
    tasks.push({ id: ++idCounter, sprint: name, activities: [] });
    closeSprintModal();
    Gantt.render(tasks); buildLegend();
    saveData();
  }
  function removeSprint(id) {
    if (!confirm("¿Eliminar este sprint y todas sus actividades?")) return;
    tasks = tasks.filter(t => t.id !== id);
    Gantt.render(tasks); buildLegend();
    saveData();
  }

  // ─── Editar Sprint ───
  function editSprint(id) {
    currentSprintId = id;
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    document.getElementById("edit-sprint-name").value = task.sprint;
    document.getElementById("edit-sprint-modal").classList.remove("hidden");
    document.getElementById("edit-sprint-name").focus();
  }
  function closeEditSprintModal() {
    document.getElementById("edit-sprint-modal").classList.add("hidden");
  }
  function saveSprint() {
    const name = document.getElementById("edit-sprint-name").value.trim();
    if (!name) return;
    const task = tasks.find(t => t.id === currentSprintId);
    if (task) task.sprint = name;
    closeEditSprintModal();
    Gantt.render(tasks); buildLegend();
    saveData();
  }

  // ─── Activity CRUD ───
  function openActModal(sprintId) {
    currentSprintId = sprintId;
    editingActId = null;
    document.getElementById("act-modal-title").textContent = "Nueva Actividad";
    document.getElementById("act-modal-btn").textContent = "Agregar";
    document.getElementById("act-desc").value = "";
    document.getElementById("act-resp").value = "";
    document.getElementById("act-start").value = "";
    document.getElementById("act-end").value = "";
    document.getElementById("act-status").value = CONFIG.statuses[0].value;
    document.getElementById("act-modal").classList.remove("hidden");
    document.getElementById("act-desc").focus();
  }
  function closeActModal() {
    document.getElementById("act-modal").classList.add("hidden");
  }
  function saveActivity() {
    const desc = document.getElementById("act-desc").value.trim();
    const resp = document.getElementById("act-resp").value.trim();
    const start = document.getElementById("act-start").value;
    const end = document.getElementById("act-end").value;
    const status = document.getElementById("act-status").value;
    if (!desc) { alert("Completá la descripción."); return; }
    if (!start || !end) { alert("Completá las fechas."); return; }
    if (end < start) { alert("La fecha fin no puede ser anterior a la de inicio."); return; }

    const task = tasks.find(t => t.id === currentSprintId);
    if (!task) return;

    if (editingActId) {
      // Editing
      const act = task.activities.find(a => a.id === editingActId);
      if (act) {
        act.description = desc;
        act.responsible = resp;
        act.start = start;
        act.end = end;
        act.status = status;
      }
    } else {
      // Adding
      task.activities.push({
        id: "a" + (++idCounter),
        description: desc,
        responsible: resp,
        start, end, status
      });
    }
    closeActModal();
    Gantt.render(tasks); buildLegend();
    saveData();
  }

  function editActivity(sprintId, actId) {
    const task = tasks.find(t => t.id === sprintId);
    if (!task) return;
    const act = task.activities.find(a => a.id === actId);
    if (!act) return;
    currentSprintId = sprintId;
    editingActId = actId;
    document.getElementById("act-modal-title").textContent = "Editar Actividad";
    document.getElementById("act-modal-btn").textContent = "Guardar";
    document.getElementById("act-desc").value = act.description;
    document.getElementById("act-resp").value = act.responsible || "";
    document.getElementById("act-start").value = act.start;
    document.getElementById("act-end").value = act.end;
    document.getElementById("act-status").value = act.status;
    document.getElementById("act-modal").classList.remove("hidden");
  }

  function removeAct(sprintId, actId) {
    const t = tasks.find(t => t.id === sprintId);
    if (t) t.activities = t.activities.filter(a => a.id !== actId);
    Gantt.render(tasks); buildLegend();
    saveData();
  }

  // ─── Export ───
  function exportExcel() { ExportManager.toExcel(tasks); }
  function exportCSV() { ExportManager.toCSV(tasks); }
  function exportPDF() { ExportManager.toPDF(); }
  function saveJSON() { ExportManager.toJSON(tasks, projectTitle); }
  function loadJSON(input) {
    if (!input.files[0]) return;
    ExportManager.fromJSON(input.files[0], (data) => {
      tasks = data.tasks;
      projectTitle = data.title || "Cronograma";
      document.getElementById("app-title").textContent = projectTitle;
      Gantt.render(tasks); buildLegend();
      saveData();
    });
    input.value = "";
  }

  return {
    init, updateTitle,
    openSprintModal, closeSprintModal, addSprint, removeSprint,
    editSprint, closeEditSprintModal, saveSprint,
    openActModal, closeActModal, saveActivity, editActivity, removeAct,
    exportExcel, exportCSV, exportPDF, saveJSON, loadJSON,
  };
})();

document.addEventListener("DOMContentLoaded", App.init);
