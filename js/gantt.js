/**
 * ═══════════════════════════════════════════════════════
 *  GANTT - Motor de renderizado del cronograma
 *  Columnas por día (L-V), barras por estado,
 *  feriados configurables.
 * ═══════════════════════════════════════════════════════
 */

const Gantt = (() => {

  function toDateStr(d) {
    return d.getUTCFullYear() + "-" +
      String(d.getUTCMonth() + 1).padStart(2, "0") + "-" +
      String(d.getUTCDate()).padStart(2, "0");
  }

  function generateBusinessDays(start, end) {
    const days = [];
    const cur = new Date(start);
    const endD = new Date(end);
    while (cur <= endD) {
      const dow = cur.getUTCDay();
      if (dow >= 1 && dow <= 5) days.push(new Date(cur));
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return days;
  }

  function getMonday(d) {
    const date = new Date(d);
    const day = date.getUTCDay();
    const diff = day === 0 ? -6 : 1 - day;
    date.setUTCDate(date.getUTCDate() + diff);
    return date;
  }

  function groupByWeek(days) {
    const weeks = [];
    let curKey = null;
    days.forEach((d, i) => {
      const mon = getMonday(d);
      const key = toDateStr(mon);
      if (key !== curKey) {
        weeks.push({ monday: mon, startIdx: i, count: 1 });
        curKey = key;
      } else {
        weeks[weeks.length - 1].count++;
      }
    });
    return weeks;
  }

  function groupByMonth(weeks) {
    const months = [];
    let curKey = null;
    weeks.forEach((w, i) => {
      const key = w.monday.getUTCFullYear() + "-" + w.monday.getUTCMonth();
      if (key !== curKey) {
        months.push({ month: w.monday.getUTCMonth(), year: w.monday.getUTCFullYear(), startWeekIdx: i, weekSpan: 1 });
        curKey = key;
      } else {
        months[months.length - 1].weekSpan++;
      }
    });
    return months;
  }

  function isHoliday(dateStr) {
    return CONFIG.holidays.some(h => h.date === dateStr);
  }

  function getStatusStyle(status) {
    const s = CONFIG.statuses.find(st => st.value === status);
    return s || { color: "#94a3b8", bg: "rgba(148,163,184,0.1)" };
  }

  function esc(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function formatWeek(mon) {
    return String(mon.getUTCDate()).padStart(2, "0") + "/" +
           String(mon.getUTCMonth() + 1).padStart(2, "0");
  }

  function render(tasks) {
    const DAY_W = CONFIG.dayWidth;

    // Date range
    let minD = "2099-12-31", maxD = "2000-01-01";
    tasks.forEach(t => t.activities.forEach(a => {
      if (a.start < minD) minD = a.start;
      if (a.end > maxD) maxD = a.end;
    }));
    if (minD > maxD) { minD = "2025-11-01"; maxD = "2026-05-31"; }

    const padS = new Date(minD);
    padS.setUTCDate(padS.getUTCDate() - 7);
    const padE = new Date(maxD);
    padE.setUTCDate(padE.getUTCDate() + 14);

    const allDays = generateBusinessDays(padS, padE);
    const weeks = groupByWeek(allDays);
    const monthGroups = groupByMonth(weeks);
    const totalW = allDays.length * DAY_W;

    // Build a date-to-index map
    const dayIndexMap = {};
    allDays.forEach((d, i) => { dayIndexMap[toDateStr(d)] = i; });

    // Stats
    const totalAct = tasks.reduce((s, t) => s + t.activities.length, 0);
    document.getElementById("stats").textContent =
      tasks.length + " sprints · " + totalAct + " actividades";

    // ─── Month headers ───
    let mhtml = "";
    monthGroups.forEach(m => {
      const w = weeks.slice(m.startWeekIdx, m.startWeekIdx + m.weekSpan);
      const totalDays = w.reduce((s, wk) => s + wk.count, 0);
      mhtml += `<div class="month-cell sg" style="width:${totalDays * DAY_W}px">
        ${CONFIG.months[m.month]} ${m.year}
      </div>`;
    });
    document.getElementById("month-hdr").innerHTML = mhtml;

    // ─── Week headers ───
    let whtml = "";
    weeks.forEach(w => {
      const wW = w.count * DAY_W;
      whtml += `<div class="week-cell" style="width:${wW}px">${formatWeek(w.monday)}</div>`;
    });
    document.getElementById("week-hdr").innerHTML = whtml;

    // ─── Day sub-headers ───
    let dhtml = "";
    allDays.forEach(d => {
      const ds = toDateStr(d);
      const hol = isHoliday(ds);
      const dow = d.getUTCDay() - 1; // 0=Mon...4=Fri
      const bg = hol ? CONFIG.holidayColor : "transparent";
      dhtml += `<div class="day-cell" style="width:${DAY_W}px;background:${bg}" title="${hol ? CONFIG.holidays.find(h=>h.date===ds).label : ''}">${CONFIG.dayLabels[dow]}</div>`;
    });
    document.getElementById("day-hdr").innerHTML = dhtml;

    document.getElementById("timeline-inner").style.minWidth = totalW + "px";

    // ─── Left panel rows ───
    let lhtml = "";
    tasks.forEach(t => {
      lhtml += `<div class="sprint-row">
        <span class="sprint-name sg" title="${esc(t.sprint)}">${esc(t.sprint)}</span>
        <button class="btn-icon" onclick="App.editSprint(${t.id})" title="Editar sprint">✎</button>
        <button class="btn-icon" onclick="App.openActModal(${t.id})" title="Agregar actividad">+</button>
        <button class="btn-icon sm" onclick="App.removeSprint(${t.id})" title="Eliminar sprint">✕</button>
      </div>`;
      t.activities.forEach(a => {
        const st = getStatusStyle(a.status);
        lhtml += `<div class="act-row">
          <div class="act-dot" style="background:${st.color}"></div>
          <span class="act-desc" title="${esc(a.description)}">${esc(a.description)}</span>
          <span class="act-resp" title="${esc(a.responsible)}">${esc(a.responsible)}</span>
          <button class="btn-icon sm" onclick="App.editActivity(${t.id},'${a.id}')" title="Editar">✎</button>
          <button class="btn-icon sm" onclick="App.removeAct(${t.id},'${a.id}')">✕</button>
        </div>`;
      });
    });
    document.getElementById("left-rows").innerHTML = lhtml;

    // ─── Right panel (timeline bars) ───
    let rhtml = "";

    // Holiday columns (full height)
    allDays.forEach((d, i) => {
      const ds = toDateStr(d);
      if (isHoliday(ds)) {
        rhtml += `<div class="holiday-col" style="left:${i * DAY_W}px;width:${DAY_W}px"></div>`;
      }
    });

    // Week separator lines
    weeks.forEach(w => {
      const x = w.startIdx * DAY_W;
      rhtml += `<div class="grid-line week-line" style="left:${x}px"></div>`;
    });

    // Day grid lines (lighter)
    allDays.forEach((_, i) => {
      rhtml += `<div class="grid-line day-line" style="left:${i * DAY_W}px"></div>`;
    });

    // Today line
    const today = new Date();
    const todayStr = today.getUTCFullYear() + "-" +
      String(today.getUTCMonth() + 1).padStart(2, "0") + "-" +
      String(today.getUTCDate()).padStart(2, "0");
    const todayIdx = dayIndexMap[todayStr];
    if (todayIdx !== undefined) {
      rhtml += `<div class="today-line" style="left:${todayIdx * DAY_W + DAY_W / 2}px"><div class="today-dot"></div></div>`;
    }

    // Sprint and activity bars
    tasks.forEach(t => {
      // Sprint summary row
      rhtml += `<div class="gantt-sprint-row">`;
      if (t.activities.length > 0) {
        const starts = t.activities.map(a => a.start).sort();
        const ends = t.activities.map(a => a.end).sort().reverse();
        const si = findDayIndex(starts[0], allDays, dayIndexMap);
        const ei = findDayIndex(ends[0], allDays, dayIndexMap, true);
        if (si !== -1 && ei !== -1) {
          const left = si * DAY_W;
          const width = (ei - si + 1) * DAY_W;
          rhtml += `<div class="sprint-bar-bg" style="left:${left}px;width:${width}px"></div>`;
        }
      }
      rhtml += `</div>`;

      // Activity bars
      t.activities.forEach(a => {
        const st = getStatusStyle(a.status);
        const si = findDayIndex(a.start, allDays, dayIndexMap);
        const ei = findDayIndex(a.end, allDays, dayIndexMap, true);
        rhtml += `<div class="gantt-bar-row">`;
        if (si !== -1 && ei !== -1) {
          const left = si * DAY_W;
          const width = Math.max((ei - si + 1) * DAY_W, DAY_W);
          const opacity = a.status === "Finalizado" ? 0.55 : 1;
          rhtml += `<div class="bar-block" style="left:${left}px;width:${width}px;
            background:${st.color};opacity:${opacity}" title="${esc(a.description)} — ${esc(a.responsible)}">
          </div>`;
        }
        rhtml += `</div>`;
      });
    });

    document.getElementById("right-rows").innerHTML = rhtml;

    // Sincronizar alturas entre panel izquierdo y derecho
    syncRowHeights();
  }

  function syncRowHeights() {
    const leftRows = document.getElementById("left-rows").children;
    const rightRows = document.getElementById("right-rows").querySelectorAll(".gantt-sprint-row, .gantt-bar-row");
    for (let i = 0; i < leftRows.length && i < rightRows.length; i++) {
      const lh = leftRows[i].getBoundingClientRect().height;
      const rh = rightRows[i].getBoundingClientRect().height;
      const maxH = Math.max(lh, rh);
      leftRows[i].style.minHeight = maxH + "px";
      rightRows[i].style.minHeight = maxH + "px";
    }
  }

  /**
   * Find the day index for a date. If exact date not found (weekend),
   * find the nearest business day.
   * If isEnd=true, search backwards; otherwise forwards.
   */
  function findDayIndex(dateStr, allDays, dayIndexMap, isEnd) {
    if (dayIndexMap[dateStr] !== undefined) return dayIndexMap[dateStr];
    // Search nearby
    const d = new Date(dateStr);
    for (let i = 0; i < 7; i++) {
      const offset = isEnd ? -i : i;
      const nd = new Date(d);
      nd.setUTCDate(nd.getUTCDate() + offset);
      const ns = nd.getUTCFullYear() + "-" +
        String(nd.getUTCMonth() + 1).padStart(2, "0") + "-" +
        String(nd.getUTCDate()).padStart(2, "0");
      if (dayIndexMap[ns] !== undefined) return dayIndexMap[ns];
    }
    return -1;
  }

  return { render };
})();
