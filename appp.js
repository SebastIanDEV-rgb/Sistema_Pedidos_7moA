// --- CONFIGURACIÓN GENERAL ---
const URL_API = window.location.pathname.includes('/pags/') ? '../API' : './API';
const MONTO_MINIMO_DELIVERY = 8000; // RF-03

let carrito = JSON.parse(localStorage.getItem('carritoHamNurguesas')) || [];
let clienteActual = JSON.parse(localStorage.getItem('clienteHamNurguesas')) || null;

// Variables para RF-05 (Propina)
let tipoPropina = 'ninguna';
let propinaLibreMonto = 0;

function guardarCarrito() {
    localStorage.setItem('carritoHamNurguesas', JSON.stringify(carrito));
    actualizarVistaCarrito();
}

// --- 1. INICIO DE SESIÓN Y REGISTRO (sesion.html) ---
const formLogin = document.getElementById('formLogin');
const formRegistro = document.getElementById('formRegistro');
const cajaError = document.getElementById('mensajeError');

function mostrarError(texto) {
    if (cajaError) {
        cajaError.textContent = texto;
        cajaError.classList.remove('d-none');
    }
}

if (formLogin) {
    formLogin.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        cajaError?.classList.add('d-none');

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        try {
            const respuesta = await fetch(URL_API + '/clientes.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accion: 'login',
                    email: email,
                    password: password
                })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                mostrarError(datos.mensaje || 'Error al iniciar sesión.');
                return;
            }

            // datos.cliente ya trae la direccion desde la base de datos
            localStorage.setItem('clienteHamNurguesas', JSON.stringify(datos.cliente));
            window.location.href = './index.html';

        } catch (error) {
            console.error(error);
            mostrarError('No se pudo conectar con el servidor.');
        }
    });
}

if (formRegistro) {
    formRegistro.addEventListener('submit', async function (evento) {
        evento.preventDefault();
        cajaError?.classList.add('d-none');

        const nuevoCliente = {
            accion: 'registro',
            email: document.getElementById('regEmail').value.trim(),
            password: document.getElementById('regPassword').value.trim(),
            nombre: document.getElementById('regNombre').value.trim(),
            apellido: document.getElementById('regApellido').value.trim(),
            telefono: document.getElementById('regTelefono').value.trim(),
            direccion: document.getElementById('regDireccion').value.trim(),
            piso_dpto: document.getElementById('regPiso').value.trim(),
            barrio_zona: document.getElementById('regBarrio').value.trim()
        };

        try {
            const respuesta = await fetch(URL_API + '/clientes.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nuevoCliente)
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                mostrarError(datos.mensaje || 'Error al crear la cuenta.');
                return;
            }

            localStorage.setItem('clienteHamNurguesas', JSON.stringify(datos.cliente));
            window.location.href = './index.html';

        } catch (error) {
            console.error(error);
            mostrarError('No se pudo conectar con el servidor.');
        }
    });
}

// --- 2. INTERFAZ: BOTONES HEADER, CARRITO, MIS PEDIDOS Y MI PERFIL ---
const rutaActual = window.location.pathname;
const prefijoRuta = rutaActual.includes('/pags/') ? '../' : './';

function iniciarInterfaz() {
    if (rutaActual.includes('sesion.html')) {
        return;
    }

    const header = document.querySelector('header');
    if (header) {
        const divBotones = document.createElement('div');
        divBotones.style.display = 'flex';
        divBotones.style.alignItems = 'center';
        divBotones.style.gap = '8px';

        let botonesUsuario = '';
        if (clienteActual) {
            botonesUsuario = `
                <button id="btnAbrirPerfil" class="btn btn-light btn-sm fw-bold">Mi Perfil</button>
                <button id="btnAbrirPedidos" class="btn btn-light btn-sm fw-bold">Mis Pedidos</button>
                <button id="btnCerrarSesion" class="btn btn-light btn-sm fw-bold">Salir</button>
            `;
        } else {
            botonesUsuario = `
                <a href="${prefijoRuta}sesion.html" class="btn btn-light btn-sm fw-bold">Iniciar Sesión</a>
            `;
        }

        divBotones.innerHTML = `
            ${botonesUsuario}
            <button id="btnAbrirCarrito" class="btn btn-light fw-bold position-relative">
                Carrito
                <span id="contadorCarrito" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">0</span>
            </button>
        `;
        header.appendChild(divBotones);

        const btnSalir = document.getElementById('btnCerrarSesion');
        if (btnSalir) {
            btnSalir.addEventListener('click', function () {
                localStorage.removeItem('clienteHamNurguesas');
                localStorage.removeItem('carritoHamNurguesas');
                window.location.reload();
            });
        }
    }

    // --- PANEL 1: CARRITO DE COMPRAS ---
    const direccionGuardada = (clienteActual && clienteActual.direccion) ? clienteActual.direccion : '';

    const panelCarrito = document.createElement('div');
    panelCarrito.id = 'panelCarritoLateral';
    panelCarrito.style.cssText = 'position:fixed; top:0; right:-430px; width:410px; max-width:92vw; height:100vh; background:#fff; box-shadow:-4px 0 15px rgba(0,0,0,0.2); z-index:1050; transition:right 0.3s; display:flex; flex-direction:column; padding:20px;';

    panelCarrito.innerHTML = `
        <div class="d-flex justify-content-between align-items-center border-bottom pb-2">
            <h4 class="m-0">Tu Pedido</h4>
            <button id="btnCerrarCarrito" class="btn btn-sm btn-outline-secondary">✕</button>
        </div>

        <div id="itemsCarrito" style="flex:1; overflow-y:auto; margin-top:10px;"></div>

        <div class="border-top pt-2">
            <label class="form-label small fw-bold mb-1">Modalidad de entrega:</label>
            <select id="modalidadPedido" class="form-select form-select-sm mb-1">
                <option value="Delivery">Delivery (Mínimo $${MONTO_MINIMO_DELIVERY})</option>
                <option value="Take Away">Retiro en local (Take Away)</option>
            </select>
            <div id="avisoMinimoDelivery" class="alert alert-warning py-1 px-2 small mb-2 d-none"></div>

            <!-- Dirección editable solo para este envío -->
            <div id="cajaDireccionEnvio" class="mb-2">
                <label class="form-label small fw-bold mb-1">Dirección de envío (podés cambiarla para este pedido):</label>
                <input type="text" id="direccionPedido" class="form-control form-control-sm" value="${direccionGuardada}" placeholder="Ej: Alsina 123">
            </div>

            <label class="form-label small fw-bold mb-1">Agregar propina:</label>
            <div class="btn-group btn-group-sm w-100 mb-2" role="group">
                <button type="button" class="btn btn-outline-secondary btn-propina active" data-tipo="ninguna">Sin</button>
                <button type="button" class="btn btn-outline-secondary btn-propina" data-tipo="5">5%</button>
                <button type="button" class="btn btn-outline-secondary btn-propina" data-tipo="10">10%</button>
                <button type="button" class="btn btn-outline-secondary btn-propina" data-tipo="15">15%</button>
                <button type="button" class="btn btn-outline-secondary btn-propina" data-tipo="libre">Otro $</button>
            </div>
            <input type="number" id="inputPropinaLibre" class="form-control form-control-sm mb-2 d-none" placeholder="Ingresá el monto de propina ($)" min="0">

            <input type="text" id="notasCocina" class="form-control form-control-sm mb-2" placeholder="Aclaraciones para cocina (ej: sin cebolla)">

            <div class="d-flex justify-content-between small">
                <span>Subtotal:</span>
                <span id="subtotalCarrito">$0</span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-1">
                <span>Propina:</span>
                <span id="propinaCarrito">$0</span>
            </div>
            <div class="d-flex justify-content-between fs-5 fw-bold mb-2">
                <span>Total:</span>
                <span id="totalCarrito">$0</span>
            </div>

            <button id="btnConfirmarPedido" class="btn btn-primary w-100 fw-bold">Confirmar Pedido</button>
            <button id="btnVaciarCarrito" class="btn btn-outline-danger btn-sm w-100 mt-1">Vaciar carrito</button>
        </div>
    `;
    document.body.appendChild(panelCarrito);

    // --- PANEL 2: MIS PEDIDOS (Con opción de Cancelar si está Pendiente) ---
    const panelPedidos = document.createElement('div');
    panelPedidos.id = 'panelMisPedidos';
    panelPedidos.style.cssText = 'position:fixed; top:0; right:-450px; width:430px; max-width:92vw; height:100vh; background:#fff; box-shadow:-4px 0 15px rgba(0,0,0,0.2); z-index:1050; transition:right 0.3s; display:flex; flex-direction:column; padding:20px;';

    panelPedidos.innerHTML = `
        <div class="d-flex justify-content-between align-items-center border-bottom pb-2">
            <h4 class="m-0">Mis Pedidos</h4>
            <button id="btnCerrarPedidos" class="btn btn-sm btn-outline-secondary">✕</button>
        </div>
        <div id="listaMisPedidos" style="flex:1; overflow-y:auto; margin-top:15px;">
            <p class="text-muted text-center">Cargando pedidos...</p>
        </div>
    `;
    document.body.appendChild(panelPedidos);

    // --- PANEL 3: MI PERFIL (ABM - Modificar datos del cliente) ---
    const panelPerfil = document.createElement('div');
    panelPerfil.id = 'panelMiPerfil';
    panelPerfil.style.cssText = 'position:fixed; top:0; right:-450px; width:430px; max-width:92vw; height:100vh; background:#fff; box-shadow:-4px 0 15px rgba(0,0,0,0.2); z-index:1050; transition:right 0.3s; display:flex; flex-direction:column; padding:20px;';

    if (clienteActual) {
        panelPerfil.innerHTML = `
            <div class="d-flex justify-content-between align-items-center border-bottom pb-2">
                <h4 class="m-0">Modificar Mis Datos</h4>
                <button id="btnCerrarPerfil" class="btn btn-sm btn-outline-secondary">✕</button>
            </div>
            <form id="formEditarPerfil" style="flex:1; overflow-y:auto; margin-top:15px;">
                <div class="mb-2">
                    <label class="form-label small fw-bold">Email (no editable)</label>
                    <input type="email" class="form-control form-control-sm" value="${clienteActual.email}" disabled>
                </div>
                <div class="mb-2">
                    <label class="form-label small fw-bold">Nombre *</label>
                    <input type="text" id="editNombre" class="form-control form-control-sm" value="${clienteActual.nombre || ''}" required>
                </div>
                <div class="mb-2">
                    <label class="form-label small fw-bold">Apellido *</label>
                    <input type="text" id="editApellido" class="form-control form-control-sm" value="${clienteActual.apellido || ''}" required>
                </div>
                <div class="mb-2">
                    <label class="form-label small fw-bold">Teléfono</label>
                    <input type="text" id="editTelefono" class="form-control form-control-sm" value="${clienteActual.telefono || ''}">
                </div>
                <div class="mb-2">
                    <label class="form-label small fw-bold">Dirección habitual *</label>
                    <input type="text" id="editDireccion" class="form-control form-control-sm" value="${clienteActual.direccion || ''}" required>
                </div>
                <div class="row mb-2">
                    <div class="col-6">
                        <label class="form-label small fw-bold">Piso / Dpto</label>
                        <input type="text" id="editPiso" class="form-control form-control-sm" value="${clienteActual.piso_dpto || ''}">
                    </div>
                    <div class="col-6">
                        <label class="form-label small fw-bold">Barrio / Zona</label>
                        <input type="text" id="editBarrio" class="form-control form-control-sm" value="${clienteActual.barrio_zona || ''}">
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-bold">Nueva contraseña (dejar vacío para no cambiar)</label>
                    <input type="password" id="editPassword" class="form-control form-control-sm" placeholder="••••••••">
                </div>
                <button type="submit" class="btn btn-primary w-100 fw-bold">Guardar Cambios</button>
            </form>
        `;
    }
    document.body.appendChild(panelPerfil);

    // Fondo oscuro compartido
    const fondoOscuro = document.createElement('div');
    fondoOscuro.id = 'fondoOscuro';
    fondoOscuro.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(0,0,0,0.4); z-index:1040;';
    document.body.appendChild(fondoOscuro);

    function cerrarTodosLosPaneles() {
        panelCarrito.style.right = '-430px';
        panelPedidos.style.right = '-450px';
        panelPerfil.style.right = '-450px';
        fondoOscuro.style.display = 'none';
    }

    document.getElementById('btnAbrirCarrito').addEventListener('click', function () {
        cerrarTodosLosPaneles();
        panelCarrito.style.right = '0';
        fondoOscuro.style.display = 'block';
    });

    const btnAbrirPedidos = document.getElementById('btnAbrirPedidos');
    if (btnAbrirPedidos) {
        btnAbrirPedidos.addEventListener('click', function () {
            cerrarTodosLosPaneles();
            panelPedidos.style.right = '0';
            fondoOscuro.style.display = 'block';
            cargarPedidosDelUsuario();
        });
    }

    const btnAbrirPerfil = document.getElementById('btnAbrirPerfil');
    if (btnAbrirPerfil) {
        btnAbrirPerfil.addEventListener('click', function () {
            cerrarTodosLosPaneles();
            panelPerfil.style.right = '0';
            fondoOscuro.style.display = 'block';
        });
    }

    document.getElementById('btnCerrarCarrito').addEventListener('click', cerrarTodosLosPaneles);
    document.getElementById('btnCerrarPedidos').addEventListener('click', cerrarTodosLosPaneles);
    document.getElementById('btnCerrarPerfil')?.addEventListener('click', cerrarTodosLosPaneles);
    fondoOscuro.addEventListener('click', cerrarTodosLosPaneles);

    // Guardar modificaciones de perfil del cliente
    const formEditarPerfil = document.getElementById('formEditarPerfil');
    if (formEditarPerfil) {
        formEditarPerfil.addEventListener('submit', async function (evento) {
            evento.preventDefault();

            const datosActualizados = {
                accion: 'modificar',
                email: clienteActual.email,
                nombre: document.getElementById('editNombre').value.trim(),
                apellido: document.getElementById('editApellido').value.trim(),
                telefono: document.getElementById('editTelefono').value.trim(),
                direccion: document.getElementById('editDireccion').value.trim(),
                piso_dpto: document.getElementById('editPiso').value.trim(),
                barrio_zona: document.getElementById('editBarrio').value.trim(),
                password: document.getElementById('editPassword').value.trim()
            };

            try {
                const respuesta = await fetch(URL_API + '/clientes.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(datosActualizados)
                });
                const resultado = await respuesta.json();

                if (respuesta.ok) {
                    clienteActual = resultado.cliente;
                    localStorage.setItem('clienteHamNurguesas', JSON.stringify(clienteActual));
                    // Actualizar también el campo de dirección del carrito
                    const inputDirCarrito = document.getElementById('direccionPedido');
                    if (inputDirCarrito) inputDirCarrito.value = clienteActual.direccion;

                    alert('¡Tus datos fueron actualizados con éxito!');
                    cerrarTodosLosPaneles();
                } else {
                    alert('Error: ' + (resultado.mensaje || 'No se pudieron guardar los cambios.'));
                }
            } catch (error) {
                console.error(error);
                alert('Error de conexión con el servidor.');
            }
        });
    }

    // Eventos RF-03 y RF-05
    document.getElementById('modalidadPedido').addEventListener('change', actualizarVistaCarrito);

    const botonesPropina = document.querySelectorAll('.btn-propina');
    const inputPropinaLibre = document.getElementById('inputPropinaLibre');

    botonesPropina.forEach(function (boton) {
        boton.addEventListener('click', function () {
            botonesPropina.forEach(b => b.classList.remove('active'));
            boton.classList.add('active');

            tipoPropina = boton.getAttribute('data-tipo');
            if (tipoPropina === 'libre') {
                inputPropinaLibre.classList.remove('d-none');
                inputPropinaLibre.focus();
            } else {
                inputPropinaLibre.classList.add('d-none');
            }
            actualizarVistaCarrito();
        });
    });

    inputPropinaLibre.addEventListener('input', function () {
        const valor = parseFloat(inputPropinaLibre.value);
        propinaLibreMonto = valor > 0 ? valor : 0;
        actualizarVistaCarrito();
    });

    document.getElementById('btnVaciarCarrito').addEventListener('click', function () {
        carrito = [];
        guardarCarrito();
    });
    document.getElementById('btnConfirmarPedido').addEventListener('click', confirmarPedido);

    actualizarVistaCarrito();
}

// --- 3. MIS PEDIDOS Y CANCELACIÓN DE PEDIDO PENDIENTE ---
async function cargarPedidosDelUsuario() {
    const contenedor = document.getElementById('listaMisPedidos');
    if (!contenedor || !clienteActual) return;

    contenedor.innerHTML = '<p class="text-muted text-center">Cargando tus pedidos...</p>';

    try {
        const respuesta = await fetch(URL_API + '/pedidos.php?email=' + encodeURIComponent(clienteActual.email));
        const pedidos = await respuesta.json();

        if (!pedidos || pedidos.length === 0) {
            contenedor.innerHTML = '<p class="text-muted text-center mt-4">Todavía no realizaste ningún pedido.</p>';
            return;
        }

        contenedor.innerHTML = '';
        for (let i = 0; i < pedidos.length; i++) {
            const ped = pedidos[i];

            let colorEstado = 'bg-secondary';
            if (ped.estado === 'Pendiente') colorEstado = 'bg-warning text-dark';
            else if (ped.estado === 'En Preparacion') colorEstado = 'bg-info text-dark';
            else if (ped.estado === 'Entregado') colorEstado = 'bg-success';
            else if (ped.estado === 'Cancelado') colorEstado = 'bg-danger';

            let listaProductosHtml = '';
            if (ped.productos && ped.productos.length > 0) {
                for (let j = 0; j < ped.productos.length; j++) {
                    listaProductosHtml += `<li>${ped.productos[j].cantidad}x ${ped.productos[j].nombre}</li>`;
                }
            }

            // Si el estado es 'Pendiente', mostramos el botón para cancelar
            const esPendiente = ped.estado.toLowerCase() === 'pendiente';
            const botonCancelarHtml = esPendiente
                ? `<button class="btn btn-outline-danger btn-sm w-100 mt-2 btn-cancelar-pedido">Cancelar Pedido</button>`
                : '';

            const tarjeta = document.createElement('div');
            tarjeta.className = 'card mb-3 shadow-sm';
            tarjeta.innerHTML = `
                <div class="card-body p-3">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <strong>Pedido #${ped.id_pedido}</strong>
                        <span class="badge ${colorEstado}">${ped.estado}</span>
                    </div>
                    <div class="small text-muted mb-2">
                        <div>Fecha: ${ped.fecha_hora_ingreso}</div>
                        <div>Modalidad: ${ped.modalidad} (${ped.direccion_calle_numero})</div>
                    </div>
                    <ul class="small mb-2 ps-3">
                        ${listaProductosHtml}
                    </ul>
                    <div class="d-flex justify-content-between border-top pt-2 fw-bold">
                        <span>Total:</span>
                        <span>$${parseFloat(ped.total).toLocaleString('es-AR')}</span>
                    </div>
                    ${botonCancelarHtml}
                </div>
            `;

            if (esPendiente) {
                tarjeta.querySelector('.btn-cancelar-pedido').addEventListener('click', function () {
                    cancelarPedido(ped.id_pedido);
                });
            }

            contenedor.appendChild(tarjeta);
        }

    } catch (error) {
        console.error(error);
        contenedor.innerHTML = '<p class="text-danger text-center">Error al cargar tus pedidos.</p>';
    }
}

async function cancelarPedido(idPedido) {
    const confirmar = confirm(`¿Seguro que querés cancelar el Pedido #${idPedido}?`);
    if (!confirmar) return;

    try {
        const respuesta = await fetch(URL_API + '/pedidos.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                accion: 'cancelar',
                id_pedido: idPedido,
                email: clienteActual.email
            })
        });

        const resultado = await respuesta.json();

        if (respuesta.ok) {
            alert(resultado.mensaje);
            cargarPedidosDelUsuario(); // Refresca la lista para mostrarlo como 'Cancelado'
        } else {
            alert('Error: ' + (resultado.mensaje || 'No se pudo cancelar el pedido.'));
        }
    } catch (error) {
        console.error(error);
        alert('Error al conectar con el servidor.');
    }
}

// --- 4. LÓGICA DEL CARRITO ---
function calcularMontos() {
    let subtotal = 0;
    for (let i = 0; i < carrito.length; i++) {
        subtotal += carrito[i].precio_actual * carrito[i].cantidad;
    }

    let propina = 0;
    if (tipoPropina === '5') propina = subtotal * 0.05;
    else if (tipoPropina === '10') propina = subtotal * 0.10;
    else if (tipoPropina === '15') propina = subtotal * 0.15;
    else if (tipoPropina === 'libre') propina = propinaLibreMonto;

    return {
        subtotal: subtotal,
        propina: Math.round(propina),
        total: subtotal + Math.round(propina)
    };
}

function agregarAlCarrito(producto) {
    const idProd = producto.id_producto || producto.id;
    let encontrado = false;

    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id_producto === idProd) {
            carrito[i].cantidad += 1;
            encontrado = true;
            break;
        }
    }

    if (!encontrado) {
        carrito.push({
            id_producto: idProd,
            nombre: producto.nombre || producto.nmombre,
            precio_actual: parseFloat(producto.precio_actual),
            cantidad: 1
        });
    }

    guardarCarrito();
}

function cambiarCantidad(indice, cambio) {
    carrito[indice].cantidad += cambio;
    if (carrito[indice].cantidad <= 0) {
        carrito.splice(indice, 1);
    }
    guardarCarrito();
}

function actualizarVistaCarrito() {
    const contenedorItems = document.getElementById('itemsCarrito');
    if (!contenedorItems) return;

    let totalUnidades = 0;
    for (let i = 0; i < carrito.length; i++) {
        totalUnidades += carrito[i].cantidad;
    }
    document.getElementById('contadorCarrito').textContent = totalUnidades;

    const montos = calcularMontos();
    document.getElementById('subtotalCarrito').textContent = '$' + montos.subtotal.toLocaleString('es-AR');
    document.getElementById('propinaCarrito').textContent = '$' + montos.propina.toLocaleString('es-AR');
    document.getElementById('totalCarrito').textContent = '$' + montos.total.toLocaleString('es-AR');

    // Validar RF-03: Mínimo de compra para Delivery
    const selectModalidad = document.getElementById('modalidadPedido');
    const opcionDelivery = selectModalidad.querySelector('option[value="Delivery"]');
    const avisoMinimo = document.getElementById('avisoMinimoDelivery');
    const cajaDireccion = document.getElementById('cajaDireccionEnvio');

    if (montos.subtotal < MONTO_MINIMO_DELIVERY) {
        const faltante = MONTO_MINIMO_DELIVERY - montos.subtotal;
        opcionDelivery.disabled = true;
        selectModalidad.value = 'Take Away';
        avisoMinimo.textContent = `Te faltan $${faltante.toLocaleString('es-AR')} de compra para habilitar el Delivery.`;
        avisoMinimo.classList.remove('d-none');
    } else {
        opcionDelivery.disabled = false;
        avisoMinimo.classList.add('d-none');
    }

    // Mostrar/ocultar campo de dirección según modalidad elegida
    if (selectModalidad.value === 'Delivery') {
        cajaDireccion.classList.remove('d-none');
    } else {
        cajaDireccion.classList.add('d-none');
    }

    if (carrito.length === 0) {
        contenedorItems.innerHTML = '<p class="text-muted text-center mt-4">Tu carrito está vacío.</p>';
        return;
    }

    contenedorItems.innerHTML = '';
    for (let i = 0; i < carrito.length; i++) {
        const item = carrito[i];
        const fila = document.createElement('div');
        fila.className = 'd-flex justify-content-between align-items-center border-bottom py-2';
        fila.innerHTML = `
            <div style="max-width:60%;">
                <strong>${item.nombre}</strong>
                <div class="text-muted small">$${item.precio_actual} c/u</div>
            </div>
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-outline-secondary btn-restar">-</button>
                <strong>${item.cantidad}</strong>
                <button class="btn btn-sm btn-outline-secondary btn-sumar">+</button>
            </div>
        `;

        fila.querySelector('.btn-restar').addEventListener('click', function () {
            cambiarCantidad(i, -1);
        });
        fila.querySelector('.btn-sumar').addEventListener('click', function () {
            cambiarCantidad(i, 1);
        });

        contenedorItems.appendChild(fila);
    }
}

async function confirmarPedido() {
    if (carrito.length === 0) {
        alert('Agregá al menos un producto al carrito antes de pedir.');
        return;
    }

    if (!clienteActual || !clienteActual.email) {
        alert('Tenés que iniciar sesión para realizar un pedido.');
        window.location.href = prefijoRuta + 'sesion.html';
        return;
    }

    const montos = calcularMontos();
    const modalidad = document.getElementById('modalidadPedido').value;

    if (modalidad === 'Delivery' && montos.subtotal < MONTO_MINIMO_DELIVERY) {
        alert('No alcanzás el monto mínimo de $' + MONTO_MINIMO_DELIVERY + ' para pedir por Delivery.');
        return;
    }

    // Tomamos la dirección escrita en el carrito (que arranca con la de la BD pero permite cambiarla para este envío)
    const direccionEnvio = document.getElementById('direccionPedido').value.trim();
    if (modalidad === 'Delivery' && direccionEnvio === '') {
        alert('Por favor, ingresá una dirección de envío.');
        return;
    }

    const datosPedido = {
        email: clienteActual.email,
        direccion: direccionEnvio,
        modalidad: modalidad,
        notas_cocina: document.getElementById('notasCocina').value.trim(),
        subtotal: montos.subtotal,
        propina: montos.propina,
        total: montos.total,
        productos: carrito
    };

    try {
        const respuesta = await fetch(URL_API + '/pedidos.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosPedido)
        });

        const resultado = await respuesta.json();

        if (respuesta.ok) {
            alert(`¡Pedido #${resultado.id_pedido} confirmado con éxito! Total: $${montos.total}`);
            carrito = [];
            // Restaurar la dirección habitual del cliente en el input del carrito para el próximo pedido
            document.getElementById('direccionPedido').value = clienteActual.direccion || '';
            guardarCarrito();
            document.getElementById('btnCerrarCarrito').click();
        } else {
            alert('Error: ' + (resultado.mensaje || 'No se pudo procesar el pedido.'));
        }
    } catch (error) {
        console.error(error);
        alert('No se pudo conectar con el servidor para registrar el pedido.');
    }
}

// --- 5. CARGA DE PRODUCTOS Y BUSCADOR ---
let filtroMenu = 'todo';
if (rutaActual.includes('hamburguesas.html')) filtroMenu = 'Hamburguesas';
else if (rutaActual.includes('pizzas.html')) filtroMenu = 'pizzas';
else if (rutaActual.includes('junior.html')) filtroMenu = 'junior';
else if (rutaActual.includes('diabetico.html')) filtroMenu = 'diabetico';
else if (rutaActual.includes('SINTACC.html')) filtroMenu = 'SINTACC';

const contenedorProductos = document.getElementById('listaProductos');
const buscador = document.getElementById('buscador');
let productosDeEstaPagina = [];

function renderizarProductos(lista) {
    if (!contenedorProductos) return;
    contenedorProductos.innerHTML = '';

    if (lista.length === 0) {
        contenedorProductos.innerHTML = '<p>No se encontraron productos que coincidan con tu búsqueda.</p>';
        return;
    }

    for (let i = 0; i < lista.length; i++) {
        const prod = lista[i];
        const nombreProd = prod.nombre || prod.nmombre;

        const div = document.createElement('div');
        div.innerHTML = `
            <div class="card" style="width: 18rem; float: left; margin-right: 50px; margin-bottom: 50px; height: 250px;">
                <div class="card-body">
                    <h5 class="card-title">${nombreProd}</h5>
                    <p class="card-text">${prod.descripcion_corta}</p>
                    <b><p>$${prod.precio_actual}</p></b>
                    <button type="button" class="btn btn-primary btn-agregar">agregar</button>
                </div>
            </div>
        `;

        const btnAgregar = div.querySelector('.btn-agregar');
        btnAgregar.addEventListener('click', function () {
            agregarAlCarrito(prod);
            btnAgregar.blur();
        });

        contenedorProductos.appendChild(div);
    }
}

if (contenedorProductos) {
    fetch(URL_API + '/productos.php')
        .then(res => res.json())
        .then(function (productos) {
            productosDeEstaPagina = productos.filter(function (prod) {
                if (filtroMenu === 'todo') return true;
                const tipo = (prod.tipo_menu || '').toLowerCase();
                const cat = (prod.categoria || '').toLowerCase();
                return tipo === filtroMenu.toLowerCase() || cat === filtroMenu.toLowerCase();
            });
            renderizarProductos(productosDeEstaPagina);
        })
        .catch(err => console.error('Error al conectar con la API:', err));
}

if (buscador) {
    buscador.addEventListener('input', function (evento) {
        const texto = evento.target.value.toLowerCase().trim();
        const filtrados = productosDeEstaPagina.filter(function (prod) {
            const nombre = (prod.nombre || prod.nmombre || '').toLowerCase();
            const desc = (prod.descripcion_corta || '').toLowerCase();
            return nombre.includes(texto) || desc.includes(texto);
        });
        renderizarProductos(filtrados);
    });
}

iniciarInterfaz();