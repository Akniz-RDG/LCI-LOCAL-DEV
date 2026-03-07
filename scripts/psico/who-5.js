document.addEventListener("DOMContentLoaded", () => {
    const preguntas = [
        "Me he sentido alegre y de buen humor.",
        "Me he sentido tranquilo/a y relajado/a.",
        "Me he sentido activo/a y con energía.",
        "Me he despertado sintiéndome fresco/a y descansado/a.",
        "Mi vida diaria ha estado llena de cosas que me interesan."
    ];

    /* 
      Puntuación según el estándar WHO-5:
      Todo el tiempo (5), La mayor parte del tiempo (4), Más de la mitad del tiempo (3), 
      Menos de la mitad del tiempo (2), De vez en cuando (1), Nunca (0)
    */
    const opciones = [
        { texto: "Todo el tiempo", valor: 5 },
        { texto: "La mayor parte del tiempo", valor: 4 },
        { texto: "Más de la mitad del tiempo", valor: 3 },
        { texto: "Menos de la mitad del tiempo", valor: 2 },
        { texto: "De vez en cuando", valor: 1 },
        { texto: "Nunca", valor: 0 }
    ];

    const form = document.getElementById("form-who5");
    const tbody = document.getElementById("who5-items");

    preguntas.forEach((pregunta, i) => {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.textContent = `${i + 1}. ${pregunta}`;
        tr.appendChild(th);

        opciones.forEach((opcion) => {
            const td = document.createElement("td");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = `pregunta-${i}`;
            input.value = opcion.valor;
            td.appendChild(input);
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        let sumaBruta = 0;

        for (let i = 0; i < preguntas.length; i++) {
            const seleccion = document.querySelector(`input[name="pregunta-${i}"]:checked`);
            if (!seleccion) {
                alert("⚠️ Debes completar todas las preguntas.");
                return;
            }
            sumaBruta += parseInt(seleccion.value);
        }

        // El puntaje total se multiplica por 4 para obtener porcentaje del 0 al 100
        const porcentaje = sumaBruta * 4;

        const resultado = {
            id: Date.now(),
            fecha: new Date().toLocaleString(),
            sumaBruta,
            porcentaje
        };

        guardarResultado(resultado);
        mostrarGrafico(porcentaje);
        mostrarExplicacion(porcentaje);
        mostrarHistorial();
    });

    function guardarResultado(resultado) {
        const historial = JSON.parse(localStorage.getItem("historialWHO5")) || [];
        historial.push(resultado);
        localStorage.setItem("historialWHO5", JSON.stringify(historial));
    }

    function mostrarGrafico(porcentaje) {
        const ctx = document.getElementById("resultadoChart").getContext("2d");
        if (window.resultadoChart instanceof Chart) {
            window.resultadoChart.destroy();
        }

        // Determinar color con base en el bienestar (verde es bueno, rojo es malo)
        let color = "#4caf50";
        if (porcentaje < 50) color = "#ff9800"; // indicativo de bajo bienestar

        window.resultadoChart = new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: ["Bienestar (%)", "Restante"],
                datasets: [
                    {
                        data: [porcentaje, 100 - porcentaje],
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
                                    return `Bienestar: ${context.raw}%`;
                                }
                                return "";
                            }
                        }
                    }
                }
            }
        });

        document.getElementById("puntaje-total").textContent = `Índice de Bienestar: ${porcentaje}%`;
    }

    function mostrarExplicacion(porcentaje) {
        const explicacion = document.getElementById("explicacion");
        let nivel = "";
        let color = "";
        let detalle = "";

        if (porcentaje >= 50) {
            nivel = "Buen bienestar emocional";
            color = "#4caf50";
            detalle = "Tus resultados indican un adecuado bienestar psicológico general. Mantén tus estrategias y estilo de vida saludables.";
        } else {
            nivel = "Bajo nivel de bienestar psicológico";
            color = "#ff9800";
            detalle = "Una puntuación por debajo de 50 indica un bajo estado de ánimo y una posible disminución de tu calidad de vida. Sugerimos que prestes atención a tu salud emocional, valores si te sientes muy estresado/a, y consideres consultar con un profesional de salud mental.";
        }

        explicacion.innerHTML = `
      <p style="font-size: 1.25rem; font-weight: bold; color: ${color};">${nivel}</p>
      <p>${detalle}</p>
    `;
    }

    function mostrarHistorial() {
        const contenedor = document.getElementById("historial-tests");
        contenedor.innerHTML = "";
        const historial = JSON.parse(localStorage.getItem("historialWHO5")) || [];

        if (historial.length === 0) {
            contenedor.innerHTML = "<p>No hay registros aún.</p>";
            return;
        }

        historial.reverse().forEach((registro) => {
            const div = document.createElement("div");
            div.className = "smart-actividad";

            let nivel = registro.porcentaje >= 50 ? "Adecuado" : "Bajo Bienestar";

            div.innerHTML = `
        <p><strong>📅 Fecha:</strong> ${registro.fecha}</p>
        <p><strong>Puntaje:</strong> ${registro.porcentaje}% - ${nivel}</p>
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
            localStorage.removeItem("historialWHO5");
            alert("Historial eliminado con éxito.");
            mostrarHistorial();
        }
    });

    mostrarHistorial();
});
