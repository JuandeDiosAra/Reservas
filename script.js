// script.js - Gestión de Reservas para Actividades Culturales Universitarias

// Variables globales
let reservas = JSON.parse(localStorage.getItem('reservas')) || [];
let reservaEditando = null;
let reservaAEliminar = null;

// Elementos del DOM
const reservaForm = document.getElementById('reservaForm');
const tablaReservas = document.getElementById('tablaReservas');
const mensajeVacio = document.getElementById('mensajeVacio');
const btnCancelar = document.getElementById('btnCancelar');
const btnGuardar = document.getElementById('btnGuardar');
const btnConfirmarEliminar = document.getElementById('btnConfirmarEliminar');
const confirmarEliminarModal = new bootstrap.Modal(document.getElementById('confirmarEliminarModal'));

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    cargarReservas();
    establecerFechaMinima();
    
    // Event Listeners
    reservaForm.addEventListener('submit', procesarFormulario);
    btnCancelar.addEventListener('click', cancelarEdicion);
    btnConfirmarEliminar.addEventListener('click', confirmarEliminacion);
    
    // Validación en tiempo real para matrícula
    document.getElementById('matricula').addEventListener('input', validarMatricula);
});

/**
 * Establece la fecha mínima como la fecha actual en el campo de fecha
 */
function establecerFechaMinima() {
    const fechaInput = document.getElementById('fecha');
    const hoy = new Date().toISOString().split('T')[0];
    fechaInput.min = hoy;
}

/**
 * Valida el código de matrícula (8 caracteres alfanuméricos)
 * @returns {boolean} True si la matrícula es válida, false en caso contrario
 */
function validarMatricula() {
    const matriculaInput = document.getElementById('matricula');
    const matricula = matriculaInput.value.trim();
    
    // Expresión regular para validar 8 caracteres alfanuméricos
    const regex = /^[a-zA-Z0-9]{8}$/;
    
    if (regex.test(matricula)) {
        matriculaInput.classList.remove('is-invalid');
        return true;
    } else {
        matriculaInput.classList.add('is-invalid');
        return false;
    }
}

/**
 * Valida que la fecha sea actual o futura
 * @returns {boolean} True si la fecha es válida, false en caso contrario
 */
function validarFecha() {
    const fechaInput = document.getElementById('fecha');
    const fechaSeleccionada = new Date(fechaInput.value);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // Establece la hora a 00:00:00 para comparar solo la fecha
    
    if (fechaSeleccionada >= hoy) {
        fechaInput.classList.remove('is-invalid');
        return true;
    } else {
        fechaInput.classList.add('is-invalid');
        return false;
    }
}

/**
 * Valida todos los campos del formulario
 * @returns {boolean} True si todos los campos son válidos, false en caso contrario
 */
function validarFormulario() {
    let esValido = true;
    
    // Validar nombre
    const nombre = document.getElementById('nombre').value.trim();
    if (nombre === '') {
        document.getElementById('nombre').classList.add('is-invalid');
        esValido = false;
    } else {
        document.getElementById('nombre').classList.remove('is-invalid');
    }
    
    // Validar matrícula
    if (!validarMatricula()) {
        esValido = false;
    }
    
    // Validar actividad
    const actividad = document.getElementById('actividad').value;
    if (actividad === '' || actividad === null) {
        document.getElementById('actividad').classList.add('is-invalid');
        esValido = false;
    } else {
        document.getElementById('actividad').classList.remove('is-invalid');
    }
    
    // Validar fecha
    if (!validarFecha()) {
        esValido = false;
    }
    
    return esValido;
}

/**
 * Procesa el envío del formulario (crear o actualizar reserva)
 * @param {Event} e - Evento de envío del formulario
 */
function procesarFormulario(e) {
    e.preventDefault();
    
    if (!validarFormulario()) {
        return;
    }
    
    // Obtener valores del formulario
    const nombre = document.getElementById('nombre').value.trim();
    const matricula = document.getElementById('matricula').value.trim();
    const actividad = document.getElementById('actividad').value;
    const fecha = document.getElementById('fecha').value;
    
    if (reservaEditando !== null) {
        // Actualizar reserva existente
        actualizarReserva(reservaEditando, nombre, matricula, actividad, fecha);
    } else {
        // Crear nueva reserva
        crearReserva(nombre, matricula, actividad, fecha);
    }
    
    // Limpiar formulario
    limpiarFormulario();
}

/**
 * Crea una nueva reserva
 * @param {string} nombre - Nombre completo del estudiante
 * @param {string} matricula - Código de matrícula (8 caracteres alfanuméricos)
 * @param {string} actividad - Tipo de actividad cultural
 * @param {string} fecha - Fecha de la actividad
 */
function crearReserva(nombre, matricula, actividad, fecha) {
    const nuevaReserva = {
        id: Date.now(), // ID único basado en timestamp
        nombre,
        matricula,
        actividad,
        fecha
    };
    
    reservas.push(nuevaReserva);
    guardarReservas();
    cargarReservas();
    
    // Mostrar mensaje de éxito
    alert('Reserva registrada exitosamente.');
}

/**
 * Actualiza una reserva existente
 * @param {number} id - ID de la reserva a actualizar
 * @param {string} nombre - Nuevo nombre del estudiante
 * @param {string} matricula - Nueva matrícula
 * @param {string} actividad - Nueva actividad
 * @param {string} fecha - Nueva fecha
 */
function actualizarReserva(id, nombre, matricula, actividad, fecha) {
    const index = reservas.findIndex(reserva => reserva.id === id);
    
    if (index !== -1) {
        reservas[index] = {
            id,
            nombre,
            matricula,
            actividad,
            fecha
        };
        
        guardarReservas();
        cargarReservas();
        
        // Restaurar estado normal del formulario
        cancelarEdicion();
        
        // Mostrar mensaje de éxito
        alert('Reserva actualizada exitosamente.');
    }
}

/**
 * Prepara el formulario para editar una reserva
 * @param {number} id - ID de la reserva a editar
 */
function editarReserva(id) {
    const reserva = reservas.find(r => r.id === id);
    
    if (reserva) {
        // Llenar formulario con datos de la reserva
        document.getElementById('nombre').value = reserva.nombre;
        document.getElementById('matricula').value = reserva.matricula;
        document.getElementById('actividad').value = reserva.actividad;
        document.getElementById('fecha').value = reserva.fecha;
        
        // Cambiar estado del formulario a edición
        reservaEditando = id;
        btnGuardar.textContent = 'Actualizar Reserva';
        btnCancelar.style.display = 'block';
        
        // Validar campos después de cargar los datos
        validarFormulario();
    }
}

/**
 * Cancela la edición y restaura el formulario a su estado normal
 */
function cancelarEdicion() {
    reservaEditando = null;
    btnGuardar.textContent = 'Registrar Reserva';
    btnCancelar.style.display = 'none';
    limpiarFormulario();
}

/**
 * Prepara la eliminación de una reserva (muestra el modal de confirmación)
 * @param {number} id - ID de la reserva a eliminar
 */
function eliminarReserva(id) {
    reservaAEliminar = id;
    confirmarEliminarModal.show();
}

/**
 * Confirma y ejecuta la eliminación de una reserva
 */
function confirmarEliminacion() {
    if (reservaAEliminar !== null) {
        reservas = reservas.filter(reserva => reserva.id !== reservaAEliminar);
        guardarReservas();
        cargarReservas();
        reservaAEliminar = null;
        confirmarEliminarModal.hide();
        
        // Mostrar mensaje de éxito
        alert('Reserva eliminada exitosamente.');
    }
}

/**
 * Limpia el formulario y remueve las clases de validación
 */
function limpiarFormulario() {
    reservaForm.reset();
    // Remover clases de validación
    const inputs = reservaForm.querySelectorAll('.form-control, .form-select');
    inputs.forEach(input => {
        input.classList.remove('is-invalid');
    });
}

/**
 * Carga las reservas en la tabla
 */
function cargarReservas() {
    tablaReservas.innerHTML = '';
    
    if (reservas.length === 0) {
        mensajeVacio.style.display = 'block';
        return;
    }
    
    mensajeVacio.style.display = 'none';
    
    reservas.forEach(reserva => {
        const fila = document.createElement('tr');
        
        // Formatear fecha para mostrar
        const fechaObj = new Date(reserva.fecha);
        const fechaFormateada = fechaObj.toLocaleDateString('es-ES');
        
        fila.innerHTML = `
            <td>${reserva.nombre}</td>
            <td>${reserva.matricula}</td>
            <td>${reserva.actividad}</td>
            <td>${fechaFormateada}</td>
            <td>
                <button class="btn btn-sm btn-edit me-1" onclick="editarReserva(${reserva.id})">Editar</button>
                <button class="btn btn-sm btn-delete" onclick="eliminarReserva(${reserva.id})">Eliminar</button>
            </td>
        `;
        
        tablaReservas.appendChild(fila);
    });
}

/**
 * Guarda las reservas en el localStorage
 */
function guardarReservas() {
    localStorage.setItem('reservas', JSON.stringify(reservas));
}