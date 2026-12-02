let personajes = [];

const busqueda = document.getElementById("buscador");
const filtroTitulo = document.getElementById("filtro1");
const filtroFamilia = document.getElementById("filtro2");
const personajesContainer = document.getElementById("personajesContainer");

function limpiarFamilia(familia = "") {
  let limpia = familia.replace(/^House\s+/i, "").trim();
  if (limpia.toLowerCase() === "lanister") limpia = "Lannister";
  if (limpia.toLowerCase() === "targaryan") limpia = "Targaryen";
  return limpia;
}

fetch("https://thronesapi.com/api/v2/Characters")
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    personajes = data;
    mostrarPersonajes(personajes);
    actualizarFiltros();
  })
  .catch(error => {
    console.error("Error al leer el archivo JSON:", error);
    personajesContainer.innerHTML = "<p>No se pudieron cargar los personajes.</p>";
  });

function mostrarPersonajes(lista = personajes) {
  personajesContainer.innerHTML = "";

  if (lista.length === 0) {
    personajesContainer.innerHTML = "<p>No se encontraron personajes con esos filtros.</p>";
    return;
  }

  lista.forEach(personaje => {
    const nombre = personaje.fullName || "Sin nombre";
    const titulo = personaje.title || "Sin título";
    const familia = personaje.family || "Sin familia";

    personajesContainer.innerHTML += `
      <article class="card">
        <h2>${nombre}</h2>
        <p>${titulo}</p>
        <span>${familia}</span>
        <img src="${personaje.imageUrl}" alt="${nombre}">
        <ul></ul>
      </article>
    `;
  });
}

function buscar() {
  const texto = busqueda.value.trim().toLowerCase();
  const tituloSeleccionado = filtroTitulo.value.toLowerCase();
  const familiaSeleccionada = filtroFamilia.value.toLowerCase();

  const personajesFiltrados = personajes.filter(personaje => {
    const nombre = (personaje.fullName || "").toLowerCase();
    const titulo = (personaje.title || "").toLowerCase();
    const familiaOriginal = (personaje.family || "").toLowerCase();
    const familiaNormalizada = limpiarFamilia(personaje.family || "").toLowerCase();

    const coincideTexto =
      texto === "" ||
      nombre.includes(texto) ||
      titulo.includes(texto) ||
      familiaOriginal.includes(texto) ||
      familiaNormalizada.includes(texto);

    const coincideTitulo =
      tituloSeleccionado === "" || titulo === tituloSeleccionado;

    const coincideFamilia =
      familiaSeleccionada === "" || familiaNormalizada === familiaSeleccionada;

    return coincideTexto && coincideTitulo && coincideFamilia;
  });

  mostrarPersonajes(personajesFiltrados);
}

function actualizarFiltros() {
  const titulosSet = new Set();
  const familiasSet = new Set();

  personajes.forEach(personaje => {
    if (personaje.title && personaje.title.trim() !== "") {
      titulosSet.add(personaje.title.trim());
    }

    const familiaLimpia = limpiarFamilia(personaje.family || "");
    if (
      familiaLimpia !== "" &&
      !["none", "unknown", "unkown"].includes(familiaLimpia.toLowerCase())
    ) {
      familiasSet.add(familiaLimpia);
    }
  });

  const titulos = Array.from(titulosSet).sort((a, b) => a.localeCompare(b));
  const familias = Array.from(familiasSet).sort((a, b) => a.localeCompare(b));

  titulos.forEach(titulo => {
    const option = document.createElement("option");
    option.value = titulo;
    option.textContent = titulo;
    filtroTitulo.appendChild(option);
  });

  familias.forEach(familia => {
    const option = document.createElement("option");
    option.value = familia;
    option.textContent = familia;
    filtroFamilia.appendChild(option);
  });
}

filtroTitulo.addEventListener("change", buscar);
filtroFamilia.addEventListener("change", buscar);
busqueda.addEventListener("input", buscar);
