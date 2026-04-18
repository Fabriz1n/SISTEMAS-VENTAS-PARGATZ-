const STORAGE_PERSONAS = "ventas_panel_personas_html_v1";
const STORAGE_VENTAS = "ventas_panel_ventas_html_v1";
const MAX_PERSONAS = 50;

let personas = [];
let ventas = [];

const totalPersonasEl = document.getElementById("totalPersonas");
const totalVentasEl = document.getElementById("totalVentas");
const totalMontoEl = document.getElementById("totalMonto");

const tablaPersonasBody = document.getElementById("tablaPersonasBody");
const tablaVentasBody = document.getElementById("tablaVentasBody");
const rankingContainer = document.getElementById("rankingContainer");

const buscarPersonaInput = document.getElementById("buscarPersona");
const buscarVentaInput = document.getElementById("buscarVenta");
const filtroPersonaVenta = document.getElementById("filtroPersonaVenta");
const ventaPersonaSelect = document.getElementById("ventaPersona");

const modalPersona = document.getElementById("modalPersona");
const modalVenta = document.getElementById("modalVenta");
const tituloModalPersona = document.getElementById("tituloModalPersona");
const tituloModalVenta = document.getElementById("tituloModalVenta");

const formPersona = document.getElementById("formPersona");
const formVenta = document.getElementById("formVenta");

const personaIdInput = document.getElementById("personaId");
const nombrePersonaInput = document.getElementById("nombrePersona");
const telefonoPersonaInput = document.getElementById("telefonoPersona");
const correoPersonaInput = document.getElementById("correoPersona");

const ventaIdInput = document.getElementById("ventaId");
const descripcionVentaInput = document.getElementById("descripcionVenta");
const montoVentaInput = document.getElementById("montoVenta");
const fechaVentaInput = document.getElementById("fechaVenta");

const btnNuevaPersona = document.getElementById("btnNuevaPersona");
const btnNuevaVenta = document.getElementById("btnNuevaVenta");
const btnExportarPersonas = document.getElementById("btnExportarPersonas");
const btnExportarVentas = document.getElementById("btnExportarVentas");
const btnExportarResumen = document.getElementById("btnExportarResumen");

function generarId() {
  if (window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hoy() {
  return new Date().toISOString().slice(0, 10);
}

function formatearMoneda(valor) {
  return new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency: "BOB",
    minimumFractionDigits: 2,
  }).format(Number(valor || 0));
}

function guardarDatos() {
  localStorage.setItem(STORAGE_PERSONAS, JSON.stringify(personas));
  localStorage.setItem(STORAGE_VENTAS, JSON.stringify(ventas));
}

function cargarDatos() {
  try {
    personas = JSON.parse(localStorage.getItem(STORAGE_PERSONAS)) || [];
    ventas = JSON.parse(localStorage.getItem(STORAGE_VENTAS)) || [];
  } catch (error) {
    personas = [];
    ventas = [];
  }
}

function obtenerNombrePersona(personaId) {
  const persona = personas.find((p) => p.id === personaId);
  return persona ? persona.nombre : "Sin nombre";
}

function abrirModal(modal) {
  modal.classList.remove("hidden");
}

function cerrarModal(modal) {
  modal.classList.add("hidden");
}

function limpiarFormularioPersona() {
  personaIdInput.value = "";
  nombrePersonaInput.value = "";
  telefonoPersonaInput.value = "";
  correoPersonaInput.value = "";
  tituloModalPersona.textContent = "Registrar persona";
}

function limpiarFormularioVenta() {
  ventaIdInput.value = "";
  descripcionVentaInput.value = "";
  montoVentaInput.value = "";
  fechaVentaInput.value = hoy();
  tituloModalVenta.textContent = "Registrar venta";
  if (personas.length > 0) {
    ventaPersonaSelect.value = personas[0].id;
  } else {
    ventaPersonaSelect.value = "";
  }
}

function actualizarResumen() {
  const totalMonto = ventas.reduce((acc, venta) => acc + Number(venta.monto || 0), 0);
  totalPersonasEl.textContent = `${personas.length} / ${MAX_PERSONAS}`;
  totalVentasEl.textContent = ventas.length;
  totalMontoEl.textContent = formatearMoneda(totalMonto);
}

function actualizarSelectsPersonas() {
  const opciones = personas
    .slice()
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
    .map((persona) => `<option value="${persona.id}">${persona.nombre}</option>`)
    .join("");

  ventaPersonaSelect.innerHTML = personas.length
    ? `<option value="">Selecciona una persona</option>${opciones}`
    : `<option value="">No hay personas registradas</option>`;

  filtroPersonaVenta.innerHTML = `<option value="all">Todas las personas</option>${opciones}`;
}

function renderPersonas() {
  const texto = buscarPersonaInput.value.trim().toLowerCase();
  const filtradas = personas
    .filter((persona) => {
      return [persona.nombre, persona.telefono, persona.correo]
        .some((campo) => String(campo || "").toLowerCase().includes(texto));
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre));

  if (filtradas.length === 0) {
    tablaPersonasBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-state">No hay personas registradas.</td>
      </tr>
    `;
    return;
  }

  tablaPersonasBody.innerHTML = filtradas
    .map(
      (persona) => `
        <tr>
          <td><strong>${escapeHtml(persona.nombre)}</strong></td>
          <td>${escapeHtml(persona.telefono || "-")}</td>
          <td>${escapeHtml(persona.correo || "-")}</td>
          <td class="text-right">
            <div class="action-buttons">
              <button class="btn btn-outline btn-icon" onclick="editarPersona('${persona.id}')">✏️</button>
              <button class="btn btn-danger btn-icon" onclick="eliminarPersona('${persona.id}')">🗑️</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderVentas() {
  const texto = buscarVentaInput.value.trim().toLowerCase();
  const filtroPersona = filtroPersonaVenta.value;

  const filtradas = ventas
    .filter((venta) => {
      const nombrePersona = obtenerNombrePersona(venta.personaId);
      const coincideTexto = [nombrePersona, venta.descripcion, venta.fecha]
        .some((campo) => String(campo || "").toLowerCase().includes(texto));
      const coincidePersona = filtroPersona === "all" || venta.personaId === filtroPersona;
      return coincideTexto && coincidePersona;
    })
    .sort((a, b) => new Date(b.creadoEn || b.fecha) - new Date(a.creadoEn || a.fecha));

  if (filtradas.length === 0) {
    tablaVentasBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">No hay ventas registradas.</td>
      </tr>
    `;
    return;
  }

  tablaVentasBody.innerHTML = filtradas
    .map(
      (venta) => `
        <tr>
          <td><strong>${escapeHtml(obtenerNombrePersona(venta.personaId))}</strong></td>
          <td>${escapeHtml(venta.descripcion)}</td>
          <td>${formatearMoneda(venta.monto)}</td>
          <td>${escapeHtml(venta.fecha)}</td>
          <td class="text-right">
            <div class="action-buttons">
              <button class="btn btn-outline btn-icon" onclick="editarVenta('${venta.id}')">✏️</button>
              <button class="btn btn-danger btn-icon" onclick="eliminarVenta('${venta.id}')">🗑️</button>
            </div>
          </td>
        </tr>
      `
    )
    .join("");
}

function renderRanking() {
  if (personas.length === 0) {
    rankingContainer.innerHTML = `<div class="empty-ranking">Aún no hay información para mostrar.</div>`;
    return;
  }

  const ranking = personas
    .map((persona) => {
      const ventasPersona = ventas.filter((venta) => venta.personaId === persona.id);
      const total = ventasPersona.reduce((acc, venta) => acc + Number(venta.monto || 0), 0);
      return {
        ...persona,
        cantidadVentas: ventasPersona.length,
        total,
      };
    })
    .sort((a, b) => b.total - a.total);

  rankingContainer.innerHTML = ranking
    .map(
      (item, index) => `
        <div class="ranking-item">
          <div>
            <span class="ranking-badge">#${index + 1}</span>
          </div>
          <div>
            <div class="ranking-name">${escapeHtml(item.nombre)}</div>
            <div class="ranking-subtext">${escapeHtml(item.correo || item.telefono || "Sin dato adicional")}</div>
          </div>
          <div class="ranking-meta">
            <span>Cantidad de ventas</span>
            <strong>${item.cantidadVentas}</strong>
          </div>
          <div class="ranking-meta">
            <span>Total vendido</span>
            <strong>${formatearMoneda(item.total)}</strong>
          </div>
        </div>
      `
    )
    .join("");
}

function renderTodo() {
  actualizarResumen();
  actualizarSelectsPersonas();
  renderPersonas();
  renderVentas();
  renderRanking();
  btnNuevaVenta.disabled = personas.length === 0;
}

function escapeHtml(valor) {
  return String(valor)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

formPersona.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = personaIdInput.value;
  const nombre = nombrePersonaInput.value.trim();
  const telefono = telefonoPersonaInput.value.trim();
  const correo = correoPersonaInput.value.trim();

  if (!nombre) {
    alert("Debes ingresar el nombre.");
    return;
  }

  if (!id && personas.length >= MAX_PERSONAS) {
    alert(`Solo puedes registrar hasta ${MAX_PERSONAS} personas.`);
    return;
  }

  if (id) {
    personas = personas.map((persona) =>
      persona.id === id ? { ...persona, nombre, telefono, correo } : persona
    );
  } else {
    personas.push({
      id: generarId(),
      nombre,
      telefono,
      correo,
      creadoEn: new Date().toISOString(),
    });
  }

  guardarDatos();
  renderTodo();
  cerrarModal(modalPersona);
  limpiarFormularioPersona();
});

formVenta.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = ventaIdInput.value;
  const personaId = ventaPersonaSelect.value;
  const descripcion = descripcionVentaInput.value.trim();
  const monto = Number(montoVentaInput.value);
  const fecha = fechaVentaInput.value;

  if (!personaId) {
    alert("Debes seleccionar una persona.");
    return;
  }

  if (!descripcion) {
    alert("Debes ingresar la descripción.");
    return;
  }

  if (!monto || monto <= 0) {
    alert("Debes ingresar un monto válido mayor a 0.");
    return;
  }

  if (!fecha) {
    alert("Debes seleccionar una fecha.");
    return;
  }

  if (id) {
    ventas = ventas.map((venta) =>
      venta.id === id ? { ...venta, personaId, descripcion, monto, fecha } : venta
    );
  } else {
    ventas.unshift({
      id: generarId(),
      personaId,
      descripcion,
      monto,
      fecha,
      creadoEn: new Date().toISOString(),
    });
  }

  guardarDatos();
  renderTodo();
  cerrarModal(modalVenta);
  limpiarFormularioVenta();
});

function editarPersona(id) {
  const persona = personas.find((p) => p.id === id);
  if (!persona) return;

  personaIdInput.value = persona.id;
  nombrePersonaInput.value = persona.nombre || "";
  telefonoPersonaInput.value = persona.telefono || "";
  correoPersonaInput.value = persona.correo || "";
  tituloModalPersona.textContent = "Editar persona";
  abrirModal(modalPersona);
}

function eliminarPersona(id) {
  const tieneVentas = ventas.some((venta) => venta.personaId === id);
  const mensaje = tieneVentas
    ? "Esta persona tiene ventas registradas. También se eliminarán esas ventas. ¿Deseas continuar?"
    : "¿Deseas eliminar esta persona?";

  if (!confirm(mensaje)) return;

  personas = personas.filter((persona) => persona.id !== id);
  ventas = ventas.filter((venta) => venta.personaId !== id);
  guardarDatos();
  renderTodo();
}

function editarVenta(id) {
  const venta = ventas.find((v) => v.id === id);
  if (!venta) return;

  ventaIdInput.value = venta.id;
  ventaPersonaSelect.value = venta.personaId;
  descripcionVentaInput.value = venta.descripcion || "";
  montoVentaInput.value = venta.monto || "";
  fechaVentaInput.value = venta.fecha || hoy();
  tituloModalVenta.textContent = "Editar venta";
  abrirModal(modalVenta);
}

function eliminarVenta(id) {
  if (!confirm("¿Deseas eliminar esta venta?")) return;

  ventas = ventas.filter((venta) => venta.id !== id);
  guardarDatos();
  renderTodo();
}

btnNuevaPersona.addEventListener("click", () => {
  limpiarFormularioPersona();
  abrirModal(modalPersona);
});

btnNuevaVenta.addEventListener("click", () => {
  if (personas.length === 0) {
    alert("Primero debes registrar al menos una persona.");
    return;
  }
  limpiarFormularioVenta();
  abrirModal(modalVenta);
});

buscarPersonaInput.addEventListener("input", renderPersonas);
buscarVentaInput.addEventListener("input", renderVentas);
filtroPersonaVenta.addEventListener("change", renderVentas);

Array.from(document.querySelectorAll(".modal-close")).forEach((btn) => {
  btn.addEventListener("click", () => {
    const modalId = btn.getAttribute("data-close");
    const modal = document.getElementById(modalId);
    cerrarModal(modal);
  });
});

window.addEventListener("click", (e) => {
  if (e.target === modalPersona) cerrarModal(modalPersona);
  if (e.target === modalVenta) cerrarModal(modalVenta);
});

Array.from(document.querySelectorAll(".tab-btn")).forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;

    document.querySelectorAll(".tab-btn").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(`tab-${tab}`).classList.add("active");
  });
});

function exportarExcel(nombreArchivo, hojas) {
  const workbook = XLSX.utils.book_new();

  hojas.forEach((hoja) => {
    const worksheet = XLSX.utils.aoa_to_sheet(hoja.data);
    XLSX.utils.book_append_sheet(workbook, worksheet, hoja.nombre);
  });

  XLSX.writeFile(workbook, nombreArchivo);
}

btnExportarPersonas.addEventListener("click", () => {
  const data = [
    ["ID", "Nombre", "Teléfono", "Correo"],
    ...personas.map((persona) => [persona.id, persona.nombre, persona.telefono || "", persona.correo || ""]),
  ];

  exportarExcel("personas.xlsx", [{ nombre: "Personas", data }]);
});

btnExportarVentas.addEventListener("click", () => {
  const data = [
    ["ID Venta", "ID Persona", "Nombre", "Descripción", "Monto", "Fecha"],
    ...ventas.map((venta) => [
      venta.id,
      venta.personaId,
      obtenerNombrePersona(venta.personaId),
      venta.descripcion,
      Number(venta.monto || 0),
      venta.fecha,
    ]),
  ];

  exportarExcel("ventas.xlsx", [{ nombre: "Ventas", data }]);
});

btnExportarResumen.addEventListener("click", () => {
  const ranking = personas
    .map((persona) => {
      const ventasPersona = ventas.filter((venta) => venta.personaId === persona.id);
      const total = ventasPersona.reduce((acc, venta) => acc + Number(venta.monto || 0), 0);
      return [persona.nombre, ventasPersona.length, total];
    })
    .sort((a, b) => b[2] - a[2]);

  const resumen = [
    ["Nombre", "Cantidad de ventas", "Total vendido"],
    ...ranking,
  ];

  const general = [
    ["Indicador", "Valor"],
    ["Personas registradas", personas.length],
    ["Ventas registradas", ventas.length],
    ["Total vendido", ventas.reduce((acc, venta) => acc + Number(venta.monto || 0), 0)],
  ];

  exportarExcel("resumen_ventas.xlsx", [
    { nombre: "Ranking", data: resumen },
    { nombre: "Resumen general", data: general },
  ]);
});

(function iniciar() {
  cargarDatos();
  fechaVentaInput.value = hoy();
  renderTodo();
})();

window.editarPersona = editarPersona;
window.eliminarPersona = eliminarPersona;
window.editarVenta = editarVenta;
window.eliminarVenta = eliminarVenta;