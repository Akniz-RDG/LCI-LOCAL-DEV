window.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("descargarInforme");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Función auxiliar para verificar si se requiere nueva página
    let y = 55;
    const pageHeight = doc.internal.pageSize.height;

    function checkPageBreak(spaceNeeded) {
      if (y + spaceNeeded >= pageHeight - 15) {
        doc.addPage();
        y = 20; // reset y
      }
    }

    // =========================
    // 🧠 ENCABEZADO DEL INFORME
    // =========================

    doc.setFontSize(18);
    doc.text("Informe Psicométrico LCI", 105, 20, null, null, "center");

    // =========================
    // 📌 DATOS GENERALES
    // =========================

    const usuario = localStorage.getItem("usuarioActual") || "Usuario sin nombre";
    const fecha = new Date().toLocaleString();

    doc.setFontSize(12);
    doc.text(`Jugador: ${usuario}`, 15, 35);
    doc.text(`Fecha: ${fecha}`, 15, 42);

    // =========================
    // 🏋️ EVALUACIÓN DEPORTIVA
    // =========================

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 200);
    doc.text("Evaluación Deportiva", 15, y);
    doc.setTextColor(0, 0, 0);
    y += 10;

    // 📘 CPRD
    const cprd = JSON.parse(localStorage.getItem("historialCPRD")) || [];
    if (cprd.length > 0) {
      checkPageBreak(30);
      const ultimo = cprd[cprd.length - 1];

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("CPRD - Recursos Psicodeportivos", 15, y);
      doc.setFont("helvetica", "normal");
      y += 8;

      for (const [clave, valor] of Object.entries(ultimo.puntajes)) {
        doc.text(`- ${clave}: ${valor}/10`, 20, y);
        y += 6;
      }
      y += 4;
    }

    // 😰 CSAI
    const csai = JSON.parse(localStorage.getItem("historialAnsiedad")) || [];
    if (csai.length > 0) {
      checkPageBreak(35);
      const ultimo = csai[csai.length - 1];

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("CSAI-2 - Ansiedad Precompetitiva", 15, y);
      doc.setFont("helvetica", "normal");
      y += 8;

      for (const [clave, valor] of Object.entries(ultimo.puntajes)) {
        doc.text(`- ${clave}: ${valor}`, 20, y);
        y += 6;
      }

      if (ultimo.rendimiento) {
        const { kills, deaths, assists } = ultimo.rendimiento;
        doc.text(`- Rendimiento: ${kills}K / ${deaths}D / ${assists}A`, 20, y);
        y += 6;
      }
      y += 4;
    }

    // 🎯 Motivación
    const motivacion = JSON.parse(localStorage.getItem("motivacion-resultados")) || {};
    if (Object.keys(motivacion).length > 0) {
      checkPageBreak(35);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Motivación Deportiva", 15, y);
      doc.setFont("helvetica", "normal");
      y += 8;

      for (const [clave, valor] of Object.entries(motivacion)) {
        doc.text(`- ${clave}: ${valor}/10`, 20, y);
        y += 6;
      }
      y += 4;
    }

    // =========================
    // 💚 SALUD MENTAL
    // =========================

    checkPageBreak(20);
    doc.setFontSize(14);
    doc.setTextColor(0, 150, 0);
    doc.text("Salud Mental", 15, y);
    doc.setTextColor(0, 0, 0);
    y += 10;

    // PHQ-9
    const phq9 = JSON.parse(localStorage.getItem("historialPHQ9")) || [];
    if (phq9.length > 0) {
      checkPageBreak(20);
      const ultimo = phq9[phq9.length - 1];
      let nivel = "";
      if (ultimo.puntajeTotal >= 20) nivel = "Severa";
      else if (ultimo.puntajeTotal >= 15) nivel = "Moderadamente Severa";
      else if (ultimo.puntajeTotal >= 10) nivel = "Moderada";
      else if (ultimo.puntajeTotal >= 5) nivel = "Leve";
      else nivel = "Mínima";

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`PHQ-9 (Depresión)`, 15, y);
      doc.setFont("helvetica", "normal");
      y += 6;
      doc.text(`- Puntaje: ${ultimo.puntajeTotal}/27 (${nivel})`, 20, y);
      y += 10;
    }

    // GAD-7
    const gad7 = JSON.parse(localStorage.getItem("historialGAD7")) || [];
    if (gad7.length > 0) {
      checkPageBreak(20);
      const ultimo = gad7[gad7.length - 1];
      let nivel = "";
      if (ultimo.puntajeTotal >= 15) nivel = "Severa";
      else if (ultimo.puntajeTotal >= 10) nivel = "Moderada";
      else if (ultimo.puntajeTotal >= 5) nivel = "Leve";
      else nivel = "Mínima";

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`GAD-7 (Ansiedad Generalizada)`, 15, y);
      doc.setFont("helvetica", "normal");
      y += 6;
      doc.text(`- Puntaje: ${ultimo.puntajeTotal}/21 (${nivel})`, 20, y);
      y += 10;
    }

    // WHO-5
    const who5 = JSON.parse(localStorage.getItem("historialWHO5")) || [];
    if (who5.length > 0) {
      checkPageBreak(20);
      const ultimo = who5[who5.length - 1];
      let nivel = ultimo.porcentaje >= 50 ? "Adecuado Bienestar" : "Bajo Bienestar";

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`WHO-5 (Bienestar Emocional)`, 15, y);
      doc.setFont("helvetica", "normal");
      y += 6;
      doc.text(`- Índice de Bienestar: ${ultimo.porcentaje}% (${nivel})`, 20, y);
      y += 10;
    }

    // Rosenberg
    const rosenberg = JSON.parse(localStorage.getItem("historialRosenberg")) || [];
    if (rosenberg.length > 0) {
      checkPageBreak(20);
      const ultimo = rosenberg[rosenberg.length - 1];
      let nivel = "";
      if (ultimo.puntajeTotal >= 30) nivel = "Elevada";
      else if (ultimo.puntajeTotal >= 26) nivel = "Media";
      else nivel = "Baja";

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`Escala de Rosenberg (Autoestima)`, 15, y);
      doc.setFont("helvetica", "normal");
      y += 6;
      doc.text(`- Puntaje: ${ultimo.puntajeTotal}/40 (${nivel})`, 20, y);
      y += 10;
    }

    // PSQI
    const psqi = JSON.parse(localStorage.getItem("historialPSQI")) || [];
    if (psqi.length > 0) {
      checkPageBreak(20);
      const ultimo = psqi[psqi.length - 1];
      let nivel = ultimo.puntajeTotal <= 5 ? "Buena calidad de sueño" : "Mala calidad de sueño";

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`PSQI (Calidad de Sueño)`, 15, y);
      doc.setFont("helvetica", "normal");
      y += 6;
      doc.text(`- Puntaje Global: ${ultimo.puntajeTotal}/21 (${nivel})`, 20, y);
      y += 10;
    }

    // =========================
    // ✅ Finalizar
    // =========================

    const nombreArchivo = `Informe_Psicometrico_${usuario.replace(/\s/g, "_")}.pdf`;
    doc.save(nombreArchivo);
  });
});
