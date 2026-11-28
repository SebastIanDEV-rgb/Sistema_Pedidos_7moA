// --- 0. ESTADO GLOBAL Y HELPERS ---
const API_URL = 'http://localhost/Sistema_Pedidos_7moA-main/API';
const $ = s => document.querySelector(s);
let carrito = JSON.parse(localStorage.getItem('carritoHamNurguesas')) || [];
let clienteActual = JSON.parse(localStorage.getItem('clienteHamNurguesas')) || null;

const guardarCarrito = () => {
    localStorage.setItem('carritoHamNurguesas', JSON.stringify(carrito));
    actualizarVistaCarrito();
};

// --- 1. LÓGICA DE SESIÓN / REGISTRO (sesion.html) ---
$('#formLogin')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cajaError = $('#mensajeError');
    const datos = {
        nombre: $('#nombre')?.value.trim() || '',
        apellido: $('#apellido')?.value.trim() || '',
        telefono: $('#telefono')?.value.trim() || '',
        direccion: $('#direccion')?.value.trim() || '',
        piso_dpto: $('#piso_dpto')?.value.trim() || '',
        barrio_zona: $('#barrio_zona')?.value.trim() || ''
    };

    if (!datos.nombre || !datos.apellido || !datos.telefono || !datos.direccion) {
        if (cajaError) { cajaError.textContent = 'Por favor, completá los campos obligatorios (*).'; cajaError.classList.remove('d-none'); }
        return;
    }
    cajaError?.classList.add('d-none');

    try {
        const lista = await (await fetch(`${API_URL}/clientes.php`)).json();
        const id_cliente = lista.reduce((max, c) => Math.max(max, +c.id_cliente || 0), 0) + 1;
        const nuevoCliente = { id_cliente, ...datos };

        const res = await fetch(`${API_URL}/clientes.php`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(nuevoCliente)
        });
        if (!res.ok) throw new Error();

        localStorage.setItem('clienteHamNurguesas', JSON.stringify(nuevoCliente));
        window.location.href = './index.html';
    } catch {
        if (cajaError) { cajaError.textContent = 'Error al conectar con el servidor para guardar tus datos.'; cajaError.classList.remove('d-none'); }
    }
});

// --- 2. INTERFAZ Y LÓGICA DEL CARRITO ---
const ruta = window.location.pathname;
const prefijoRuta = ruta.includes('/pags/') ? '../' : './';

if (!ruta.includes('sesion.html')) {
    $('header')?.insertAdjacentHTML('beforeend', `
        <div class="d-flex align-items-center gap-2">
            <a href="${prefijoRuta}sesion.html" class="btn btn-light btn-sm fw-bold">${clienteActual ? `Hola, ${clienteActual.nombre}` : 'Ingresar datos'}</a>
            <button id="btnAbrirCarrito" class="btn btn-light fw-bold position-relative">Carrito <span id="contadorCarrito" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">0</span></button>
        </div>
    `);

    document.body.insertAdjacentHTML('beforeend', `
        <div id="fondoCarrito" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:1040"></div>
        <div id="panelCarritoLateral" style="position:fixed;top:0;right:-400px;width:380px;max-width:90vw;height:100vh;background:#fff;box-shadow:-4px 0 15px rgba(0,0,0,.2);z-index:1050;transition:right .3s;display:flex;flex-direction:column;padding:20px">
            <div class="d-flex justify-content-between align-items-center border-bottom pb-2"><h4 class="m-0">Tu Pedido</h4><button id="btnCerrarCarrito" class="btn btn-sm btn-outline-secondary">✕</button></div>
            <div id="itemsCarrito" class="flex-grow-1 overflow-auto mt-3"></div>
            <div class="border-top pt-3">
                <select id="modalidadPedido" class="form-select form-select-sm mb-2"><option value="Delivery">Delivery (Bahía Blanca)</option><option value="Take Away">Retiro en local (Take Away)</option></select>
                <input type="text" id="notasCocina" class="form-control form-control-sm mb-2" placeholder="Aclaraciones para cocina (ej: sin cebolla)">
                <div class="d-flex justify-content-between fs-5 fw-bold mb-2"><span>Total:</span><span id="totalCarrito">$0</span></div>
                <button id="btnConfirmarPedido" class="btn btn-primary w-100 fw-bold">Confirmar Pedido</button>
                <button id="btnVaciarCarrito" class="btn btn-outline-danger btn-sm w-100 mt-2">Vaciar carrito</button>
            </div>
        </div>
    `);

    const toggleCarrito = abrir => { $('#panelCarritoLateral').style.right = abrir ? '0' : '-400px'; $('#fondoCarrito').style.display = abrir ? 'block' : 'none'; };
    $('#btnAbrirCarrito').onclick = () => toggleCarrito(true);
    $('#btnCerrarCarrito').onclick = $('#fondoCarrito').onclick = () => toggleCarrito(false);
    $('#btnVaciarCarrito').onclick = () => { carrito = []; guardarCarrito(); };
    $('#btnConfirmarPedido').onclick = confirmarPedido;
    actualizarVistaCarrito();
}

function actualizarVistaCarrito() {
    const cont = $('#itemsCarrito');
    if (!cont) return;
    $('#contadorCarrito').textContent = carrito.reduce((a, i) => a + i.cantidad, 0);
    $('#totalCarrito').textContent = `$${carrito.reduce((a, i) => a + i.precio_actual * i.cantidad, 0).toLocaleString('es-AR')}`;

    if (!carrito.length) return cont.innerHTML = '<p class="text-muted text-center mt-4">Tu carrito está vacío.</p>';

    cont.innerHTML = carrito.map((i, idx) => `
        <div class="d-flex justify-content-between align-items-center border-bottom py-2">
            <div style="max-width:60%"><strong>${i.nombre}</strong><div class="text-muted small">$${i.precio_actual} c/u</div></div>
            <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-outline-secondary" onclick="cambiarCant(${idx}, -1)">-</button>
                <strong>${i.cantidad}</strong>
                <button class="btn btn-sm btn-outline-secondary" onclick="cambiarCant(${idx}, 1)">+</button>
            </div>
        </div>
    `).join('');
}

window.cambiarCant = (idx, delta) => {
    carrito[idx].cantidad += delta;
    if (carrito[idx].cantidad <= 0) carrito.splice(idx, 1);
    guardarCarrito();
};

async function confirmarPedido() {
    if (!carrito.length) return alert('Agregá al menos un producto al carrito antes de pedir.');
    if (!clienteActual?.id_cliente) { alert('Antes de confirmar el pedido, necesitamos tus datos para el envío.'); return window.location.href = `${prefijoRuta}sesion.html`; }

    try {
        const res = await fetch(`${API_URL}/pedidos.php`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_cliente: clienteActual.id_cliente, direccion: clienteActual.direccion || 'Bahía Blanca',
                modalidad: $('#modalidadPedido').value, notas_cocina: $('#notasCocina').value.trim(),
                total: carrito.reduce((a, i) => a + i.precio_actual * i.cantidad, 0), productos: carrito
            })
        });
        const data = await res.json();
        if (!res.ok) return alert('Error al procesar el pedido: ' + (data.mensaje || 'Error desconocido'));

        alert(`¡Pedido #${data.id_pedido} confirmado con éxito! Gracias ${clienteActual.nombre}.`);
        carrito = []; guardarCarrito(); $('#btnCerrarCarrito').click();
    } catch { alert('No se pudo conectar con el servidor para registrar el pedido.'); }
}

// --- 3. MENÚ Y BUSCADOR ---
const filtros = ['Hamburguesas', 'pizzas', 'junior', 'diabetico', 'SINTACC'];
const filtroMenu = filtros.find(f => ruta.includes(`${f.toLowerCase()}.html`) || ruta.includes(`${f}.html`)) || 'todo';
let productosPagina = [];

function renderizarProductos(lista) {
    const cont = $('#listaProductos');
    if (!cont) return;
    if (!lista.length) return cont.innerHTML = '<p>No se encontraron productos que coincidan con tu búsqueda.</p>';

    cont.innerHTML = lista.map((p, i) => `
        <div class="card" style="width:18rem;float:left;margin:0 50px 50px 0;height:250px">
            <div class="card-body">
                <h5 class="card-title">${p.nombre || p.nmombre}</h5>
                <p class="card-text">${p.descripcion_corta}</p>
                <b><p>$${p.precio_actual}</p></b>
                <button type="button" class="btn btn-primary" onclick="agregarProd(${i}, this)">agregar</button>
            </div>
        </div>
    `).join('');
}

window.agregarProd = (i, btn) => {
    const p = productosPagina[i], id_producto = p.id_producto || p.id;
    const item = carrito.find(x => x.id_producto === id_producto);
    item ? item.cantidad++ : carrito.push({ id_producto, nombre: p.nombre || p.nmombre, precio_actual: +p.precio_actual, cantidad: 1 });
    guardarCarrito();
    btn.blur();
};

if ($('#listaProductos')) {
    fetch(`${API_URL}/productos.php`).then(r => r.json()).then(prods => {
        productosPagina = prods.filter(p => filtroMenu === 'todo' || [p.tipo_menu, p.categoria].some(v => (v || '').toLowerCase() === filtroMenu.toLowerCase()));
        renderizarProductos(productosPagina);
    }).catch(e => console.error('Error al conectar con la API:', e));
}

$('#buscador')?.addEventListener('input', e => {
    const txt = e.target.value.toLowerCase().trim();
    renderizarProductos(productosPagina.filter(p => `${p.nombre || p.nmombre} ${p.descripcion_corta}`.toLowerCase().includes(txt)));
});