
const API_URL = 'http://localhost:3000';

// ---------- Utilidades para no hardcodear la forma de la tabla ----------

function crearTabla(filas) {
  if (!Array.isArray(filas) || filas.length === 0) {
    return '<p>Sin resultados.</p>';
  }

  const columnas = Object.keys(filas[0]);

  const encabezado = columnas.map((col) => `<th>${col}</th>`).join('');
  const cuerpo = filas
    .map((fila) => {
      const celdas = columnas.map((col) => `<td>${fila[col] ?? ''}</td>`).join('');
      return `<tr>${celdas}</tr>`;
    })
    .join('');

  return `<table><thead><tr>${encabezado}</tr></thead><tbody>${cuerpo}</tbody></table>`;
}

function crearFicha(objeto) {
  const filas = Object.entries(objeto)
    .map(([clave, valor]) => `<tr><th>${clave}</th><td>${valor ?? ''}</td></tr>`)
    .join('');
  return `<table>${filas}</table>`;
}

async function pedirJSON(url) {
  const respuesta = await fetch(url);
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || 'Error desconocido');
  }
  return datos;
}

function mostrarError(contenedor, mensaje) {
  contenedor.innerHTML = `<p class="error">${mensaje}</p>`;
}


async function cargarConductores() {
  const contenedor = document.getElementById('resultado-conductores');
  try {
    const datos = await pedirJSON(`${API_URL}/conductores`);
    contenedor.innerHTML = crearTabla(datos);
  } catch (error) {
    mostrarError(contenedor, error.message);
  }
}

async function cargarAutomoviles() {
  const contenedor = document.getElementById('resultado-automoviles');
  try {
    const datos = await pedirJSON(`${API_URL}/automoviles`);
    contenedor.innerHTML = crearTabla(datos);
  } catch (error) {
    mostrarError(contenedor, error.message);
  }
}

async function cargarConductoresSinAuto() {
  const contenedor = document.getElementById('resultado-conductoressinauto');
  const edad = document.getElementById('input-edad').value;

  if (edad === '') {
    return mostrarError(contenedor, 'Ingresa una edad');
  }

  try {
    const datos = await pedirJSON(`${API_URL}/conductoressinauto?edad=${encodeURIComponent(edad)}`);
    contenedor.innerHTML = crearTabla(datos);
  } catch (error) {
    mostrarError(contenedor, error.message);
  }
}

async function cargarSolitos() {
  const contenedor = document.getElementById('resultado-solitos');
  try {
    const datos = await pedirJSON(`${API_URL}/solitos`);
    contenedor.innerHTML = `
      <h3>Conductores sin auto</h3>
      ${crearTabla(datos.conductoresSinAuto)}
      <h3>Automóviles sin conductor</h3>
      ${crearTabla(datos.automovilesSinConductor)}
    `;
  } catch (error) {
    mostrarError(contenedor, error.message);
  }
}

async function buscarPorPatente() {
  const contenedor = document.getElementById('resultado-patente');
  const patente = document.getElementById('input-patente').value.trim();

  if (patente === '') {
    return mostrarError(contenedor, 'Ingresa una patente');
  }

  try {
    const dato = await pedirJSON(`${API_URL}/auto?patente=${encodeURIComponent(patente)}`);
    contenedor.innerHTML = crearFicha(dato);
  } catch (error) {
    mostrarError(contenedor, error.message);
  }
}

async function buscarPorInicioPatente() {
  const contenedor = document.getElementById('resultado-iniciopatente');
  const inicio = document.getElementById('input-inicio').value.trim();

  if (inicio === '') {
    return mostrarError(contenedor, 'Ingresa una letra o prefijo');
  }

  try {
    const datos = await pedirJSON(`${API_URL}/auto?iniciopatente=${encodeURIComponent(inicio)}`);
    contenedor.innerHTML = crearTabla(datos);
  } catch (error) {
    mostrarError(contenedor, error.message);
  }
}

const acciones = {
  conductores: cargarConductores,
  automoviles: cargarAutomoviles,
  conductoressinauto: cargarConductoresSinAuto,
  solitos: cargarSolitos,
  patente: buscarPorPatente,
  iniciopatente: buscarPorInicioPatente,
};

document.querySelectorAll('button[data-accion]').forEach((boton) => {
  boton.addEventListener('click', () => acciones[boton.dataset.accion]());
});
