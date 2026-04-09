// ===================== ESTADO GLOBAL =====================
let usuarioActual = null;
let usuarios = JSON.parse(localStorage.getItem('elr-usuarios') || '[]');
let carrito = [];
let metodoPago = 'tarjeta';
let tipoComentario = 'Reseña';
let estrellasSeleccionadas = 0;
let descuentoAplicado = 0;
const ENVIO = 8000;

// ===================== LIBROS =====================
const libros = [
  { id:1,  titulo:'Cien años de soledad', autor:'Gabriel García Márquez', año:1967, genero:'novela',          emoji:'📖', fondo:'#FDEEEC', precio:28000, estrellas:5, desc:'La obra maestra del realismo mágico latinoamericano.' },
  { id:2,  titulo:'El principito',         autor:'Antoine de Saint-Exupéry',año:1943,genero:'clasico',         emoji:'🌹', fondo:'#FFF8E1', precio:22000, estrellas:5, desc:'Una historia atemporal sobre la amistad, el amor y lo esencial de la vida.' },
  { id:3,  titulo:'Dune',                   autor:'Frank Herbert',           año:1965, genero:'ciencia-ficcion', emoji:'🏜️', fondo:'#FFF3E0', precio:35000, estrellas:5, desc:'La epopeya de ciencia ficción más grande jamás escrita.' },
  { id:4,  titulo:'1984',                   autor:'George Orwell',           año:1949, genero:'novela',          emoji:'👁️', fondo:'#E8EAF6', precio:26000, estrellas:5, desc:'Una distopía aterradoramente vigente sobre el control y la libertad.' },
  { id:5,  titulo:'Sapiens',                autor:'Yuval Noah Harari',       año:2011, genero:'historia',        emoji:'🦴', fondo:'#E8F5E9', precio:38000, estrellas:4, desc:'Un recorrido fascinante por la historia de la humanidad.' },
  { id:6,  titulo:'It',                     autor:'Stephen King',            año:1986, genero:'terror',          emoji:'🎈', fondo:'#FCE4EC', precio:42000, estrellas:4, desc:'El payaso Pennywise acecharà tus sueños para siempre.' },
  { id:7,  titulo:'Rayuela',                autor:'Julio Cortázar',          año:1963, genero:'novela',          emoji:'🎲', fondo:'#F3E5F5', precio:30000, estrellas:5, desc:'La novela experimental que cambió la literatura latinoamericana.' },
  { id:8,  titulo:'Fundación',              autor:'Isaac Asimov',            año:1951, genero:'ciencia-ficcion', emoji:'🚀', fondo:'#E3F2FD', precio:32000, estrellas:5, desc:'El comienzo de la saga más ambiciosa de la ciencia ficción.' },
  { id:9,  titulo:'Neruda: 20 poemas',      autor:'Pablo Neruda',            año:1924, genero:'poesia',          emoji:'🌊', fondo:'#E0F7FA', precio:18000, estrellas:5, desc:'Los versos de amor más hermosos escritos en español.' },
  { id:10, titulo:'El nombre de la rosa',   autor:'Umberto Eco',             año:1980, genero:'historia',        emoji:'🏰', fondo:'#FFF8E1', precio:34000, estrellas:4, desc:'Una novela de misterio ambientada en la Edad Media.' },
  { id:11, titulo:'El resplandor',          autor:'Stephen King',            año:1977, genero:'terror',          emoji:'🪓', fondo:'#FCE4EC', precio:31000, estrellas:5, desc:'El hotel Overlook te espera... si te atreves.' },
  { id:12, titulo:'Ficciones',              autor:'Jorge Luis Borges',       año:1944, genero:'clasico',         emoji:'🌀', fondo:'#F3E5F5', precio:24000, estrellas:5, desc:'Los laberintos literarios del maestro argentino.' },
];

const generoBadge = {
  'novela':'#7B1FA2',
  'ciencia-ficcion':'#1565C0',
  'historia':'#2E7D32',
  'terror':'#C62828',
  'poesia':'#00838F',
  'clasico':'#E65100'
};

// ===================== RENDERS =====================
function renderLibros(filtro='todos') {
  const grid = document.getElementById('libros-grid');
  const lista = filtro === 'todos' ? libros : libros.filter(l => l.genero === filtro);
  grid.innerHTML = lista.map(l => `
    <div class="libro-card" data-genero="${l.genero}">
      <div class="libro-portada" style="background:${l.fondo}">
        <span style="font-size:48px;">${l.emoji}</span>
        <span class="libro-badge-genero" style="background:${generoBadge[l.genero]}">${l.genero.replace('-',' ')}</span>
      </div>
      <div class="libro-info">
        <div class="libro-titulo">${l.titulo}</div>
        <div class="libro-autor">${l.autor}</div>
        <div class="libro-fecha">📅 ${l.año}</div>
        <div class="libro-estrellas">${'★'.repeat(l.estrellas)}${'☆'.repeat(5-l.estrellas)}</div>
        <div class="libro-footer">
          <span class="libro-precio">${formatPrecio(l.precio)}</span>
          <button class="btn-agregar ${enCarrito(l.id)?'en-carrito':''}" onclick="agregarAlCarrito(${l.id},this)">
            ${enCarrito(l.id)?'✓ Agregado':'+ Agregar'}
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderCarrito() {
  const lista = document.getElementById('carrito-items-lista');
  const badge = document.getElementById('carrito-badge-n');
  badge.textContent = carrito.length;
  if (carrito.length === 0) {
    lista.innerHTML = `<div class="carrito-vacio"><div class="icono">🛒</div><p>Tu carrito está vacío.</p><br><button class="btn-rojo" onclick="irA('catalogo')">Explorar libros</button></div>`;
  } else {
    lista.innerHTML = carrito.map(item => {
      const libro = libros.find(l => l.id === item.id);
      return `
        <div class="carrito-item">
          <div class="carrito-portada" style="background:${libro.fondo}">${libro.emoji}</div>
          <div class="carrito-info">
            <div class="carrito-titulo">${libro.titulo}</div>
            <div class="carrito-autor">${libro.autor}</div>
            <div class="qty-control">
              <button class="qty-btn" onclick="cambiarCantidad(${libro.id},-1)">−</button>
              <span class="qty-num">${item.cantidad}</span>
              <button class="qty-btn" onclick="cambiarCantidad(${libro.id},1)">+</button>
            </div>
          </div>
          <span class="carrito-precio">${formatPrecio(libro.precio * item.cantidad)}</span>
          <button class="btn-eliminar" onclick="eliminarDelCarrito(${libro.id})">×</button>
        </div>`;
    }).join('');
  }
  actualizarResumen();
}

function actualizarResumen() {
  const sub = carrito.reduce((s,i) => s + libros.find(l=>l.id===i.id).precio * i.cantidad, 0);
  const desc = descuentoAplicado;
  const total = sub + ENVIO - desc;
  ['', '2','3'].forEach(sfx => {
    const el = document.getElementById('contador-carrito'+sfx);
    if (el) el.textContent = carrito.reduce((s,i)=>s+i.cantidad,0);
  });
  setEl('resumen-subtotal', formatPrecio(sub));
  setEl('resumen-total', formatPrecio(total));
  setEl('envio-total', formatPrecio(total));
  setEl('pago-subtotal', formatPrecio(sub));
  setEl('pago-total', formatPrecio(total));
  if (desc > 0) {
    setEl('resumen-descuento', `−${formatPrecio(desc)}`);
    setEl('pago-desc-val', `−${formatPrecio(desc)}`);
    show('fila-descuento'); 
    show('pago-fila-desc');
  }
}

function renderResumenCheckout(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = carrito.map(item => {
    const libro = libros.find(l => l.id === item.id);
    return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--gris-borde);">
      <span style="font-size:24px;">${libro.emoji}</span>
      <div style="flex:1;"><div style="font-size:13px;font-weight:500;">${libro.titulo}</div><div style="font-size:11px;color:var(--gris-medio);">x${item.cantidad}</div></div>
      <span style="font-size:13px;font-weight:500;color:var(--rojo);">${formatPrecio(libro.precio*item.cantidad)}</span>
    </div>`;
  }).join('');
}

function renderComentarios() {
  const comentarios = JSON.parse(localStorage.getItem('elr-comentarios') || '[]');
  const lista = document.getElementById('lista-comentarios');
  document.getElementById('badge-com').textContent = comentarios.length + ' comentarios';
  if (comentarios.length === 0) {
    lista.innerHTML = `<p style="color:var(--gris-medio);text-align:center;padding:32px 0;">Sé el primero en comentar.</p>`;
    return;
  }
  const coloresTipo = { 'Reseña':'#E3F2FD','Sugerencia':'#FFF3E0','Pregunta':'#F3E5F5' };
  const textoTipo   = { 'Reseña':'#1565C0','Sugerencia':'#E65100','Pregunta':'#7B1FA2' };
  lista.innerHTML = [...comentarios].reverse().map(c => `
    <div class="comentario-card">
      <div class="com-cabeza">
        <div class="com-avatar">${c.usuario[0].toUpperCase()}</div>
        <div>
          <div class="com-nombre">${c.usuario}</div>
          <div class="com-meta">${c.fecha}${c.libro ? ' · sobre "'+c.libro+'"' : ''}</div>
        </div>
        <span class="com-tipo-badge" style="background:${coloresTipo[c.tipo]};color:${textoTipo[c.tipo]}">${c.tipo}</span>
      </div>
      ${c.estrellas ? `<div class="com-estrellas">${'★'.repeat(c.estrellas)}${'☆'.repeat(5-c.estrellas)}</div>` : ''}
      <div class="com-texto">"${c.texto}"</div>
    </div>
  `).join('');
}

// ===================== ACCIONES =====================
function switchTab(tab) {
  document.querySelectorAll('.login-tab').forEach((t,i) => t.classList.toggle('activo', (i===0&&tab==='login')||(i===1&&tab==='registro')));
  document.getElementById('form-login').classList.toggle('activo', tab==='login');
  document.getElementById('form-registro').classList.toggle('activo', tab==='registro');
}

function iniciarSesion() {
  const email = val('login-email');
  const pass  = val('login-pass');
  const usuario = usuarios.find(u => u.email === email && u.pass === pass);
  if (!usuario) { 
    show('error-login'); 
    return; 
  }
  hide('error-login');
  usuarioActual = usuario;
  document.getElementById('btn-usuario').textContent = usuario.nombre.split(' ')[0];
  irA('catalogo');
  renderLibros();
  mostrarToast(`¡Bienvenido/a, ${usuario.nombre.split(' ')[0]}! 👋`);
}

function registrar() {
  const nombre = val('reg-nombre');
  const email  = val('reg-email');
  const pass   = val('reg-pass');
  const errEl  = document.getElementById('error-registro');
  if (!nombre || !email || !pass) { 
    errEl.textContent='Completa todos los campos.'; 
    show('error-registro'); 
    return; 
  }
  if (pass.length < 6) { 
    errEl.textContent='La contraseña debe tener al menos 6 caracteres.'; 
    show('error-registro'); 
    return; 
  }
  if (usuarios.find(u => u.email === email)) { 
    errEl.textContent='Este correo ya está registrado.'; 
    show('error-registro'); 
    return; 
  }
  hide('error-registro');
  const nuevo = { nombre, email, pass };
  usuarios.push(nuevo);
  localStorage.setItem('elr-usuarios', JSON.stringify(usuarios));
  usuarioActual = nuevo;
  document.getElementById('btn-usuario').textContent = nombre.split(' ')[0];
  irA('catalogo');
  renderLibros();
  mostrarToast(`¡Cuenta creada! Bienvenido/a, ${nombre.split(' ')[0]} 🎉`);
}

function cerrarSesion() {
  usuarioActual = null;
  carrito = [];
  irA('login');
  mostrarToast('Sesión cerrada. ¡Hasta pronto!');
}

function irA(pantalla) {
  document.querySelectorAll('.pantalla').forEach(p => p.classList.remove('activa'));
  document.getElementById('pantalla-'+pantalla).classList.add('activa');
  window.scrollTo(0,0);
  if (pantalla === 'carrito') renderCarrito();
  if (pantalla === 'envio')  { renderResumenCheckout('envio-resumen-items'); actualizarResumen(); }
  if (pantalla === 'pago')   { renderResumenCheckout('pago-resumen-items'); actualizarResumen(); }
  if (pantalla === 'comentarios') renderComentarios();
}

function filtrar(btn, genero) {
  document.querySelectorAll('.filtro-chip').forEach(c => c.classList.remove('activo'));
  btn.classList.add('activo');
  renderLibros(genero);
}

function enCarrito(id) { 
  return carrito.some(i => i.id === id); 
}

function agregarAlCarrito(id, btn) {
  if (!enCarrito(id)) {
    carrito.push({ id, cantidad:1 });
    btn.textContent = '✓ Agregado';
    btn.classList.add('en-carrito');
    mostrarToast('Libro agregado al carrito 🛒');
  } else {
    irA('carrito');
  }
  actualizarResumen();
}

function cambiarCantidad(id, delta) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;
  item.cantidad = Math.max(1, item.cantidad + delta);
  renderCarrito();
}

function eliminarDelCarrito(id) {
  carrito = carrito.filter(i => i.id !== id);
  renderCarrito();
  renderLibros(document.querySelector('.filtro-chip.activo')?.dataset?.genero || 'todos');
  mostrarToast('Libro eliminado del carrito');
}

function aplicarCupon() {
  const c = val('cupon-input').trim().toUpperCase();
  if (c === 'LECTORVIP') { 
    descuentoAplicado = carrito.reduce((s,i)=>s+libros.find(l=>l.id===i.id).precio*i.cantidad,0)*0.10; 
    mostrarToast('¡Cupón aplicado! 10% de descuento 🎉'); 
  }
  else if (c === 'PRIMERACOMPRA') { 
    descuentoAplicado = 5000; 
    mostrarToast('¡Cupón aplicado! $5.000 de descuento 🎉'); 
  }
  else { 
    mostrarToast('Cupón no válido'); 
    return; 
  }
  actualizarResumen();
}

function irAPago() {
  const campos = ['env-nombre','env-telefono','env-direccion','env-ciudad'];
  for (const c of campos) { 
    if (!val(c)) { 
      mostrarToast('Por favor completa todos los campos obligatorios'); 
      return; 
    } 
  }
  irA('pago');
}

function selectPago(el, metodo) {
  document.querySelectorAll('.pay-opcion').forEach(o => o.classList.remove('seleccionado'));
  el.classList.add('seleccionado');
  metodoPago = metodo;
  document.getElementById('form-tarjeta').classList.toggle('visible', metodo === 'tarjeta');
}

function confirmarPago() {
  if (metodoPago === 'tarjeta') {
    if (!val('tar-numero') || !val('tar-vence') || !val('tar-cvv') || !val('tar-nombre')) {
      mostrarToast('Completa los datos de la tarjeta'); 
      return;
    }
  }
  const num = 'ELR-2025-' + Math.floor(Math.random()*9000+1000);
  const metodoLabel = { 
    tarjeta:'Tarjeta de crédito/débito', 
    pse:'PSE', 
    nequi:'Nequi/Daviplata', 
    contraentrega:'Contraentrega' 
  };
  const sub = carrito.reduce((s,i)=>s+libros.find(l=>l.id===i.id).precio*i.cantidad,0);
  const total = sub + ENVIO - descuentoAplicado;
  setEl('conf-numero', 'Pedido #' + num);
  setEl('conf-nombre', val('env-nombre'));
  setEl('conf-direccion', val('env-direccion'));
  setEl('conf-ciudad', val('env-ciudad'));
  setEl('conf-pago', metodoLabel[metodoPago]);
  setEl('conf-total', formatPrecio(total));
  document.getElementById('conf-libros').innerHTML = carrito.map(item => {
    const l = libros.find(b=>b.id===item.id);
    return `<div style="display:flex;gap:10px;align-items:center;background:var(--fondo);border-radius:8px;padding:10px;margin-bottom:8px;">
      <span style="font-size:24px;">${l.emoji}</span>
      <div><div style="font-size:13px;font-weight:500;">${l.titulo}</div><div style="font-size:12px;color:var(--gris-medio);">${l.autor} · x${item.cantidad}</div></div>
      <span style="margin-left:auto;color:var(--rojo);font-weight:500;">${formatPrecio(l.precio*item.cantidad)}</span>
    </div>`;
  }).join('');
  irA('confirmacion');
}

function nuevaCompra() {
  carrito = [];
  descuentoAplicado = 0;
  irA('catalogo');
  renderLibros();
  actualizarResumen();
}

function selectTipo(btn, tipo) {
  document.querySelectorAll('.tipo-btn').forEach(b => b.classList.remove('activo'));
  btn.classList.add('activo');
  tipoComentario = tipo;
  document.getElementById('estrellas-selector').style.display = tipo === 'Reseña' ? 'flex' : 'none';
}

function setEstrellas(n) {
  estrellasSeleccionadas = n;
  document.querySelectorAll('.estrella-sel').forEach((s,i) => s.classList.toggle('llena', i < n));
}

function publicarComentario() {
  const texto = val('com-texto');
  if (!texto) { 
    mostrarToast('Escribe algo antes de publicar'); 
    return; 
  }
  const comentarios = JSON.parse(localStorage.getItem('elr-comentarios') || '[]');
  comentarios.push({
    usuario: usuarioActual ? usuarioActual.nombre : 'Anónimo',
    texto, 
    tipo: tipoComentario,
    libro: val('com-libro'),
    estrellas: tipoComentario === 'Reseña' ? estrellasSeleccionadas : 0,
    fecha: new Date().toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'})
  });
  localStorage.setItem('elr-comentarios', JSON.stringify(comentarios));
  document.getElementById('com-texto').value = '';
  document.getElementById('com-libro').value = '';
  estrellasSeleccionadas = 0;
  setEstrellas(0);
  renderComentarios();
  mostrarToast('¡Comentario publicado! Gracias 💬');
}

// ===================== UTILS =====================
function formatPrecio(n) { 
  return '$' + n.toLocaleString('es-CO'); 
}

function val(id) { 
  return document.getElementById(id)?.value?.trim() || ''; 
}

function setEl(id, txt) { 
  const e = document.getElementById(id); 
  if(e) e.textContent = txt; 
}

function show(id) { 
  const e = document.getElementById(id); 
  if(e) e.style.display='block'; 
}

function hide(id) { 
  const e = document.getElementById(id); 
  if(e) e.style.display='none'; 
}

function mostrarToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; 
  t.classList.add('visible');
  setTimeout(() => t.classList.remove('visible'), 3000);
}

// Formato automático número de tarjeta
document.addEventListener('input', e => {
  if (e.target.id === 'tar-numero') {
    let v = e.target.value.replace(/\D/g,'').substring(0,16);
    e.target.value = v.replace(/(.{4})/g,'$1 ').trim();
  }
  if (e.target.id === 'tar-vence') {
    let v = e.target.value.replace(/\D/g,'').substring(0,4);
    if (v.length >= 2) v = v.substring(0,2) + '/' + v.substring(2);
    e.target.value = v;
  }
});

// Agregar comentarios de muestra al inicio
if (!localStorage.getItem('elr-comentarios')) {
  localStorage.setItem('elr-comentarios', JSON.stringify([
    { usuario:'Valentina R.', texto:'Cien años de soledad me dejó sin palabras. Una obra maestra absoluta.', tipo:'Reseña', libro:'Cien años de soledad', estrellas:5, fecha:'15 de marzo de 2025' },
    { usuario:'Sebastián M.', texto:'¿Podrían agregar más libros de ciencia ficción reciente? Me encantaría ver a Liu Cixin.', tipo:'Sugerencia', libro:'', estrellas:0, fecha:'22 de marzo de 2025' },
    { usuario:'Camila P.', texto:'El envío llegó rapidísimo y los libros en perfectas condiciones. ¡Volveré a comprar!', tipo:'Reseña', libro:'Dune', estrellas:5, fecha:'1 de abril de 2025' },
  ]));
}

// Init
renderLibros();