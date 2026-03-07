document.addEventListener("DOMContentLoaded", () => {
    const preguntas = [
        { texto: "Siento que soy una persona digna de aprecio, al menos en igual medida que los demás.", inversa: false },
        { texto: "Estoy convencido/a de que tengo cualidades buenas.", inversa: false },
        { texto: "Soy capaz de hacer las cosas tan bien como la mayoría de la gente.", inversa: false },
        { texto: "Tengo una actitud positiva hacia mí mismo/a.", inversa: false },
        { texto: "En general, estoy satisfecho/a conmigo mismo/a.", inversa: false },
        { texto: "Siento que no tengo mucho de lo que estar orgulloso/a.", inversa: true },
        { texto: "En general, me inclino a pensar que soy un fracasado/a.", inversa: true },
        { texto: "Me gustaría poder sentir más respeto por mí mismo/a.", inversa: true },
        { texto: "Hay veces que realmente pienso que soy un/a inútil.", inversa: true },
        { texto: "A veces pienso que no sirvo para nada.", inversa: true }
    ];

    /* 
      Puntuación 1 a 4:
      Para ítems directos (inversa: false): Muy de acuerdo(4), De acuerdo(3), En desacuerdo(2), Muy en desacuerdo(1)
      Para ítems inversos (inversa: true): Muy de acuerdo(1), De acuerdo(2), En desacuerdo(3), Muy en desacuerdo(4)
    */
    const opcionesDirectas = [4, 3, 2, 1];
    const opcionesInversas = [1, 2, 3, 4];

    const form = document.getElementById("form-rosenberg");
    const tbody = document.getElementById("rosenberg-items");

    preguntas.forEach((pregunta, i) => {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.textContent = `${i + 1}. ${pregunta.texto}`;
        tr.appendChild(th);

        const valores = pregunta.inversa ? opcionesInversas : opcionesDirectas;

        valores.forEach((valor) => {
            const td = document.createElement("td");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = `pregunta-${i}`;
            input.value = valor;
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
        const historial = JSON.parse(localStorage.getItem("historialRosenberg")) || [];
        historial.push(resultado);
        localStorage.setItem("historialRosenberg", JSON.stringify(historial));
    }

    function mostrarGrafico(puntajeTotal) {
        const ctx = document.getElementById("resultadoChart").getContext("2d");
        if (window.resultadoChart instanceof Chart) {
            window.resultadoChart.destroy();
        }

        // Determinar color con base en la autoestima
        let color = "#4caf50";
        if (puntajeTotal >= 26 && puntajeTotal <= 29) color = "#ffeb3b"; // media
        if (puntajeTotal < 26) color = "#ff9800"; // baja

        window.resultadoChart = new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: ["Autoestima", "Restante"],
                datasets: [
                    {
                        data: [puntajeTotal, 40 - puntajeTotal],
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

        document.getElementById("puntaje-total").textContent = `Puntaje Total: ${puntajeTotal} / 40`;
    }

    function mostrarExplicacion(puntaje) {
        const explicacion = document.getElementById("explicacion");
        let nivel = "";
        let color = "";
        let detalle = "";

        if (puntaje >= 30 && puntaje <= 40) {
            nivel = "Autoestima elevada";
            color = "#4caf50";
            detalle = "Se considera una autoestima normal y positiva. Implica que te valoras y respetas a ti mismo de forma equilibrada.";
        } else if (puntaje >= 26 && puntaje <= 29) {
            nivel = "Autoestima media";
            color = "#ffeb3b";
            detalle = "No presentas problemas de autoestima graves, pero es conveniente que la mejores. Tienes una buena base, aunque a veces podrías dudar de ti mismo/a.";
        } else if (puntaje < 26) {
            nivel = "Autoestima baja";
            color = "#ff9800";
            detalle = "Existen problemas significativos de autoestima. Es probable que te autoevalúes de forma muy crítica y negativa. Te sugerimos que lo converses con un psicólogo/a, ya que fortalecerla te traerá muchos beneficios a tu bienestar.";
        }

        explicacion.innerHTML = `
      <p style="font-size: 1.25rem; font-weight: bold; color: ${color};">${nivel}</p>
      <p>${detalle}</p>
    `;
    }

    function mostrarHistorial() {
        const contenedor = document.getElementById("historial-tests");
        contenedor.innerHTML = "";
        const historial = JSON.parse(localStorage.getItem("historialRosenberg")) || [];

        if (historial.length === 0) {
            contenedor.innerHTML = "<p>No hay registros aún.</p>";
            return;
        }

        historial.reverse().forEach((registro) => {
            const div = document.createElement("div");
            div.className = "smart-actividad";

            let nivel = "";
            if (registro.puntajeTotal >= 30) nivel = "Elevada";
            else if (registro.puntajeTotal >= 26) nivel = "Media";
            else nivel = "Baja";

            div.innerHTML = `
        <p><strong>📅 Fecha:</strong> ${registro.fecha}</p>
        <p><strong>Puntaje:</strong> ${registro.puntajeTotal}/40 - ${nivel}</p>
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
            localStorage.removeItem("historialRosenberg");
            alert("Historial eliminado con éxito.");
            mostrarHistorial();
        }
    });

    mostrarHistorial();
});
