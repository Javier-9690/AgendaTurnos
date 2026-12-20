// La selección es solo visual. No se guardan datos ni se envían solicitudes.
const filas = [...document.querySelectorAll(".fila")];
const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
const dia = document.querySelector("#dia");
const especialidad = document.querySelector("#especialidad");
const hora = document.querySelector("#hora");
const botonesDia = document.querySelector("#dias");

function nombre(fila) {
  return fila.querySelector("h3").textContent;
}

function horarios(fila) {
  return fila.dataset.horas.split("|")[Number(dia.value)].split(",");
}

function crearBoton(texto, grupo, seleccionado, alElegir) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.setAttribute("aria-label", grupo + " " + texto);
  boton.setAttribute("aria-pressed", String(seleccionado));
  boton.addEventListener("click", alElegir);
  return boton;
}

function actualizarHora(seleccion = "") {
  hora.replaceChildren(new Option("Selecciona una hora", ""));
  hora.disabled = especialidad.value === "";
  if (!hora.disabled) {
    for (const valor of horarios(filas[Number(especialidad.value)])) {
      hora.add(new Option(valor, valor));
    }
    hora.value = seleccion;
  }
  marcarSeleccion();
}

function marcarSeleccion() {
  filas.forEach((fila, indice) => {
    for (const boton of fila.querySelectorAll("button")) {
      const coincide = String(indice) === especialidad.value && boton.textContent === hora.value;
      boton.setAttribute("aria-pressed", String(coincide));
    }
  });
}

function cambiarDia() {
  [...botonesDia.children].forEach((boton, i) => {
    boton.setAttribute("aria-pressed", String(i === Number(dia.value)));
  });
  filas.forEach((fila, i) => {
    const opciones = fila.querySelector(".horas");
    opciones.replaceChildren();
    for (const valor of horarios(fila)) {
      opciones.append(crearBoton(valor, nombre(fila), false, () => {
        especialidad.value = String(i);
        actualizarHora(valor);
      }));
    }
  });
  actualizarHora();
}

dias.forEach((nombreDia, i) => {
  dia.add(new Option(nombreDia, String(i)));
  botonesDia.append(crearBoton(nombreDia, "Día", i === 0, () => {
    dia.value = String(i);
    cambiarDia();
  }));
});
filas.forEach((fila, i) => especialidad.add(new Option(nombre(fila), String(i))));
dia.addEventListener("change", cambiarDia);
especialidad.addEventListener("change", () => actualizarHora());
hora.addEventListener("change", marcarSeleccion);
document.querySelector("#solicitud").addEventListener("submit", evento => evento.preventDefault());
cambiarDia();

// Una sola consulta al cargar el portal. No se generan peticiones durante el reposo.
async function verificarServicio() {
  const enlace = document.querySelector("#estado");
  const texto = document.querySelector("#estado-texto");
  try {
    const respuesta = await fetch("verificacion.html", {cache: "no-store"});
    if (respuesta.status !== 200 || !(await respuesta.text()).includes("AgendaTurnos OK")) {
      throw new Error("Respuesta inesperada");
    }
    texto.textContent = "Servicio disponible";
    enlace.classList.add("disponible");
  } catch {
    texto.textContent = "Servicio sin verificar";
    enlace.classList.add("pendiente");
  }
}
verificarServicio();
