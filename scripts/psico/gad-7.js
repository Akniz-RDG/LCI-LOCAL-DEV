document.addEventListener("DOMContentLoaded", () => {
    const preguntas = [
        "Sentirse nervioso/a, intranquilo/a o con los nervios de punta.",
        "No poder dejar de preocuparse o no poder controlar la preocupación.",
        "Preocuparse demasiado por diferentes cosas.",
        "Dificultad para relajarse.",
        "Estar tan inquieto/a que es difícil quedarse quieto/a.",
        "Molestarse o irritarse fácilmente.",
        "Sentir miedo como si algo terrible pudiera pasar."
    ];

    const opciones = ["Nunca", "Varios días", "Más de la mitad de los días", "Casi todos los días"];
    const form = document.getElementById("form-gad7");
    const tbody = document.getElementById("gad7-items");

    preguntas.forEach((pregunta, i) => {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.textContent = `${i + 1}. ${pregunta}`;
        tr.appendChild(th);

        opciones.forEach((_, valor) => {
            const td = document.createElement("td");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = `pregunta-${i}`;
            input.value = valor; // 0, 1, 2, 3
            td.appendChild(input);
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        let puntajeTotal = 0;

        for (let i = 0; i < preguntas.length; i++) {
            const seleccion = document.querySelector(`input[name="pregunta-${i}"]:checked`);
            if (!seleccion) {
                alert("⚠️ Debes completar todas las preguntas.");
                return;
            }
            puntajeTotal += parseInt(seleccion.value);
        }

        const resultado = {
            id: Date.now(),
            fecha: new Date().toLocaleString(),
            puntajeTotal
        };

        guardarResultado(resultado);
        mostrarGrafico(puntajeTotal);
        mostrarExplicacion(puntajeTotal);
        mostrarHistorial();
    });

    function guardarResultado(resultado) {
        const historial = JSON.parse(localStorage.getItem("historialGAD7")) || [];
        historial.push(resultado);
        localStorage.setItem("historialGAD7", JSON.stringify(historial));
    }

    function mostrarGrafico(puntajeTotal) {
        const ctx = document.getElementById("resultadoChart").getContext("2d");
        if (window.resultadoChart instanceof Chart) {
            window.resultadoChart.destroy();
        }

        // Determinar color basado en severidad
        let color = "#4caf50"; // verde
        if (puntajeTotal >= 5 && puntajeTotal <= 9) color = "#ffeb3b"; // amarillo
        if (puntajeTotal >= 10 && puntajeTotal <= 14) color = "#ff9800"; // naranja
        if (puntajeTotal >= 15) color = "#f44336"; // rojo

        window.resultadoChart = new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: ["Puntaje Obtenido", "Restante"],
                datasets: [
                    {
                        data: [puntajeTotal, 21 - puntajeTotal],
                        backgroundColor: [color, "#2a2a35"],
                        borderWidth: 0
                    }
                ]
            },
            options: {
                responsive: true,
                cutout: "80%",
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                if (context.dataIndex === 0) {
                                    return `Puntaje: ${context.raw}`;
                                }
                                return "";
                            }
                        }
                    }
                }
            }
        });

        document.getElementById("puntaje-total").textContent = `Puntaje Total: ${puntajeTotal} / 21`;
    }

    function mostrarExplicacion(puntaje) {
        const explicacion = document.getElementById("explicacion");
        let nivel = "";
        let color = "";
        let detalle = "";

        if (puntaje >= 0 && puntaje <= 4) {
            nivel = "Nivel de ansiedad mínimo";
            color = "#4caf50";
            detalle = "Tus resultados indican un nivel mínimo o nulo de ansiedad clínica.";
        } else if (puntaje >= 5 && puntaje <= 9) {
            nivel = "Ansiedad leve";
            color = "#ffeb3b";
            detalle = "Presentas síntomas de ansiedad leve. Es un buen momento para practicar técnicas de relajación, respiración y organizar tus prioridades.";
        } else if (puntaje >= 10 && puntaje <= 14) {
            nivel = "Ansiedad moderada";
            color = "#ff9800";
            detalle = "Tus síntomas sugieren una ansiedad moderada. Sería recomendable evaluar cómo esto está afectando tu vida diaria o rendimiento deportivo y considerar consultar a un profesional.";
        } else if (puntaje >= 15 && puntaje <= 21) {
            nivel = "Ansiedad severa";
            color = "#f44336";
            detalle = "Puntaje correspondiente a ansiedad severa, lo cual probablemente genere un impacto importante en tu bienestar. Te recomendamos buscar orientación con un psicólogo/a o psiquiatra.";
        }

        explicacion.innerHTML = `
      <p style="font-size: 1.25rem; font-weight: bold; color: ${color};">${nivel}</p>
      <p>${detalle}</p>
    `;
    }

    function mostrarHistorial() {
        const contenedor = document.getElementById("historial-tests");
        contenedor.innerHTML = "";
        const historial = JSON.parse(localStorage.getItem("historialGAD7")) || [];

        if (historial.length === 0) {
            contenedor.innerHTML = "<p>No hay registros aún.</p>";
            return;
        }

        historial.reverse().forEach((registro) => {
            const div = document.createElement("div");
            div.className = "smart-actividad";

            let nivel = "Mínima";
            if (registro.puntajeTotal >= 5) nivel = "Leve";
            if (registro.puntajeTotal >= 10) nivel = "Moderada";
            if (registro.puntajeTotal >= 15) nivel = "Severa";

            div.innerHTML = `
        <p><strong>📅 Fecha:</strong> ${registro.fecha}</p>
        <p><strong>Puntaje:</strong> ${registro.puntajeTotal}/21 - ${nivel}</p>
      `;

            contenedor.appendChild(div);
        });
    }

    document.getElementById("reiniciar-btn").addEventListener("click", () => {
        document.querySelectorAll("input[type=radio]").forEach((i) => (i.checked = false));
        document.getElementById("explicacion").innerHTML = "";
        document.getElementById("puntaje-total").textContent = "";
        if (window.resultadoChart instanceof Chart) {
            window.resultadoChart.destroy();
            window.resultadoChart = null;
        }
    });

    document.getElementById("borrar-historial-btn").addEventListener("click", () => {
        if (confirm("¿Estás seguro de que quieres borrar todo el historial?")) {
            localStorage.removeItem("historialGAD7");
            alert("Historial eliminado con éxito.");
            mostrarHistorial();
        }
    });

    mostrarHistorial();
});
