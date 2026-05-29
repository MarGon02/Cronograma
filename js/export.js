/**
 * ═══════════════════════════════════════════════════════
 *  EXPORT - Exportar cronograma a Excel, CSV, PDF, JSON
 * ═══════════════════════════════════════════════════════
 */

const ExportManager = (() => {

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return `${d}/${m}/${y}`;
  }

  function toExcel(tasks) {
    if (typeof XLSX === "undefined") {
      alert("Error: la librería SheetJS no se cargó. Verificá tu conexión a internet.");
      return;
    }
    const rows = [["Sprint", "Descripción", "Responsable", "Fecha Inicio", "Fecha Fin", "Duración (días)", "Estado"]];
    tasks.forEach(t => {
      if (t.activities.length === 0) rows.push([t.sprint, "", "", "", "", "", ""]);
      t.activities.forEach(a => {
        const days = Math.round((new Date(a.end) - new Date(a.start)) / 86400000) + 1;
        rows.push([t.sprint, a.description, a.responsible || "", formatDate(a.start), formatDate(a.end), days, a.status]);
      });
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 42 }, { wch: 30 }, { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, ws, "Cronograma");
    const now = new Date();
    XLSX.writeFile(wb, `cronograma_${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}.xlsx`);
  }

  function toCSV(tasks) {
    let csv = "Sprint,Descripción,Responsable,Fecha Inicio,Fecha Fin,Duración (días),Estado\n";
    tasks.forEach(t => {
      t.activities.forEach(a => {
        const days = Math.round((new Date(a.end) - new Date(a.start)) / 86400000) + 1;
        csv += `"${t.sprint}","${a.description}","${a.responsible || ""}","${formatDate(a.start)}","${formatDate(a.end)}",${days},"${a.status}"\n`;
      });
    });
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const now = new Date();
    a.download = `cronograma_${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function toPDF() {
    if (typeof html2canvas === "undefined" || typeof jspdf === "undefined") {
      alert("Error: las librerías de PDF no se cargaron. Verificá tu conexión a internet.");
      return;
    }

    const btns = document.querySelectorAll(".btn-icon");
    btns.forEach(b => b.style.visibility = "hidden");

    const rightPanel = document.getElementById("right-panel");
    const originalOverflow = rightPanel.style.overflowX;
    const originalWidth = rightPanel.style.width;
    const inner = document.getElementById("timeline-inner");
    const fullWidth = inner.scrollWidth;
    rightPanel.style.overflowX = "visible";
    rightPanel.style.width = fullWidth + "px";

    const ganttWrap = document.querySelector(".gantt-wrap");
    const header = document.querySelector(".header");
    const legend = document.querySelector(".legend");

    try {
      const wrapper = document.createElement("div");
      wrapper.style.cssText = `position:absolute;left:-9999px;top:0;background:${CONFIG.theme.bgPrimary};padding:20px;`;

      const headerClone = header.cloneNode(true);
      const actionsDiv = headerClone.querySelector(".header-actions");
      if (actionsDiv) actionsDiv.style.display = "none";
      wrapper.appendChild(headerClone);
      wrapper.appendChild(legend.cloneNode(true));

      const ganttClone = ganttWrap.cloneNode(true);
      const cloneRight = ganttClone.querySelector(".right-panel");
      if (cloneRight) {
        cloneRight.style.overflowX = "visible";
        cloneRight.style.width = fullWidth + "px";
      }
      ganttClone.querySelectorAll(".btn-icon").forEach(b => b.style.display = "none");
      if (!CONFIG.showTodayInPDF) {
        ganttClone.querySelectorAll(".today-line").forEach(el => el.style.display = "none");
      }
      wrapper.appendChild(ganttClone);
      document.body.appendChild(wrapper);

      const canvas = await html2canvas(wrapper, {
        backgroundColor: CONFIG.theme.bgPrimary,
        scale: 2, useCORS: true, logging: false,
      });
      document.body.removeChild(wrapper);

      const imgData = canvas.toDataURL("image/png");
      const { jsPDF } = jspdf;
      const orientation = canvas.width > canvas.height ? "landscape" : "portrait";
      const pdf = new jsPDF({ orientation, unit: "mm", format: "a4" });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const usableW = pageW - margin * 2;
      const ratio = usableW / canvas.width;
      const scaledH = canvas.height * ratio;

      if (scaledH <= pageH - margin * 2) {
        pdf.addImage(imgData, "PNG", margin, margin, usableW, scaledH);
      } else {
        const sliceH = (pageH - margin * 2) / ratio;
        let srcY = 0, page = 0;
        while (srcY < canvas.height) {
          if (page > 0) pdf.addPage();
          const h = Math.min(sliceH, canvas.height - srcY);
          const sc = document.createElement("canvas");
          sc.width = canvas.width; sc.height = h;
          sc.getContext("2d").drawImage(canvas, 0, srcY, canvas.width, h, 0, 0, canvas.width, h);
          pdf.addImage(sc.toDataURL("image/png"), "PNG", margin, margin, usableW, h * ratio);
          srcY += h; page++;
        }
      }

      const now = new Date();
      pdf.save(`cronograma_${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}.pdf`);

    } catch (err) {
      console.error("Error al exportar PDF:", err);
      alert("Ocurrió un error al generar el PDF.");
    }

    rightPanel.style.overflowX = originalOverflow;
    rightPanel.style.width = originalWidth;
    btns.forEach(b => b.style.visibility = "");
  }

  function toJSON(tasks, title) {
    const data = { title, tasks, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const now = new Date();
    a.download = `cronograma_${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function fromJSON(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data.tasks || !Array.isArray(data.tasks)) {
          alert("El archivo no tiene un formato válido de cronograma.");
          return;
        }
        callback(data);
      } catch (err) { alert("Error al leer el archivo JSON."); }
    };
    reader.readAsText(file);
  }

  return { toExcel, toCSV, toPDF, toJSON, fromJSON };
})();
