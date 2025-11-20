// =======================================
// Lógica para la Alerta Personalizada
// =======================================

const alertaOverlay = document.getElementById('alerta-overlay');
const alertaHeader = document.getElementById('alerta-header');
const alertaIcon = document.getElementById('alerta-icon');
const alertaTitle = document.getElementById('alerta-title');
const alertaMessage = document.getElementById('alerta-message');
const alertaFooter = document.getElementById('alerta-footer'); 
const btnAlertaOk = document.getElementById('btn-alerta-ok'); // Botón de alerta simple/Confirmar
const btnAlertaCancel = document.getElementById('btn-alerta-cancel'); // Botón de cancelar

/**
 * Muestra la alerta personalizada.
 * @param {string} tipo - Tipo de alerta ('success', 'error', 'warning', 'info').
 * @param {string} titulo - Título de la alerta.
 * @param {string} mensaje - Mensaje principal de la alerta.
 * @param {object} [opciones] - Opciones para confirmación o callback simple.
 * @param {string} [opciones.confirmText] - Texto para el botón de confirmación (ej: 'Cerrar Sesión').
 * @param {function} [opciones.onConfirm] - Función a ejecutar al presionar el botón de confirmación.
 * @param {function} [opciones.callback] - Función para alertas simples.
 */
function mostrarAlerta(tipo, titulo, mensaje, opciones = {}) {
    if (!alertaOverlay) return; 

    // Limpiar clases y asignar contenido
    alertaHeader.className = 'alerta-header';
    alertaIcon.className = 'alerta-icon fas';
    alertaFooter.className = 'alerta-footer'; 

    alertaHeader.classList.add(tipo);
    alertaTitle.textContent = titulo;
    alertaMessage.textContent = mensaje;

    let iconoClase = '';
    switch (tipo) {
        case 'success': iconoClase = 'fa-check-circle'; break;
        case 'error': iconoClase = 'fa-times-circle'; break;
        case 'warning': iconoClase = 'fa-exclamation-triangle'; break;
        case 'info': iconoClase = 'fa-info-circle'; break;
        default: iconoClase = 'fa-exclamation-circle'; break;
    }
    alertaIcon.classList.add(iconoClase);

    // Determinar si es una Confirmación de doble botón
    const esConfirmacion = opciones.confirmText && opciones.onConfirm;

    if (esConfirmacion) {
        // Modo Confirmación (Doble Botón)
        alertaFooter.classList.add('confirmacion'); 
        btnAlertaOk.textContent = opciones.confirmText;
        btnAlertaOk.classList.remove('btn-alerta-ok');
        btnAlertaOk.classList.add('btn-alerta-confirmacion'); // Usar el estilo rojo
        
        btnAlertaCancel.style.display = 'inline-block';
        btnAlertaOk.style.display = 'inline-block';

        // Manejar Confirmar
        btnAlertaOk.onclick = function() {
            alertaOverlay.classList.remove('active');
            setTimeout(opciones.onConfirm, 300); // Ejecutar callback de confirmación
        };
        // Manejar Cancelar
        btnAlertaCancel.onclick = function() {
            alertaOverlay.classList.remove('active');
        };

    } else {
        // Modo Alerta Simple (Un Botón)
        btnAlertaOk.textContent = 'Aceptar';
        btnAlertaOk.classList.remove('btn-alerta-confirmacion');
        btnAlertaOk.classList.add('btn-alerta-ok'); // Usar el estilo verde/simple
        
        btnAlertaCancel.style.display = 'none';
        btnAlertaOk.style.display = 'inline-block';
        alertaFooter.classList.remove('confirmacion');

        // Manejar Aceptar (Alerta Simple)
        btnAlertaOk.onclick = function() {
            alertaOverlay.classList.remove('active');
            if (opciones.callback) setTimeout(opciones.callback, 300); // Ejecutar callback simple
        };
    }

    // Mostrar la alerta
    alertaOverlay.classList.add('active');
    
    // Cierre al hacer clic fuera del contenedor
    alertaOverlay.onclick = function(event) {
        if (event.target === alertaOverlay) {
            alertaOverlay.classList.remove('active');
        }
    }
}


// =======================================
// Lógica de Autenticación y Carga de Datos
// =======================================

const usuarioGuardado = localStorage.getItem('usuarioAgroSystem');
if (!usuarioGuardado) {
    window.location.href = '../../index.html';
}

document.addEventListener('DOMContentLoaded', function() {
    cargarDatosUsuario();
});

function cargarDatosUsuario() {
    const datosUsuario = JSON.parse(localStorage.getItem('datosUsuarioAgroSystem'));
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    if (datosUsuario) {
        let infoCompleta = datosUsuario;
        
        if (datosUsuario.rol !== 'admin') {
            const usuarioRegistrado = usuarios.find(u => u.usuario === datosUsuario.usuario);
            if (usuarioRegistrado) {
                infoCompleta = {
                    ...datosUsuario,
                    fechaRegistro: usuarioRegistrado.fechaRegistro
                };
            }
        }
        
        document.getElementById('nombreUsuario').textContent = infoCompleta.nombreCompleto;
        document.getElementById('rolUsuario').textContent = infoCompleta.rol === 'admin' ? 'Administrador' : capitalize(infoCompleta.rol);
        document.getElementById('nombreCompleto').textContent = infoCompleta.nombreCompleto;
        document.getElementById('usuario').textContent = infoCompleta.usuario;
        document.getElementById('cargo').textContent = infoCompleta.rol === 'admin' ? 'Administrador' : capitalize(infoCompleta.rol);
        document.getElementById('telefono').textContent = infoCompleta.telefono || 'No especificado';
        
        if (infoCompleta.fechaRegistro) {
            const fechaReg = new Date(infoCompleta.fechaRegistro);
            document.getElementById('fechaRegistro').textContent = formatearFecha(fechaReg);
        } else {
            document.getElementById('fechaRegistro').textContent = 'No disponible';
        }
        
        if (infoCompleta.fechaLogin) {
            const fechaLogin = new Date(infoCompleta.fechaLogin);
            document.getElementById('ultimoAcceso').textContent = formatearFechaHora(fechaLogin);
        } else {
            document.getElementById('ultimoAcceso').textContent = 'Ahora';
        }
    }
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function formatearFecha(fecha) {
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    return fecha.toLocaleDateString('es-ES', opciones);
}

function formatearFechaHora(fecha) {
    const opciones = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return fecha.toLocaleDateString('es-ES', opciones);
}

function volverHome() {
    window.location.href = './home.html';
}

// =======================================
// Función de Cerrar Sesión Modificada (Usa la Confirmación)
// =======================================

function cerrarSesion() {
    // Esto mostrará la alerta con encabezado rojo y doble botón.
    mostrarAlerta(
        'error', 
        'Cerrar Sesión', 
        '¿Estás seguro de que deseas cerrar la sesión actual de AGROSYSTEM?', 
        {
            confirmText: 'Cerrar Sesión', // El texto del botón de acción (rojo)
            onConfirm: () => {
                // Lógica que se ejecuta al presionar "Cerrar Sesión"
                localStorage.removeItem('usuarioAgroSystem');
                localStorage.removeItem('datosUsuarioAgroSystem');
                window.location.href = '../../index.html';
            }
        }
    );
}