let novena = null;
let diaActual = 1;

/* ---------- PORTADA ---------- */
document.getElementById('btn-comenzar').addEventListener('click', () => {
  const portada = document.getElementById('portada');
  const app = document.getElementById('app');
  portada.classList.add('salir');
  app.classList.remove('oculto');
  setTimeout(() => portada.remove(), 650);
});

document.getElementById('btn-volver').addEventListener('click', () => {
  location.reload();
});

/* ---------- DÍA ACTUAL SEGÚN FECHA ---------- */
function diaPorFecha() {
  const hoy = new Date();
  const mes = hoy.getMonth() + 1;
  const dia = hoy.getDate();
  if (mes === 12 && dia >= 16 && dia <= 24) return dia - 15;
  return 1;
}

/* ---------- CARGA INICIAL ---------- */
fetch('data/novena.json')
  .then(r => r.json())
  .then(data => {
    novena = data;
    diaActual = diaPorFecha();
    iniciarTabs();
    renderSelector();
    renderDia(diaActual);
    renderOraciones();
    renderVillancicos();
    marcarDiaActual();
  });

/* ---------- TABS ---------- */
function iniciarTabs() {
  document.querySelectorAll('#tabs button').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('#tabs button').forEach(b => b.classList.remove('activo'));
      btn.classList.add('activo');
      document.querySelectorAll('main section').forEach(s => s.classList.add('oculto'));
      document.getElementById('tab-' + btn.dataset.tab).classList.remove('oculto');
    };
  });
}

/* ---------- NOVENA POR DÍAS ---------- */
function renderSelector() {
  const nav = document.getElementById('selector-dias');
  nav.innerHTML = '';
  novena.dias.forEach(d => {
    const btn = document.createElement('button');
    btn.textContent = `Día ${d.dia}`;
    if (d.dia === diaActual) btn.classList.add('activo');
    btn.onclick = () => { diaActual = d.dia; renderDia(d.dia); renderSelector(); };
    nav.appendChild(btn);
  });
}

function renderDia(n) {
  const dia = novena.dias.find(d => d.dia === n);
  const cont = document.getElementById('contenido');
  const o = novena.oraciones_fijas;

  cont.innerHTML = `
    <h2>Día ${dia.dia} · ${dia.fecha}</h2>
    <h3>${dia.titulo}</h3>

    <div class="paso"><h3>✝️ Saludo trinitario</h3><p>${o.saludo_trinitario}</p></div>
    <div class="paso"><h3>🙏 Oración para todos los días</h3><p>${o.oracion_todos_los_dias}</p></div>
    <div class="paso"><h3>👨‍🦱 Oración a San José</h3><p>${o.oracion_san_jose}</p></div>
    <div class="paso"><h3>👩 Oración a la Santísima Virgen</h3><p>${o.oracion_virgen}</p></div>

    <div class="paso"><h3>📖 Iluminación bíblica del día</h3>
      <p><strong>${dia.iluminacion.cita}</strong></p>
      <p>${dia.iluminacion.texto}</p>
    </div>

    <div class="paso"><h3>💭 Consideración del día</h3><p>${dia.reflexion}</p></div>

    <div class="signo">
      <h3>✨ Signo: ${dia.signo.nombre}</h3>
      <p>${dia.signo.descripcion}</p>
      <div id="juego"></div>
    </div>

    <details><summary>🎶 Gozos</summary>
      ${o.gozos.map(g => `<p>${g}</p>`).join('')}
    </details>

    <div class="paso"><h3>👶 Oración al Niño Jesús</h3>
      <p>${o.oracion_nino_jesus}</p>
      <p><em>Lector: Divino Niño Jesús.</em><br><em>Todos: Bendícenos con tu amor.</em></p>
    </div>
  `;
  iniciarJuego(dia.signo);
}

/* ---------- JUEGOS DEL SIGNO ---------- */
function iniciarJuego(signo) {
  const juego = document.getElementById('juego');
  const tipo = signo.tipo;

  if (tipo === 'candado') {
    juego.innerHTML = `<p id="estado">🔒 El candado está cerrado. ¿Qué llave lo abre?</p>`;
    signo.opciones.forEach(op => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '🔑 ' + op;
      btn.onclick = () => {
        if (op === signo.correcta) {
          btn.classList.add('correcta');
          document.getElementById('estado').textContent = '🔓 ¡El diálogo abre el camino! El candado se ha abierto.';
        } else {
          btn.classList.add('rechazada');
          setTimeout(() => btn.classList.remove('rechazada'), 400);
        }
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'plato') {
    juego.innerHTML = `<p id="estado">🍽️ El plato está vacío. Toca los alimentos para compartirlos.</p>
      <div id="plato">🍽️</div><div id="items"></div>`;
    signo.items.forEach((item, i) => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '➕ ' + item;
      btn.onclick = () => {
        btn.classList.add('correcta');
        const p = document.createElement('p');
        p.textContent = `«${signo.palabras[i % signo.palabras.length]}»`;
        document.getElementById('items').appendChild(p);
        document.getElementById('plato').textContent = '🍽️ ' + document.querySelectorAll('#items p').length + ' compartido(s)';
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'telefono') {
    juego.innerHTML = `<div id="marco-telefono">📱</div>
      <p id="estado">La persona está atrapada en la pantalla...</p>
      <div id="invitaciones"></div>`;
    signo.invitaciones.forEach(inv => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '📣 ' + inv;
      btn.onclick = () => {
        btn.classList.add('correcta');
        const p = document.createElement('p');
        p.textContent = `Alguien dice: «${inv}»`;
        document.getElementById('invitaciones').appendChild(p);
        if (document.querySelectorAll('#invitaciones p').length === signo.invitaciones.length) {
          document.getElementById('marco-telefono').textContent = '🚶‍♂️ ¡Salió de la pantalla!';
          document.getElementById('estado').textContent = 'La persona ha salido del marco y camina hacia el pesebre.';
        }
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'planta') {
    juego.innerHTML = `<p id="estado">🌱 La planta se está marchitando...</p><div id="planta">🥀</div>`;
    signo.elementos.forEach(el => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '➕ ' + el;
      btn.onclick = () => {
        btn.classList.add('correcta');
        document.getElementById('planta').textContent = '🌿';
        document.getElementById('estado').textContent = `Se añadió ${el}. La planta revive.`;
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'morral') {
    juego.innerHTML = `<p id="estado">🎒 El viajero lleva su morral...</p><div id="morral">🎒</div>`;
    signo.objetos.forEach(obj => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '🎒 ' + obj;
      btn.onclick = () => {
        btn.classList.add('correcta');
        const p = document.createElement('p');
        p.textContent = `El viajero muestra: ${obj}`;
        document.getElementById('morral').appendChild(p);
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'piedras') {
    juego.innerHTML = `<p id="estado">🪨 El morral se llena de piedras...</p><div id="piedras">🪨</div>`;
    signo.frases.forEach(frase => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '🌸 ' + frase;
      btn.onclick = () => {
        btn.classList.add('correcta');
        const p = document.createElement('p');
        p.textContent = `«${frase}» → una piedra se cambia por una flor 🌸`;
        document.getElementById('piedras').appendChild(p);
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'arbol') {
    juego.innerHTML = `<p id="estado">🌳 El árbol está sin hojas...</p><div id="arbol">🌳</div>`;
    signo.frases.forEach(frase => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '🍃 ' + frase;
      btn.onclick = () => {
        btn.classList.add('correcta');
        const p = document.createElement('p');
        p.textContent = `Se añade una hoja: «${frase}»`;
        document.getElementById('arbol').appendChild(p);
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'maypole') {
    juego.innerHTML = `<p id="estado">🎀 Cada uno mueve su cinta por separado...</p><div id="maypole">🪵</div>`;
    signo.colores.forEach(color => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.style.background = color;
      btn.textContent = '🎗️ ' + color;
      btn.onclick = () => {
        btn.classList.add('correcta');
        const p = document.createElement('p');
        p.textContent = `Cinta ${color} tejida alrededor del palo.`;
        document.getElementById('maypole').appendChild(p);
        if (document.querySelectorAll('#maypole p').length === signo.colores.length) {
          document.getElementById('estado').textContent = '✨ ¡El tejido está completo! Caminemos juntos hacia el pesebre.';
        }
      };
      juego.appendChild(btn);
    });
  }

  else if (tipo === 'corazon') {
    juego.innerHTML = `<p id="estado">❤️ El corazón está incompleto...</p><div id="corazon">❤️</div>`;
    signo.piezas.forEach(pieza => {
      const btn = document.createElement('span');
      btn.className = 'llave';
      btn.textContent = '🧩 ' + pieza.palabra;
      btn.onclick = () => {
        btn.classList.add('correcta');
        const p = document.createElement('p');
        p.textContent = `${pieza.palabra}: ${pieza.frase}`;
        document.getElementById('corazon').appendChild(p);
        if (document.querySelectorAll('#corazon p').length === signo.piezas.length) {
          document.getElementById('estado').textContent = '💖 ¡El corazón está completo y lleno de vida!';
        }
      };
      juego.appendChild(btn);
    });
  }
}

/* ---------- ORACIONES Y GOZOS CON BUSCADOR ---------- */
function renderOraciones() {
  const o = novena.oraciones_fijas;
  const items = [
    { titulo: '✝️ Saludo trinitario', texto: o.saludo_trinitario },
    { titulo: '🙏 Oración para todos los días', texto: o.oracion_todos_los_dias },
    { titulo: '👨‍🦱 Oración a San José', texto: o.oracion_san_jose },
    { titulo: '👩 Oración a la Santísima Virgen', texto: o.oracion_virgen },
    { titulo: '👶 Oración al Niño Jesús', texto: o.oracion_nino_jesus },
    ...o.gozos.map((g, i) => ({ titulo: `🎶 Gozo ${i + 1}`, texto: g }))
  ];

  const cont = document.getElementById('lista-oraciones');
  const pintar = (filtro = '') => {
    cont.innerHTML = '';
    items
      .filter(it => (it.titulo + ' ' + it.texto).toLowerCase().includes(filtro.toLowerCase()))
      .forEach(it => {
        const d = document.createElement('details');
        d.innerHTML = `<summary>${it.titulo}</summary><p>${it.texto}</p>`;
        cont.appendChild(d);
      });
  };

  pintar();
  document.getElementById('buscador').oninput = e => pintar(e.target.value);
}

/* ---------- VILLANCICOS CON BUSCADOR ---------- */
function renderVillancicos() {
  const villancicos = novena.villancicos || [];
  const cont = document.getElementById('lista-villancicos');
  const pintar = (filtro = '') => {
    cont.innerHTML = '';
    villancicos
      .filter(v => (v.titulo + ' ' + v.letra).toLowerCase().includes(filtro.toLowerCase()))
      .forEach(v => {
        const d = document.createElement('details');
        d.innerHTML = `<summary>🎵 ${v.titulo}</summary><p style="white-space:pre-line">${v.letra}</p>`;
        cont.appendChild(d);
      });
  };

  pintar();
  document.getElementById('buscador-villancicos').oninput = e => pintar(e.target.value);
}

/* ---------- RESALTAR DÍA DE HOY ---------- */
function marcarDiaActual() {
  const hoy = new Date();
  const mes = hoy.getMonth() + 1;
  const dia = hoy.getDate();
  if (!(mes === 12 && dia >= 16 && dia <= 24)) return;

  const btn = document.querySelector(`#selector-dias button:nth-child(${diaActual})`);
  if (btn) {
    btn.classList.add('hoy');
    btn.textContent = `Día ${diaActual} · hoy`;
  }

  const cont = document.getElementById('contenido');
  const aviso = document.createElement('p');
  aviso.className = 'aviso-hoy';
  aviso.textContent = `🎄 Hoy es ${dia} de diciembre: te mostramos el Día ${diaActual}.`;
  cont.prepend(aviso);
}
