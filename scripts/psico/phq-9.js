document.addEventListener("DOMContentLoaded", () => {
    const preguntas = [
        "Tener poco interés o placer en hacer las cosas.",
        "Sentirse desanimado/a, deprimido/a o sin esperanza.",
        "Tener problemas para dormir o mantenerse dormido/a, o dormir demasiado.",
        "Sentirse cansado/a o tener poca energía.",
        "Tener poco apetito o comer en exceso.",
        "Sentirse mal consigo mismo/a, o que es un fracaso o que se ha decepcionado a sí mismo/a o a su familia.",
        "Tener problemas para concentrarse en cosas tales como leer el periódico o ver la televisión.",
        "Moverse o hablar tan despacio que otras personas podrían haberlo notado. O por el contrario, estar tan inquieto/a o agitado/a que se ha estado moviendo mucho más de lo normal.",
        "Pensamientos de que estaría mejor muerto/a o de lastimarse de alguna manera."
    ];

    const opciones = ["Ningún día", "Varios días", "Más de la mitad de los días", "Casi todos los días"];
    const form = document.getElementById("form-phq9");
    const tbody = document.getElementById("phq9-items");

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
        const historial = JSON.parse(localStorage.getItem("historialPHQ9")) || [];
        historial.push(resultado);
        localStorage.setItem("historialPHQ9", JSON.stringify(historial));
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
        if (puntajeTotal >= 15 && puntajeTotal <= 19) color = "#f44336"; // rojo claro
        if (puntajeTotal >= 20) color = "#b71c1c"; // rojo oscuro

        window.resultadoChart = new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: ["Puntaje Obtenido", "Restante"],
                datasets: [
                    {
                        data: [puntajeTotal, 27 - puntajeTotal],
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

        document.getElementById("puntaje-total").textContent = `Puntaje Total: ${puntajeTotal} / 27`;
    }

    function mostrarExplicacion(puntaje) {
        const explicacion = document.getElementById("explicacion");
        let nivel = "";
        let color = "";
        let detalle = "";

        if (puntaje >= 0 && puntaje <= 4) {
            nivel = "Mínima o ninguna depresión";
            color = "#4caf50";
            detalle = "Tus resultados no sugieren la presencia de síntomas depresivos significativos en este momento.";
        } else if (puntaje >= 5 && puntaje <= 9) {
            nivel = "Depresión leve";
            color = "#ffeb3b";
            detalle = "Presentas algunos síntomas leves de depresión. Sería útil monitorearlos.";
        } else if (puntaje >= 10 && puntaje <= 14) {
            nivel = "Depresión moderada";
            color = "#ff9800";
            detalle = "Tus síntomas sugieren una depresión moderada. Es recomendable considerar una evaluación por un profesional de la salud mental.";
        } else if (puntaje >= 15 && puntaje <= 19) {
            nivel = "Depresión moderadamente severa";
            color = "#f44336";
            detalle = "Los resultados indican síntomas moderadamente severos de depresión. Se sugiere fuertemente buscar apoyo profesional (psicólogo o psiquiatra).";
        } else if (puntaje >= 20 && puntaje <= 27) {
            nivel = "Depresión severa";
            color = "#b71c1c";
            detalle = "Puntaje correspondiente a depresión severa. Es muy importante que contactes a un profesional de la salud mental lo antes posible para recibir ayuda.";
        }

        explicacion.innerHTML = `
      <p style="font-size: 1.25rem; font-weight: bold; color: ${color};">${nivel}</p>
      <p>${detalle}</p>
      <p style="margin-top: 1rem;"><strong>📌 Nota:</strong> La novena pregunta evalúa riesgo autolítico. Si has contestado algo distinto a "Ningún día" en esa pregunta, te recomendamos encarecidamente que busques ayuda profesional inmediatamente, independientemente de tu puntaje total.</p>
    `;
    }

    function mostrarHistorial() {
        const contenedor = document.getElementById("historial-tests");
        contenedor.innerHTML = "";
        const historial = JSON.parse(localStorage.getItem("historialPHQ9")) || [];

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
            if (registro.puntajeTotal >= 15) nivel = "Moderadamente severa";
            if (registro.puntajeTotal >= 20) nivel = "Severa";

            div.innerHTML = `
        <p><strong>📅 Fecha:</strong> ${registro.fecha}</p>
        <p><strong>Puntaje:</strong> ${registro.puntajeTotal}/27 - ${nivel}</p>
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
            localStorage.removeItem("historialPHQ9");
            alert("Historial eliminado con éxito.");
            mostrarHistorial();
        }
    });

    mostrarHistorial();
});
