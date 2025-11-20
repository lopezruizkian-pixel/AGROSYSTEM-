// Arreglo para almacenar tratamientos
let tratamientos = [];

// Selección de elementos
const modal = document.getElementById('modalAgregarTratamiento');
const btnGuardar = document.getElementById('btnGuardarTratamiento');
const btnCerrarModal = document.getElementById('btnCerrarModal');
const btnAgregar = document.querySelector('.btn-agregar');
const tablaTratamientos = document.querySelector('.tabla-animales');
const inputNumArete = document.getElementById('numArete');
const inputNombreTratamiento = document.getElementById('nombreTratamiento');
const inputFechaInicio = document.getElementById('fechaInicio');
const inputFechaFin = document.getElementById('fechaFin');
const inputEnfermedad = document.getElementById('enfermedad');
const inputMedicamentos = document.getElementById('medicamentos');
const inputDosis = document.getElementById('dosis');
const selectVia = document.getElementById('via');
const inputFrecuencia = document.getElementById('frecuencia');
const inputDuracion = document.getElementById('duracion');
const inputVeterinario = document.getElementById('veterinario');
const selectEstado = document.getElementById('estado');
const inputObservaciones = document.getElementById('observaciones');
const buscador = document.querySelector('.buscador input');

// Modal de visualización
const modalVisualizar = document.getElementById('modalVisualizarTratamiento');
const contenidoTratamiento = document.getElementById('contenidoTratamiento');
const btnCerrarVisualizar = document.getElementById('btnCerrarVisualizar');

let editIndex = null;
let tratamientoAEliminar = null;

// ========== SISTEMA DE ALERTAS PERSONALIZADAS ==========
function mostrarAlerta(mensaje, tipo = 'info') {
  // Crear overlay si no existe
  let alertaOverlay = document.getElementById('alertaOverlay');
  if (!alertaOverlay) {
    alertaOverlay = document.createElement('div');
    alertaOverlay.id = 'alertaOverlay';
    alertaOverlay.className = 'alerta-overlay';
    document.body.appendChild(alertaOverlay);
  }

  // Configurar iconos y títulos según el tipo
  const configuracion = {
    error: { icono: 'fa-exclamation-circle', titulo: 'Error', color: '#dc3545' },
    success: { icono: 'fa-check-circle', titulo: 'Éxito', color: '#28a745' },
    warning: { icono: 'fa-exclamation-circle', titulo: 'Error', color: '#ffc107' },
    info: { icono: 'fa-info-circle', titulo: 'Información', color: '#17a2b8' }
  };

  const config = configuracion[tipo] || configuracion.info;

  // Crear contenido de la alerta
  alertaOverlay.innerHTML = `
    <div class="alerta-container">
      <div class="alerta-header ${tipo}">
        <i class="fas ${config.icono} alerta-icon"></i>
        <h3 class="alerta-title">${config.titulo}</h3>
      </div>
      <div class="alerta-body">
        <p class="alerta-message">${mensaje}</p>
      </div>
      <div class="alerta-footer">
        <button class="btn-alerta-ok" onclick="cerrarAlerta()">
          <i class="fas fa-check"></i> Aceptar
        </button>
      </div>
    </div>
  `;

  // Mostrar alerta
  alertaOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Cerrar con ESC
  const cerrarConEsc = (e) => {
    if (e.key === 'Escape') {
      cerrarAlerta();
      document.removeEventListener('keydown', cerrarConEsc);
    }
  };
  document.addEventListener('keydown', cerrarConEsc);

  // Cerrar al hacer clic fuera
  alertaOverlay.onclick = (e) => {
    if (e.target === alertaOverlay) {
      cerrarAlerta();
    }
  };
}

function cerrarAlerta() {
  const alertaOverlay = document.getElementById('alertaOverlay');
  if (alertaOverlay) {
    alertaOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
}

// ========== MODAL DE CONFIRMACIÓN DE ELIMINACIÓN ==========
const modalEliminar = document.createElement('div');
modalEliminar.id = 'modalEliminarTratamiento';
modalEliminar.classList.add('modal-overlay');
modalEliminar.innerHTML = `
  <div class="modal-container">
    <div class="modal-header-custom">
      <h2 class="modal-title-custom">
        <i class="fas fa-trash-alt"></i> Eliminar Tratamiento
      </h2>
      <button onclick="cerrarModalEliminar()" class="btn-close-custom">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="modal-body-custom">
      <div class="modal-icon-warning" style="background-color: #f8d7da;">
        <i class="fas fa-exclamation-triangle" style="color: #721c24;"></i>
      </div>
      <p class="modal-message">¿Estás seguro de eliminar este tratamiento?</p>
      <p class="modal-submessage" id="mensajeEliminarTratamiento">Esta acción no se puede deshacer.</p>
    </div>
    <div class="modal-footer-custom">
      <button onclick="cerrarModalEliminar()" class="btn-modal-cancelar">
        <i class="fas fa-times"></i> Cancelar
      </button>
      <button onclick="confirmarEliminarTratamiento()" class="btn-modal-confirmar">
        <i class="fas fa-trash-alt"></i> Eliminar
      </button>
    </div>
  </div>
`;
document.body.appendChild(modalEliminar);

// Abrir modal de agregar/editar
btnAgregar.addEventListener('click', () => {
  limpiarModal();
  modal.style.display = 'flex';
});

// Cerrar modal de agregar/editar
btnCerrarModal.addEventListener('click', () => modal.style.display = 'none');
window.addEventListener('click', (e) => {
  if (e.target === modal) modal.style.display = 'none';
});

// Cerrar modal de visualizar
btnCerrarVisualizar.addEventListener('click', () => modalVisualizar.style.display = 'none');
window.addEventListener('click', (e) => {
  if (e.target === modalVisualizar) modalVisualizar.style.display = 'none';
});

// Limpiar modal
function limpiarModal() {
  inputNumArete.value = '';
  inputNombreTratamiento.value = '';
  inputFechaInicio.value = '';
  inputFechaFin.value = '';
  inputEnfermedad.value = '';
  inputMedicamentos.value = '';
  inputDosis.value = '';
  selectVia.value = 'Oral';
  inputFrecuencia.value = '';
  inputDuracion.value = '';
  inputVeterinario.value = '';
  selectEstado.value = 'En curso';
  inputObservaciones.value = '';
  editIndex = null;
}

// Guardar tratamiento (agregar o editar)
btnGuardar.addEventListener('click', () => {
  const numArete = inputNumArete.value.trim();
  const nombreTratamiento = inputNombreTratamiento.value.trim();
  const fechaInicio = inputFechaInicio.value.trim();
  const fechaFin = inputFechaFin.value.trim();
  const enfermedad = inputEnfermedad.value.trim();
  const medicamentos = inputMedicamentos.value.trim();
  const dosis = inputDosis.value.trim();
  const via = selectVia.value;
  const frecuencia = inputFrecuencia.value.trim();
  const duracion = inputDuracion.value.trim();
  const veterinario = inputVeterinario.value.trim();
  const estado = selectEstado.value;
  const observaciones = inputObservaciones.value.trim();

  // Validación con alerta personalizada
  const camposFaltantes = [];
  if (!numArete) camposFaltantes.push('Animal (Num. Arete)');
  if (!nombreTratamiento) camposFaltantes.push('Nombre del Tratamiento');
  if (!fechaInicio) camposFaltantes.push('Fecha de Inicio');
  if (!enfermedad) camposFaltantes.push('Enfermedad/Condición');

  if (camposFaltantes.length > 0) {
    const mensaje = camposFaltantes.length === 1 
      ? `Por favor complete el campo obligatorio: ${camposFaltantes[0]}.`
      : `Por favor complete los siguientes campos obligatorios: ${camposFaltantes.join(', ')}.`;
    mostrarAlerta(mensaje, 'warning');
    return;
  }

  const tratamientoData = {
    numArete,
    nombreTratamiento,
    fechaInicio,
    fechaFin,
    enfermedad,
    medicamentos,
    dosis,
    via,
    frecuencia,
    duracion,
    veterinario,
    estado,
    observaciones
  };

  if (editIndex !== null) {
    tratamientos[editIndex] = tratamientoData;
    mostrarAlerta('Tratamiento actualizado correctamente.', 'success');
  } else {
    tratamientos.push(tratamientoData);
    mostrarAlerta('Tratamiento agregado correctamente.', 'success');
  }

  modal.style.display = 'none';
  renderizarTratamientos();
});

// Funciones del modal de eliminar
function abrirModalEliminar(tratamiento) {
  tratamientoAEliminar = tratamiento;
  document.getElementById('mensajeEliminarTratamiento').textContent = 
    `Se eliminará el tratamiento "${tratamiento.nombreTratamiento}" del animal ${tratamiento.numArete}. Esta acción no se puede deshacer.`;
  document.getElementById('modalEliminarTratamiento').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function cerrarModalEliminar() {
  document.getElementById('modalEliminarTratamiento').classList.remove('active');
  document.body.style.overflow = 'auto';
  tratamientoAEliminar = null;
}

function confirmarEliminarTratamiento() {
  if (tratamientoAEliminar) {
    const globalIndex = tratamientos.indexOf(tratamientoAEliminar);
    tratamientos.splice(globalIndex, 1);
    renderizarTratamientos();
    cerrarModalEliminar();
    mostrarAlerta('Tratamiento eliminado correctamente.', 'success');
  }
}

// Renderizar tratamientos en la tabla
function renderizarTratamientos(lista = tratamientos) {
  tablaTratamientos.innerHTML = '';

  if (lista.length === 0) {
    tablaTratamientos.innerHTML = '<p>No hay tratamientos registrados.</p>';
    return;
  }

  const tabla = document.createElement('table');
  tabla.innerHTML = `
    <thead>
      <tr>
        <th>Num. Arete</th>
        <th>Tratamiento</th>
        <th>Enfermedad</th>
        <th>Fecha Inicio</th>
        <th>Estado</th>
        <th>Acciones</th>
      </tr>
    </thead>
    <tbody></tbody>
  `;
  const tbody = tabla.querySelector('tbody');

  lista.forEach((tratamiento) => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${tratamiento.numArete}</td>
      <td>${tratamiento.nombreTratamiento}</td>
      <td>${tratamiento.enfermedad}</td>
      <td>${tratamiento.fechaInicio}</td>
      <td>${tratamiento.estado}</td>
      <td>
        <button class="btn-ver" title="Ver detalles">👁️</button>
        <button class="btn-editar" title="Editar">✏️</button>
        <button class="btn-eliminar" title="Eliminar">🗑️</button>
      </td>
    `;

    // Visualizar detalle completo
    fila.querySelector('.btn-ver').addEventListener('click', () => {
      contenidoTratamiento.innerHTML = `
      <div class="detalle-item">
        <strong>Animal (Num. Arete):</strong> 
        <p>${tratamiento.numArete}</p>
        <strong>Nombre del Tratamiento:</strong>
        <p> ${tratamiento.nombreTratamiento}</p>
        <strong>Fecha de Inicio:</strong> 
        <p>${tratamiento.fechaInicio}</p>
        <strong>Fecha de Fin:</strong> 
        <p>${tratamiento.fechaFin || 'N/A'}</p>
        <strong>Enfermedad/Condición:</strong> 
        <p>${tratamiento.enfermedad}</p>
        <strong>Medicamentos:</strong> 
        <p>${tratamiento.medicamentos || 'N/A'}</p>
        <strong>Dosis:</strong>
        <p> ${tratamiento.dosis || 'N/A'}</p>
        <strong>Vía de Administración:</strong>
        <p> ${tratamiento.via}</p>
        <strong>Frecuencia:</strong> 
        <p>${tratamiento.frecuencia || 'N/A'}</p>
        <strong>Duración:</strong> 
        <p>${tratamiento.duracion || 'N/A'}</p>
        <strong>Veterinario:</strong> 
        <p>${tratamiento.veterinario || 'N/A'}</p>
        <strong>Estado:</strong> 
        <p>${tratamiento.estado}</p>
        <strong>Observaciones:</strong>
        <p> ${tratamiento.observaciones || 'N/A'}</p>
        </div>
      `;
      modalVisualizar.style.display = 'flex';
    });

    // Editar
    fila.querySelector('.btn-editar').addEventListener('click', () => {
      inputNumArete.value = tratamiento.numArete;
      inputNombreTratamiento.value = tratamiento.nombreTratamiento;
      inputFechaInicio.value = tratamiento.fechaInicio;
      inputFechaFin.value = tratamiento.fechaFin;
      inputEnfermedad.value = tratamiento.enfermedad;
      inputMedicamentos.value = tratamiento.medicamentos;
      inputDosis.value = tratamiento.dosis;
      selectVia.value = tratamiento.via;
      inputFrecuencia.value = tratamiento.frecuencia;
      inputDuracion.value = tratamiento.duracion;
      inputVeterinario.value = tratamiento.veterinario;
      selectEstado.value = tratamiento.estado;
      inputObservaciones.value = tratamiento.observaciones;
      editIndex = tratamientos.indexOf(tratamiento);
      modal.style.display = 'flex';
    });

    // Eliminar con modal
    fila.querySelector('.btn-eliminar').addEventListener('click', () => {
      abrirModalEliminar(tratamiento);
    });

    tbody.appendChild(fila);
  });

  tablaTratamientos.appendChild(tabla);
}

// Buscar tratamientos
buscador.addEventListener('input', () => {
  const texto = buscador.value.toLowerCase();
  const resultados = tratamientos.filter(t =>
    t.numArete.toLowerCase().includes(texto) ||
    t.nombreTratamiento.toLowerCase().includes(texto) ||
    t.enfermedad.toLowerCase().includes(texto)
  );
  renderizarTratamientos(resultados);
});

// Cerrar modal con ESC o click fuera
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modalElim = document.getElementById('modalEliminarTratamiento');
    if (modalElim && modalElim.classList.contains('active')) {
      cerrarModalEliminar();
    }
  }
});

window.addEventListener('click', (e) => {
  const modalElim = document.getElementById('modalEliminarTratamiento');
  if (e.target === modalElim) {
    cerrarModalEliminar();
  }
});

// Inicializar tabla
renderizarTratamientos();