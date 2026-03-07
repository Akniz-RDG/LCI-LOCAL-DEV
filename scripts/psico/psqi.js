document.addEventListener("DOMContentLoaded", () => {
    const motivosQ5 = [
        { id: "5a", texto: "No poder conciliar el sueño en la primera media hora" },
        { id: "5b", texto: "Despertarse durante la noche o de madrugada" },
        { id: "5c", texto: "Tener que levantarse para ir al servicio" },
        { id: "5d", texto: "No poder respirar bien" },
        { id: "5e", texto: "Toser o roncar ruidosamente" },
        { id: "5f", texto: "Sentir demasiado frío" },
        { id: "5g", texto: "Sentir demasiado calor" },
        { id: "5h", texto: "Tener pesadillas o malos sueños" },
        { id: "5i", texto: "Sufrir dolores" },
        { id: "5j", texto: "Otras razones" }
    ];

    const tbody = document.getElementById("psqi-q5-items");

    motivosQ5.forEach((motivo) => {
        const tr = document.createElement("tr");
        const th = document.createElement("th");
        th.textContent = `${motivo.id}. ${motivo.texto}`;
        tr.appendChild(th);

        [0, 1, 2, 3].forEach((valor) => {
            const td = document.createElement("td");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = `q${motivo.id}`;
            input.value = valor;
            td.appendChild(input);
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    const form = document.getElementById("form-psqi");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Verificación de radios
        for (let motivo of motivosQ5) {
            if (!document.querySelector(`input[name="q${motivo.id}"]:checked`)) {
                alert("⚠️ Debes completar todas las opciones de la pregunta 5.");
                return;
            }
        }

        // Recolectar datos
        const q1 = document.getElementById("q1").value; // Hora "HH:mm"
        const q2 = parseInt(document.getElementById("q2").value);
        const q3 = document.getElementById("q3").value; // Hora "HH:mm"
        const q4 = parseFloat(document.getElementById("q4").value);

        const getVal = (name) => parseInt(document.querySelector(`input[name="${name}"]:checked`)?.value || "0");
        const getSelectVal = (id) => parseInt(document.getElementById(id).value);

        // Cálculos de los 7 componentes del PSQI

        // Componente 1: Calidad subjetiva del sueño (Q6)
        const comp1 = getSelectVal("q6");

        // Componente 2: Latencia del sueño (Q2 y Q5a)
        let scoreQ2 = 0;
        if (q2 <= 15) scoreQ2 = 0;
        else if (q2 >= 16 && q2 <= 30) scoreQ2 = 1;
        else if (q2 >= 31 && q2 <= 60) scoreQ2 = 2;
        else if (q2 > 60) scoreQ2 = 3;

        let scoreQ5a = getVal("q5a");
        let sumaC2 = scoreQ2 + scoreQ5a;
        let comp2 = 0;
        if (sumaC2 === 0) comp2 = 0;
        else if (sumaC2 >= 1 && sumaC2 <= 2) comp2 = 1;
        else if (sumaC2 >= 3 && sumaC2 <= 4) comp2 = 2;
        else if (sumaC2 >= 5 && sumaC2 <= 6) comp2 = 3;

        // Componente 3: Duración del sueño (Q4)
        let comp3 = 0;
        if (q4 > 7) comp3 = 0;
        else if (q4 >= 6 && q4 <= 7) comp3 = 1;
        else if (q4 >= 5 && q4 < 6) comp3 = 2;
        else if (q4 < 5) comp3 = 3;

        // Componente 4: Eficiencia habitual del sueño (horas dormidas / horas en cama * 100)
        // Calcular horas en cama: usar fecha arbitraria para q1 y q3
        let dateAcostarse = new Date(`2000-01-01T${q1}:00`);
        let dateLevantarse = new Date(`2000-01-01T${q3}:00`);
        // Si levantarse es menor o igual a acostarse, implica que es al día siguiente
        if (dateLevantarse <= dateAcostarse) {
            dateLevantarse.setDate(dateLevantarse.getDate() + 1);
        }
        let horasEnCama = (dateLevantarse - dateAcostarse) / (1000 * 60 * 60);

        let eficiencia = 0;
        if (horasEnCama > 0) {
            eficiencia = (q4 / horasEnCama) * 100;
        }

        let comp4 = 0;
        if (eficiencia > 85) comp4 = 0;
        else if (eficiencia >= 75 && eficiencia <= 84) comp4 = 1;
        else if (eficiencia >= 65 && eficiencia <= 74) comp4 = 2;
        else if (eficiencia < 65) comp4 = 3;

        // Componente 5: Alteraciones del sueño (Suma de 5b a 5j)
        let suma5 = getVal("q5b") + getVal("q5c") + getVal("q5d") + getVal("q5e") +
            getVal("q5f") + getVal("q5g") + getVal("q5h") + getVal("q5i") + getVal("q5j");
        let comp5 = 0;
        if (suma5 === 0) comp5 = 0;
        else if (suma5 >= 1 && suma5 <= 9) comp5 = 1;
        else if (suma5 >= 10 && suma5 <= 18) comp5 = 2;
        else if (suma5 >= 19 && suma5 <= 27) comp5 = 3;

        // Componente 6: Uso de medicación para dormir (Q7)
        const comp6 = getSelectVal("q7");

        // Componente 7: Disfunción diurna (Q8 y Q9)
        let sumaC7 = getSelectVal("q8") + getSelectVal("q9");
        let comp7 = 0;
        if (sumaC7 === 0) comp7 = 0;
        else if (sumaC7 >= 1 && sumaC7 <= 2) comp7 = 1;
        else if (sumaC7 >= 3 && sumaC7 <= 4) comp7 = 2;
        else if (sumaC7 >= 5 && sumaC7 <= 6) comp7 = 3;

        // Puntuación global PSQI
        const puntajeTotal = comp1 + comp2 + comp3 + comp4 + comp5 + comp6 + comp7;

        const resultado = {
            id: Date.now(),
            fecha: new Date().toLocaleString(),
            puntajeTotal,
            componentes: [comp1, comp2, comp3, comp4, comp5, comp6, comp7]
        };

        guardarResultado(resultado);
        mostrarGrafico(puntajeTotal);
        mostrarExplicacion(puntajeTotal);
        mostrarHistorial();
    });

    function guardarResultado(resultado) {
        const historial = JSON.parse(localStorage.getItem("historialPSQI")) || [];
        historial.push(resultado);
        localStorage.setItem("historialPSQI", JSON.stringify(historial));
    }

    function mostrarGrafico(puntajeTotal) {
        const ctx = document.getElementById("resultadoChart").getContext("2d");
        if (window.resultadoChart instanceof Chart) {
            window.resultadoChart.destroy();
        }

        // Un puntaje > 5 indica mala calidad de sueño
        let color = puntajeTotal <= 5 ? "#4caf50" : "#f44336";

        window.resultadoChart = new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: ["Puntaje PSQI", "Restante"],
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

        document.getElementById("puntaje-total").textContent = `Puntaje Global PSQI: ${puntajeTotal} / 21`;
    }

    function mostrarExplicacion(puntaje) {
        const explicacion = document.getElementById("explicacion");
        let nivel = "";
        let color = "";
        let detalle = "";

        if (puntaje <= 5) {
            nivel = "Buena calidad de sueño";
            color = "#4caf50";
            detalle = "Tus resultados indican que gozas de una buena calidad de sueño. Un buen descanso es fundamental para la recuperación física y mental, especialmente en el ámbito deportivo.";
        } else {
            nivel = "Mala calidad de sueño";
            color = "#f44336";
            detalle = "Un puntaje superior a 5 indica una pobre calidad de sueño clínica. Esto puede afectar tu energía diurna, tiempo de reacción y estado de ánimo. Te recomendamos revisar tus hábitos de higiene del sueño y, en caso de persistir los problemas, consultar a un especialista.";
        }

        explicacion.innerHTML = `
      <p style="font-size: 1.25rem; font-weight: bold; color: ${color};">${nivel}</p>
      <p>${detalle}</p>
    `;
    }

    function mostrarHistorial() {
        const contenedor = document.getElementById("historial-tests");
        contenedor.innerHTML = "";
        const historial = JSON.parse(localStorage.getItem("historialPSQI")) || [];

        if (historial.length === 0) {
            contenedor.innerHTML = "<p>No hay registros aún.</p>";
            return;
        }

        historial.reverse().forEach((registro) => {
            const div = document.createElement("div");
            div.className = "smart-actividad";

            let nivel = registro.puntajeTotal <= 5 ? "Buena" : "Mala calidad";

            div.innerHTML = `
        <p><strong>📅 Fecha:</strong> ${registro.fecha}</p>
        <p><strong>Puntaje:</strong> ${registro.puntajeTotal}/21 - ${nivel}</p>
      `;

            contenedor.appendChild(div);
        });
    }

    document.getElementById("reiniciar-btn").addEventListener("click", () => {
        document.querySelectorAll("input[type=radio]").forEach((i) => (i.checked = false));
        document.getElementById("q1").value = "";
        document.getElementById("q2").value = "";
        document.getElementById("q3").value = "";
        document.getElementById("q4").value = "";
        document.getElementById("q6").selectedIndex = 0;
        document.getElementById("q7").selectedIndex = 0;
        document.getElementById("q8").selectedIndex = 0;
        document.getElementById("q9").selectedIndex = 0;

        document.getElementById("explicacion").innerHTML = "";
        document.getElementById("puntaje-total").textContent = "";
        if (window.resultadoChart instanceof Chart) {
            window.resultadoChart.destroy();
            window.resultadoChart = null;
        }
    });

    document.getElementById("borrar-historial-btn").addEventListener("click", () => {
        if (confirm("¿Estás seguro de que quieres borrar todo el historial?")) {
            localStorage.removeItem("historialPSQI");
            alert("Historial eliminado con éxito.");
            mostrarHistorial();
        }
    });

    mostrarHistorial();
});
