// Pantallas de la app. Los datos están en datos.js y los archivos para enviar en informe.js.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const TRAZOS = {
  menu: 'M4 7h16M4 12h16M4 17h16', atras: 'M15 18l-6-6 6-6', adelante: 'M9 18l6-6-6-6', abre: 'M6 9l6 6 6-6', cierra: 'M6 15l6-6 6 6',
  abajo: 'M12 5v14M5 12l7 7 7-7', bien: 'M5 12l5 5 9-10', arriba: 'M12 19V5M5 12l7-7 7 7', alerta: 'M12 3L2 20h20zM12 10v4M12 17.5v.5',
  gota: 'M12 2.5C9 7 6 10 6 14a6 6 0 0 0 12 0c0-4-3-7-6-11.5z', jeringa: 'M18 2l4 4M20 4l-4 4M15 5l4 4L9 19l-4-4zM12 8l2 2M10 10l2 2M5 15l-3 7 7-3',
  casa: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', cubiertos: 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10',
  grafica: 'M3 3v18h18M7 15l4-4 3 3 5-6', tendencia: 'M3 17l6-6 4 4 8-8M15 7h6v6', menos: 'M5 12h14', mas: 'M12 5v14M5 12h14',
  enviar: 'M12 15V3M7 8l5-5 5 5M5 13v7h14v-7', guardar: 'M12 3v12M7 10l5 5 5-5M5 20h14',
  proteina: 'M12 3c-3.5 0-6 5.5-6 10a6 6 0 0 0 12 0c0-4.5-2.5-10-6-10z',
  trigo: 'M12 21V8M12 8C10 7 9 5 9 3c2 0 3 1.5 3 3M12 8c2-1 3-3 3-5-2 0-3 1.5-3 3M12 14c-2-1-3-3-3-5M12 14c2-1 3-3 3-5',
  aguacate: 'M12 3c-3 0-5 5-6 9a6 6 0 0 0 12 0c-1-4-3-9-6-9zM12 13a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  vaso: 'M6 3h12l-1.5 17a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1zM6.5 8h11',
};
const ico = (n, t = 28, g = 2.8) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;

const PANTALLAS = ['inicio', 'medir', 'insulina', 'comida', 'registros', 'ajustes', 'enviar'];
const E = { pantalla: 'inicio', borrador: {}, semana: 0, periodo: 30 };

// ---------- Piezas ----------
const cabeza = (t, a = 'inicio') => `<header class="cabeza"><a class="cuadro" href="#${a}" aria-label="Volver">${ico('atras', 28, 3)}</a><h1>${t}</h1><span></span></header>`;
const barra = () => `<nav class="barra" aria-label="Secciones">${[['inicio', 'casa', 'Inicio'], ['medir', 'gota', 'Medir'], ['comida', 'cubiertos', 'Comida'], ['registros', 'grafica', 'Registros']]
  .map(([p, i, t]) => `<a href="#${p}" ${E.pantalla === p ? 'aria-current="page"' : ''}>${ico(i, 30, 2.4)}${t}</a>`).join('')}</nav>`;
const boton = (accion, icono, texto, clase = '', v = '') => `<button class="boton ${clase}" data-a="${accion}" data-v="${v}">${icono ? ico(icono, 28, 3) : ''}${texto}</button>`;
const opcion = (accion, v, texto, si, clase = '') => `<button class="opcion ${clase}" data-a="${accion}" data-v="${esc(v)}" aria-pressed="${!!si}">${texto}</button>`;
const pieGuardar = () => `<div class="pie">${boton('guardar', 'bien', E.borrador.id ? 'Guardar cambio' : 'Guardar', 'principal')}</div>`;
function filaHora() {
  const t = E.borrador.t;
  return `<div class="hora fila entre"><span class="col"><span class="suave">${t ? esc(nombreDia(t)) : 'Hora (ahora)'}</span><b ${t ? '' : 'id="reloj"'}>${fHora(t || Date.now())}</b></span>
    <button data-a="cambiar-hora">Cambiar</button></div>`;
}
const anillo = (r, tam, pct, fondo, color, g) => { const c = 2 * Math.PI * r, m = tam / 2; return `<svg width="${tam}" height="${tam}" aria-hidden="true"><circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${fondo}" stroke-width="${g}"/>${pct > 0 ? `<circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${color}" stroke-width="${g}" stroke-linecap="round" stroke-dasharray="${c * Math.min(1, pct)} ${c}" transform="rotate(-90 ${m} ${m})"/>` : ''}</svg>`; };

// ---------- Pantallas ----------
const VISTAS = {
  inicio() {
    const { ajustes, registros } = Datos.actual, ahora = Date.now(), d = new Date();
    const ult = Datos.de('glucosa').at(-1), hoy = Datos.de('glucosa', inicioDia(ahora), sumarDias(ahora, 1));
    const sem = resumen(Datos.de('glucosa', inicioSemana(ahora), inicioSemana(ahora, 1)), ajustes);
    let tarjeta;
    if (ult) {
      const n = nivel(ult.valor, ult.momento, ajustes);
      tarjeta = `<section class="ultima" aria-label="Última medición"><div class="fila"><div class="col" style="flex:1;gap:4px"><span>${esc(nombreDia(ult.t))} · ${fHora(ult.t)}</span>
        <span style="white-space:nowrap"><span class="grande">${ult.valor}</span> mg/dL</span><span>${MOMENTOS[ult.momento]}</span>
        <span class="nivel" style="color:${n.color}">${ico(n.icono, 24, 3)}${n.nombre.toUpperCase()}</span></div>
        ${sem.n ? `<div class="anillo coral" role="img" aria-label="${sem.enRango}% de las mediciones de esta semana en rango normal">${anillo(51, 112, sem.enRango / 100, 'rgba(255,255,255,.35)', '#fff', 8)}<b>${sem.enRango}%</b>en rango</div>` : ''}</div></section>`;
    } else tarjeta = `<section class="ultima"><div class="col" style="gap:8px"><span style="font-size:30px">Aún no hay mediciones</span><span>Toque “Medir azúcar” para anotar la primera.</span></div></section>`;
    const vs = hoy.map((r) => r.valor), a = Math.min(...vs), b = Math.max(...vs);
    const pts = vs.map((v, i) => [vs.length > 1 ? 8 + 124 * i / (vs.length - 1) : 70, b > a ? 60 - 50 * (v - a) / (b - a) : 35]);
    return `<div class="cuerpo">
      <div class="fila entre saludo"><div class="col"><span class="suave" style="font-size:23px">${DIAS[d.getDay()]} ${fDia(d)}</span><h1>Hola${ajustes.nombre ? ', ' + esc(ajustes.nombre) : ''}</h1></div>
        <a class="cuadro" style="flex:none" href="#ajustes" aria-label="Menú y ajustes">${ico('menu', 26, 2.6)}</a></div>
      ${registros.some((r) => r.ejemplo) ? `<div class="ejemplo fila entre"><span>Está viendo datos de ejemplo</span><button data-a="quitar-ejemplo">Quitar</button></div>` : ''}
      ${tarjeta}
      <div class="dos" style="gap:16px">
        <div class="tarjeta mini"><span>Promedio</span><div class="anillo claro">${anillo(38, 96, (sem.promedio || 0) / 300, '#D3DCE8', '#EE6262', 10)}<b>${sem.promedio ?? '—'}</b>mg/dL</div><span class="suave" style="font-size:21px;text-align:center">Esta semana</span></div>
        <div class="tarjeta mini"><span>Hoy</span><svg width="100%" height="70" viewBox="0 0 140 70" role="img" aria-label="${vs.length ? 'Mediciones de hoy: ' + vs.join(', ') : 'Sin mediciones hoy'}">
          <polyline points="${pts.map((p) => p.join()).join(' ')}" fill="none" stroke="#EE6262" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${pts.length ? `<circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="6" fill="#EE6262"/>` : ''}</svg>
          <span style="font-size:31px;line-height:1">${vs.length}</span><span class="suave" style="font-size:21px">${vs.length === 1 ? 'medición' : 'mediciones'}</span></div>
      </div>
      <a class="boton principal" href="#medir">${ico('gota', 28, 2.6)}Medir azúcar</a>
      <a class="boton" href="#insulina">${ico('jeringa', 28, 2.4)}Registrar insulina</a>
    </div>${barra()}`;
  },

  medir() {
    const b = E.borrador, v = Number(b.valor || 0);
    const n = b.momento && v >= VALOR_MIN && v <= VALOR_MAX ? nivel(v, b.momento, Datos.actual.ajustes) : null;
    const tecla = (t, etiqueta = t, estilo = '') => `<button class="tecla" data-a="tecla" data-v="${t}" aria-label="${etiqueta}" style="${estilo}">${t === 'x' ? 'Borrar' : t}</button>`;
    return `<div class="cuerpo" style="padding-bottom:12px">${cabeza(b.id ? 'Corregir azúcar' : 'Medir azúcar', b.id ? 'registros' : 'inicio')}
      <div class="pantalla fila entre"><span><span class="num">${b.valor || '—'}</span> <span class="suave">mg/dL</span></span>
        ${n ? `<span class="nivel" style="background:${n.fondo}">${ico(n.icono, 26, 3)}${n.nombre}</span>` : ''}</div>
      <div class="tres" role="group" aria-label="Cuándo se midió">${Object.entries(MOMENTOS).map(([k, t]) => opcion('momento', k, t, b.momento === k)).join('')}</div>
      <div class="tres" style="gap:14px">${[...'123456789'].map((k) => tecla(k)).join('')}${tecla('x', 'Borrar un número', 'font-size:22px')}${tecla('0', '0', 'grid-column:span 2')}</div>
      ${filaHora()}</div>${pieGuardar()}`;
  },

  insulina() {
    const b = E.borrador, t = b.t || Date.now();
    const otra = b.insulina === 'glargina' && Datos.de('insulina', inicioDia(t), sumarDias(t, 1)).find((r) => r.insulina === 'glargina' && r.id !== b.id);
    return `<div class="cuerpo">${cabeza(b.id ? 'Corregir insulina' : 'Insulina', b.id ? 'registros' : 'inicio')}
      <h2>Tipo de insulina</h2>
      <div class="dos" role="group" aria-label="Tipo de insulina">${Object.entries(INSULINAS).map(([k, i]) => opcion('insulina', k, `<b>${i.nombre}</b><span>${i.nota}</span>`, b.insulina === k, 'insulina')).join('')}</div>
      ${otra ? `<div class="ejemplo">Ya hay ${otra.unidades} unidades de Glargina anotadas ese día, a las ${fHora(otra.t)}.</div>` : ''}
      <h2>Cantidad</h2>
      <div class="fila" style="gap:14px"><button class="redondo" data-a="unidades" data-v="-1" aria-label="Quitar una unidad">${ico('menos', 32, 3.5)}</button>
        <div class="pantalla col" style="flex:1;align-items:center;justify-content:center"><span class="num" style="font-size:66px">${b.unidades}</span><span class="suave">${b.unidades === 1 ? 'unidad' : 'unidades'}</span></div>
        <button class="redondo" data-a="unidades" data-v="1" aria-label="Agregar una unidad">${ico('mas', 32, 3.5)}</button></div>
      ${filaHora()}</div>${pieGuardar()}`;
  },

  comida() {
    const b = E.borrador;
    return `<div class="cuerpo">${cabeza(b.id ? 'Corregir comida' : 'Anotar comida', b.id ? 'registros' : 'inicio')}
      <div class="dos" role="group" aria-label="Tipo de comida">${COMIDAS.map((c) => opcion('tipo-comida', c, c, b.comida === c)).join('')}</div>
      <h2>¿Qué comió?</h2><p class="suave" style="margin-top:-8px">Toque un grupo para ver las opciones</p>
      ${GRUPOS.map((g) => { const abierto = b.abierto === g.id, si = g.alimentos.filter((a) => b.alimentos.includes(a));
        return `<div class="col" style="gap:14px"><button class="grupo" data-a="grupo" data-v="${g.id}" aria-expanded="${abierto}"><span class="insignia" style="background:${g.color}">${ico(g.icono, 28, 2.4)}</span>
          <span class="col" style="flex:1"><b>${g.nombre}</b><span class="suave">${si.length ? si.join(', ') : 'Nada elegido'}</span></span>${ico(abierto ? 'cierra' : 'abre', 28, 3)}</button>
          ${abierto ? `<div class="dos" style="gap:12px;padding-bottom:6px">${g.alimentos.map((a) => { const on = b.alimentos.includes(a); return opcion('alimento', a, (on ? ico('bien', 22, 3.5) : '') + `<span>${a}</span>`, on); }).join('')}</div>` : ''}</div>`; }).join('')}
      ${filaHora()}
      ${tarjetaTendencia()}
      ${boton('guardar', 'bien', b.id ? 'Guardar cambio' : 'Guardar comida', 'principal')}
    </div>${barra()}`;
  },

  registros() {
    const ini = inicioSemana(Date.now(), E.semana), fin = inicioSemana(Date.now(), E.semana + 1);
    const { ajustes } = Datos.actual, regs = Datos.actual.registros.filter((r) => r.t >= ini && r.t < fin).reverse();
    let dia = '';
    const filas = regs.map((r) => {
      const d = nombreDia(r.t), h = d !== dia ? `<h2 style="margin-top:8px">${esc(d)}</h2>` : ''; dia = d;
      const q = { glucosa: () => { const n = nivel(r.valor, r.momento, ajustes); return [n.color, n.icono, 3, r.valor, n.nombre, MOMENTOS[r.momento]]; },
        insulina: () => ['var(--morado)', 'jeringa', 2.4, `${r.unidades} u`, INSULINAS[r.insulina].nombre, 'Insulina aplicada'],
        comida: () => ['#A0661A', 'cubiertos', 2.4, r.comida, '', r.alimentos.join(', ')] }[r.tipo]();
      return `${h}<button class="registro" data-a="ver" data-v="${r.id}"><span class="cuadro" style="color:${q[0]}">${ico(q[1], 30, q[2])}</span>
        <span class="col" style="flex:1"><span><b>${q[3]}</b> <span style="color:${q[0]}">${q[4]}</span></span><span class="suave">${fHora(r.t)} · ${q[5]}</span></span></button>`;
    }).join('');
    return `<div class="cuerpo">${cabeza('Mis registros')}${graficaSemana(ini, fin)}
      <a class="boton" href="#enviar">${ico('enviar', 28, 2.8)}Enviar informe</a>
      ${filas ? `${filas}<p class="nota">Toque un registro para corregirlo o borrarlo.</p>` : '<p class="nota">No hay registros en esta semana.</p>'}</div>${barra()}`;
  },

  enviar() {
    const n = registrosPeriodo().length, vista = window.VISTA_PREVIA;
    return `<div class="cuerpo">${cabeza('Enviar informe', 'registros')}
      <h2>¿De qué días?</h2>
      <div class="dos">${[[7, '7 días'], [30, '30 días'], [90, '3 meses'], [0, 'Todo']].map(([d, t]) => opcion('periodo', d, t, E.periodo === d)).join('')}</div>
      <p class="suave">${n === 1 ? '1 registro' : n + ' registros'} en ese periodo</p>
      <section class="tarjeta"><h2>Informe para el médico</h2><p class="nota">PDF con resumen, gráfica, insulina, comidas y todos los registros.</p>
        ${vista ? '' : boton('archivo', 'enviar', 'Enviar', 'principal', 'pdf-enviar')}${boton('archivo', 'guardar', 'Guardar PDF', vista ? 'principal' : '', 'pdf-guardar')}</section>
      <section class="tarjeta"><h2>Tabla para Excel</h2><p class="nota">Los mismos registros en una lista.</p>
        ${vista ? '' : boton('archivo', 'enviar', 'Enviar', '', 'csv-enviar')}${boton('archivo', 'guardar', 'Guardar tabla', '', 'csv-guardar')}</section>
      <p class="nota">${vista ? 'En esta vista de prueba solo se puede guardar el archivo. En la app instalada también se puede enviar por WhatsApp o correo.' : 'Al tocar Enviar, elija WhatsApp, correo u otra app de su teléfono.'}</p>
    </div>${barra()}`;
  },

  ajustes() {
    const { ajustes, registros } = Datos.actual, vista = window.VISTA_PREVIA;
    const campos = (k) => [['Baja: menos de', 0], ['Normal: hasta', 1], ['Elevada: hasta', 2]].map(([t, i]) => `<label class="rango">${t}<input class="campo" id="r-${k}-${i}" type="number" inputmode="numeric" min="${VALOR_MIN}" max="${VALOR_MAX}" value="${ajustes.rangos[k][i]}"></label>`).join('');
    return `<div class="cuerpo">${cabeza('Ajustes')}
      <a class="boton" href="#enviar">${ico('enviar', 28, 2.8)}Enviar informe</a>
      <section class="tarjeta"><label class="col" style="gap:10px"><h2>Nombre</h2><input class="campo" id="nombre" maxlength="30" autocomplete="off" value="${esc(ajustes.nombre)}"></label></section>
      <section class="tarjeta"><h2>Rangos de azúcar</h2><p class="nota">Son valores generales en mg/dL. Cámbielos por los que indique el médico. Más arriba de “Elevada” se marca como Alta.</p>
        <h2 style="font-size:24px">En ayunas y antes de comer</h2>${campos('antes')}<h2 style="font-size:24px">Después de comer</h2>${campos('despues')}
        <label class="marca"><input type="checkbox" id="confirmados" ${ajustes.confirmados ? 'checked' : ''}>Son los que indicó el médico</label>
        <p class="error" id="error" role="alert"></p></section>
      ${boton('guardar-ajustes', 'bien', 'Guardar ajustes', 'principal')}
      <section class="tarjeta"><h2>Copia de seguridad</h2><p class="nota">Los registros viven solo en este teléfono. Si se pierde o se borra la app, se pierden. Guarde una copia de vez en cuando.</p>
        ${vista ? '' : boton('archivo', 'enviar', 'Enviar copia', '', 'copia-enviar')}${boton('archivo', 'guardar', 'Guardar copia', '', 'copia-guardar')}${boton('restaurar', '', 'Recuperar una copia')}
        <input type="file" id="copia" accept=".json,application/json" hidden></section>
      ${vista ? '' : `<section class="tarjeta"><h2>Instalar en el teléfono</h2>${E.instalar ? boton('instalar', 'guardar', 'Instalar') : `<p class="nota">iPhone: abra esta página en Safari, toque Compartir y luego “Agregar a inicio”.</p><p class="nota">Android: abra esta página en Chrome, toque el menú ⋮ y luego “Instalar app” o “Agregar a pantalla principal”.</p>`}</section>`}
      <section class="tarjeta"><h2>Datos</h2>${registros.some((r) => r.ejemplo) ? boton('quitar-ejemplo', '', 'Quitar ejemplos') : boton('poner-ejemplo', '', 'Ver con ejemplos')}
        ${registros.length ? boton('borrar-todo', '', 'Borrar todo', 'peligro') : ''}</section>
    </div>${barra()}`;
  },
};

function tarjetaTendencia() {
  const b = E.borrador, { registros, ajustes } = Datos.actual;
  const t = tendencia(b.alimentos, b.t || Date.now(), registros, ajustes, b.id), u = t.ultima;
  const COL = ['#2C7A52', '#C98A1A', '#C94141'], TIN = ['#2C7A52', '#8A5A00', '#C94141'];
  const escala = () => `<div class="escala">${['Poca', 'Media', 'Mucha'].map((n, i) => `<span class="${i === t.escala ? 'si' : ''}"><i ${i === t.escala ? `style="background:${COL[i]}"` : ''}></i>${n}</span>`).join('')}</div>`;
  const porque = t.principales?.length ? `Lo que más la sube: ${t.principales.join(', ')}.` : 'Lo elegido suele subir poco el azúcar.';
  let cuerpo;
  if (t.tipo === 'nada') cuerpo = '<p class="nota">Elija lo que comió para ver la tendencia.</p>';
  else if (t.tipo === 'propia') cuerpo = `<div class="hueco col" style="gap:10px"><div class="fila entre"><span class="suave">${t.subida < 0 ? 'Cambio promedio' : 'Subida promedio'}</span><span style="font-size:44px;line-height:1;color:${TIN[t.escala]}">${t.subida < 0 ? '−' : '+'}${Math.abs(t.subida)}</span></div>
      ${escala()}<div class="fila entre" style="flex-wrap:wrap;gap:8px"><span>Podría llegar a unos <span style="font-size:29px">${t.llegada}</span> mg/dL</span><span class="nivel" style="background:${t.nivel.fondo}">${t.nivel.nombre}</span></div>
      <span class="nota">${porque} Promedio de ${t.parecidas} comidas parecidas.</span></div>`;
  else cuerpo = `<div class="hueco col" style="gap:10px"><span class="suave">Subida esperada</span>${escala()}<span class="nota">${porque}</span>
      <span class="nota">${!t.vigente ? 'Para ver su promedio hace falta una medición de las últimas 3 horas.' : `Es un estimado general. Su propio promedio aparece con ${PARECIDAS_MIN} comidas parecidas medidas antes y después (lleva ${t.parecidas}).`}</span></div>`;
  return `<section class="tarjeta" aria-label="Tendencia estimada"><div class="fila"><span class="insignia" style="box-shadow:var(--hundido);color:var(--coral-tinta)">${ico('tendencia', 28, 2.6)}</span><h2>Tendencia de su azúcar</h2></div>
    <div class="hueco col" style="gap:4px;padding:12px 14px">${u ? `<span class="suave" style="font-size:21px">Su última medición · ${esc(nombreDia(u.t))} ${fHora(u.t)}</span><span class="fila entre" style="flex-wrap:wrap;gap:4px 8px"><span style="font-size:33px">${u.valor} <span class="suave" style="font-size:21px">mg/dL</span></span><span>${MOMENTOS[u.momento]}</span></span>` : '<span class="suave">Todavía no hay mediciones</span>'}</div>
    ${t.vigente && nivel(u.valor, u.momento, ajustes).id === 'baja' ? '<div class="nivel" style="background:#2F6DB5">Su última medición fue baja. Siga lo que le indicó su médico.</div>' : ''}
    ${cuerpo}<p class="nota">Es orientativo, no una indicación médica. No lo use para cambiar la dosis de insulina; siga lo que le indicó su médico.</p></section>`;
}

const semanaMinima = () => { const p = Datos.actual.registros[0]; return p ? Math.min(-1, -Math.round((inicioSemana(Date.now()) - inicioSemana(p.t)) / (7 * DIA))) : -1; };
function graficaSemana(ini, fin) {
  const { ajustes } = Datos.actual, g = Datos.de('glucosa', ini, fin), [l0, l1, l2] = ajustes.rangos.despues, normalAntes = ajustes.rangos.antes[1];
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(ini, i));
  const serie = (despues) => dias.map((d) => promedio(g.filter((r) => (r.momento === 'despues') === despues && inicioDia(r.t) === d).map((r) => r.valor)));
  const antes = serie(false), desp = serie(true), tope = Math.max(300, l2 + 30, ...antes, ...desp), piso = Math.min(40, l0 - 20);
  const X = (i) => +(23.6 + 47.1 * i).toFixed(1), Y = (v) => +(180 - (Math.max(v, piso) - piso) / (tope - piso) * 180).toFixed(1);
  const trazo = (s, c) => {
    const linea = s.map((v, i) => (v === null ? '' : `${i && s[i - 1] !== null ? 'L' : 'M'}${X(i)} ${Y(v)}`)).join(' ');
    return `<path d="${linea}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>` + s.map((v, i) => (v === null ? '' : `<circle cx="${X(i)}" cy="${Math.min(172, Math.max(8, Y(v)))}" r="5.5" fill="#fff" stroke="${c}" stroke-width="3.5"/>`)).join('');
  };
  const franja = (a, b, c) => `<rect x="0" y="${Y(b)}" width="330" height="${Y(a) - Y(b)}" fill="${c}"/>`;
  const prom = (d) => promedio(g.filter((r) => (r.momento === 'despues') === d).map((r) => r.valor));
  const pa = prom(false), pd = prom(true), titulo = E.semana === 0 ? 'Esta semana' : E.semana === -1 ? 'Semana anterior' : `Hace ${-E.semana} semanas`;
  const minimo = E.semana <= semanaMinima(), hoy = inicioDia(Date.now());
  return `<section class="tarjeta grafica" id="grafica" aria-label="Gráfica semanal">
    <div class="semana"><button class="cuadro" data-a="semana" data-v="-1" aria-label="Semana anterior" aria-disabled="${minimo}">${ico('atras', 28, 3)}</button>
      <div class="col"><b>${titulo}</b><span class="suave" style="font-size:21px">${rangoSemana(ini)}</span></div>
      <button class="cuadro" data-a="semana" data-v="1" aria-label="Semana siguiente" aria-disabled="${E.semana === 0}">${ico('adelante', 28, 3)}</button></div>
    <svg class="lienzo" viewBox="0 0 330 180" role="img" aria-label="${titulo}, ${rangoSemana(ini)}. Promedio antes de comer ${pa ?? 'sin datos'}, después de comer ${pd ?? 'sin datos'}">
      ${franja(l2, tope, '#F4CFCF')}${franja(l1, l2, '#F9E2DA')}${franja(l0, l1, '#D9EDE1')}${franja(piso, l0, '#D8E5F5')}
      <line x1="0" y1="${Y(normalAntes)}" x2="330" y2="${Y(normalAntes)}" stroke="#2F6DB5" stroke-width="2" stroke-dasharray="6 5"/>
      ${trazo(desp, '#EE6262')}${trazo(antes, '#2F6DB5')}
      <text x="6" y="${Y(l2) - 8}" fill="#A82626">Alta +${l2}</text><text x="6" y="${Y(l1) - 8}" fill="#B23A3A">Elevada ${l1 + 1}–${l2}</text>
      <text x="6" y="${Y(l0) - 7}" fill="#2C7A52">Normal</text><text x="6" y="174" fill="#2F6DB5">Baja −${l0}</text>
      <text x="325" y="${Y(normalAntes) - 5}" fill="#2F6DB5" text-anchor="end">${normalAntes}</text></svg>
    <div class="dias">${dias.map((d, i) => `<span class="col" style="align-items:center;gap:2px">${'DLMMJVS'[i]}<b class="${d === hoy ? 'hoy' : ''}">${new Date(d).getDate()}</b></span>`).join('')}</div>
    <div class="fila" style="flex-wrap:wrap;gap:4px 16px"><span class="clave" style="color:#D04545">Después de comer</span><span class="clave" style="color:#2F6DB5">Antes</span></div>
    <span class="suave" style="font-size:19px;line-height:1.3">Cada punto es el promedio del día. Franjas: rangos después de comer. Antes de comer lo normal es hasta ${normalAntes} (línea punteada).</span>
    <div class="dos" style="gap:12px">${[['antes', pa, '#2F6DB5'], ['después', pd, '#C94141']].map(([n, v, c]) => `<div class="hueco col" style="padding:10px 12px;font-size:20px"><span class="suave">Promedio<br>${n}</span><span style="font-size:31px;color:${c}">${v ?? '—'} <span class="suave" style="font-size:18px">mg/dL</span></span></div>`).join('')}</div>
  </section>`;
}

// ---------- Dibujar y navegar ----------
let dibujada = '';
function dibujar() {
  const app = $('#app'), igual = dibujada === E.pantalla, y = igual ? app.querySelector('.cuerpo')?.scrollTop : 0, f = document.activeElement?.dataset || {};
  app.innerHTML = VISTAS[E.pantalla]();
  dibujada = E.pantalla;
  if (y) app.querySelector('.cuerpo').scrollTop = y;
  if (igual && f.a) app.querySelector(`[data-a="${f.a}"][data-v="${CSS.escape(f.v || '')}"]`)?.focus({ preventScroll: true });
}
function borradorNuevo(p) {
  const h = new Date().getHours();
  return { medir: { valor: '', momento: null }, insulina: { insulina: null, unidades: 0 },
    comida: { comida: h < 12 ? 'Desayuno' : h < 18 ? 'Comida' : 'Cena', alimentos: [], abierto: null } }[p] || {};
}
let siguiente = null; // borrador para la próxima pantalla (al corregir un registro)
function navegar() {
  const p = location.hash.slice(1);
  E.pantalla = PANTALLAS.includes(p) ? p : 'inicio';
  E.borrador = siguiente || borradorNuevo(E.pantalla); siguiente = null;
  if ($('#ventana').open) $('#ventana').close();
  dibujada = '';
  Datos.leer(); dibujar();
}
const ir = (p) => { if (location.hash === '#' + p) navegar(); else location.hash = p; };

let relojAviso;
function aviso(texto, icono = 'bien', ms = 3500) {
  clearTimeout(relojAviso);
  $('#aviso').innerHTML = `<div>${ico(icono, 32, 3)}<span>${esc(texto)}</span></div>`;
  relojAviso = setTimeout(() => { $('#aviso').textContent = ''; }, ms);
}
const SIN_ESPACIO = 'No se pudo guardar en este teléfono. Salga del modo privado o libere espacio.';

function ventana(html, alCerrar) {
  const v = $('#ventana');
  v.innerHTML = `<form method="dialog">${html}</form>`;
  v.onclose = () => alCerrar?.(v.returnValue);
  v.returnValue = ''; v.showModal();
}
const confirmar = (titulo, texto, si, fn, clase = 'principal') => ventana(`<h2>${esc(titulo)}</h2>${texto ? `<p class="nota">${esc(texto)}</p>` : ''}<button class="boton ${clase}" value="si">${esc(si)}</button><button class="boton" value="">Cancelar</button>`, (r) => r === 'si' && fn());

// ---------- Archivos ----------
function registrosPeriodo() {
  const desde = E.periodo ? sumarDias(Date.now(), 1 - E.periodo) : -Infinity;
  return Datos.actual.registros.filter((r) => r.t >= desde && r.t <= Date.now());
}
function descargar(archivo) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(archivo); a.download = archivo.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function entregar(tipo, modo) {
  let archivo;
  if (tipo === 'copia') archivo = copiaSeguridad(Datos.actual);
  else {
    const regs = registrosPeriodo();
    if (!regs.length) return aviso('No hay registros en ese periodo.', 'alerta');
    const desde = E.periodo ? sumarDias(Date.now(), 1 - E.periodo) : regs[0].t;
    archivo = (tipo === 'pdf' ? informePDF : tablaCSV)(Datos.actual, desde, Date.now());
  }
  if (modo === 'enviar' && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo], title: archivo.name }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await (window.guardarArchivo || descargar)(archivo);
    aviso(modo === 'enviar' ? 'Este teléfono no permite enviarlo directo. Se guardó en Descargas para que lo adjunte.' : 'Archivo listo. Búsquelo en sus descargas.', 'bien', 6000);
  } catch { aviso('No se guardó el archivo.', 'alerta'); }
}
async function recuperar(archivo) {
  let d = null;
  try { d = limpiarDatos(JSON.parse(await archivo.text())); } catch { /* no es una copia */ }
  if (!d) return aviso('Ese archivo no es una copia de Mi azúcar.', 'alerta');
  const ids = new Set(Datos.actual.registros.map((r) => r.id)), nuevos = d.registros.filter((r) => !ids.has(r.id));
  confirmar('¿Recuperar esta copia?', `Se agregarán ${nuevos.length} registros. También se usarán el nombre y los rangos de la copia. No se borra nada de lo que ya tiene.`, 'Recuperar', () => {
    const ok = Datos.cambiar((x) => { const ya = new Set(x.registros.map((r) => r.id)); x.registros.push(...d.registros.filter((r) => !ya.has(r.id))); x.ajustes = d.ajustes; });
    dibujar(); aviso(ok ? 'Copia recuperada' : SIN_ESPACIO, ok ? 'bien' : 'alerta');
  });
}

// ---------- Acciones ----------
function guardarRegistro() {
  const b = E.borrador, base = { id: b.id || nuevoId(), t: b.t || Date.now(), ...(b.ejemplo ? { ejemplo: true } : {}) };
  let reg, mensaje = 'Guardado', icono = 'bien';
  if (E.pantalla === 'medir') {
    const v = Number(b.valor);
    if (!b.valor) return aviso('Escriba el número del medidor.', 'alerta');
    if (v < VALOR_MIN || v > VALOR_MAX) return aviso(`Revise el número: debe estar entre ${VALOR_MIN} y ${VALOR_MAX}.`, 'alerta');
    if (!b.momento) return aviso('Toque cuándo se midió: en ayunas, antes o después de comer.', 'alerta', 5000);
    reg = { ...base, tipo: 'glucosa', valor: v, momento: b.momento };
    const n = nivel(v, b.momento, Datos.actual.ajustes);
    mensaje = `Guardado: ${v}, ${n.nombre}`;
    if (n.id === 'baja' || n.id === 'alta') { mensaje += '. Siga lo que le indicó su médico.'; icono = 'alerta'; }
  } else if (E.pantalla === 'insulina') {
    if (!b.insulina) return aviso('Toque el tipo de insulina.', 'alerta');
    if (!b.unidades) return aviso('Ponga cuántas unidades.', 'alerta');
    reg = { ...base, tipo: 'insulina', insulina: b.insulina, unidades: b.unidades };
    mensaje = `Guardado: ${INSULINAS[b.insulina].nombre}, ${b.unidades} ${b.unidades === 1 ? 'unidad' : 'unidades'}`;
  } else {
    if (!b.alimentos.length) return aviso('Elija por lo menos un alimento.', 'alerta');
    reg = { ...base, tipo: 'comida', comida: b.comida, alimentos: b.alimentos };
    mensaje = `Guardado: ${b.comida}`;
  }
  if (!Datos.guardar(reg)) return aviso(SIN_ESPACIO, 'alerta', 7000);
  navigator.storage?.persist?.().catch(() => {});
  ir(b.id ? 'registros' : 'inicio');
  aviso(mensaje, icono, icono === 'alerta' ? 7000 : 3500);
}

const ACCIONES = {
  tecla(v) { const b = E.borrador; b.valor = v === 'x' ? b.valor.slice(0, -1) : (b.valor + v).replace(/^0+/, '').slice(0, 3); dibujar(); },
  momento(v) { E.borrador.momento = v; dibujar(); },
  insulina(v) {
    const b = E.borrador;
    if (b.insulina !== v && !b.id) b.unidades = Datos.de('insulina').findLast((r) => r.insulina === v)?.unidades || 0; // parte de la última dosis
    b.insulina = v; dibujar();
  },
  unidades(v) { const b = E.borrador; b.unidades = Math.min(99, Math.max(0, b.unidades + Number(v))); dibujar(); },
  'tipo-comida'(v) { E.borrador.comida = v; dibujar(); },
  grupo(v) { E.borrador.abierto = E.borrador.abierto === v ? null : v; dibujar(); },
  alimento(v) { const b = E.borrador; b.alimentos = b.alimentos.includes(v) ? b.alimentos.filter((a) => a !== v) : [...b.alimentos, v]; dibujar(); },
  guardar: guardarRegistro,
  semana(v) { const s = E.semana + Number(v); if (s <= 0 && s >= semanaMinima()) { E.semana = s; dibujar(); } },
  periodo(v) { E.periodo = Number(v); dibujar(); },
  archivo(v) { return entregar(...v.split('-')); },
  'cambiar-hora'() {
    const t = E.borrador.t || Date.now(), d = new Date(t);
    ventana(`<h2>Día y hora</h2><label class="col" style="gap:8px">Día<input class="campo" type="date" id="v-dia" value="${fISO(t)}" max="${fISO(Date.now())}" required></label>
      <label class="col" style="gap:8px">Hora<input class="campo" type="time" id="v-hora" value="${dos(d.getHours())}:${dos(d.getMinutes())}" required></label>
      <button class="boton principal" value="si">Listo</button><button class="boton" value="ahora" formnovalidate>Usar la hora de ahora</button>`, (r) => {
      if (r === 'ahora') delete E.borrador.t;
      if (r === 'si') {
        const n = new Date(`${$('#v-dia').value}T${$('#v-hora').value}`).getTime();
        if (!Number.isFinite(n)) return;
        if (n > Date.now() + MIN) return aviso('Esa hora todavía no llega. Revísela.', 'alerta');
        E.borrador.t = Math.min(n, Date.now());
      }
      dibujar();
    });
  },
  ver(id) {
    const r = Datos.actual.registros.find((x) => x.id === id); if (!r) return;
    const q = descripcion(r, Datos.actual.ajustes);
    ventana(`<h2>${q.tipo}${q.valor ? ': ' + q.valor : ''}</h2><p class="nota">${esc(nombreDia(r.t))}, ${fHora(r.t)}<br>${esc(q.detalle)}</p>
      <button class="boton principal" value="corregir">Corregir</button><button class="boton peligro" value="borrar">Borrar</button><button class="boton" value="">Cerrar</button>`, (v) => {
      if (v === 'corregir') {
        siguiente = { ...r, valor: String(r.valor ?? ''), abierto: null };
        ir({ glucosa: 'medir', insulina: 'insulina', comida: 'comida' }[r.tipo]);
      }
      if (v === 'borrar') confirmar('¿Borrar este registro?', 'No se puede recuperar.', 'Sí, borrar', () => {
        const ok = Datos.cambiar((d) => { d.registros = d.registros.filter((x) => x.id !== id); });
        dibujar(); aviso(ok ? 'Registro borrado' : SIN_ESPACIO, ok ? 'bien' : 'alerta');
      }, 'peligro');
    });
  },
  'guardar-ajustes'() {
    const rangos = {}; for (const k of ['antes', 'despues']) rangos[k] = [0, 1, 2].map((i) => Number($(`#r-${k}-${i}`).value));
    if (!rangosValidos(rangos)) { $('#error').textContent = `Revise los rangos: use números enteros de ${VALOR_MIN} a ${VALOR_MAX}, de menor a mayor.`; $('#error').scrollIntoView({ block: 'center' }); return; }
    const nombre = $('#nombre').value.trim(), confirmados = $('#confirmados').checked;
    const ok = Datos.cambiar((d) => { d.ajustes = { nombre, rangos, confirmados }; });
    $('#error').textContent = '';
    aviso(ok ? 'Ajustes guardados' : SIN_ESPACIO, ok ? 'bien' : 'alerta');
  },
  restaurar() { $('#copia').click(); },
  async instalar() { const i = E.instalar; E.instalar = null; await i.prompt(); dibujar(); },
  'poner-ejemplo'() { const ok = Datos.cambiar((d) => { d.registros.push(...registrosEjemplo()); }); if (ok) ir('inicio'); else aviso(SIN_ESPACIO, 'alerta'); },
  'quitar-ejemplo'() { const ok = Datos.cambiar((d) => { d.registros = d.registros.filter((r) => !r.ejemplo); }); E.semana = 0; dibujar(); aviso(ok ? 'Se quitaron los datos de ejemplo' : SIN_ESPACIO, ok ? 'bien' : 'alerta'); },
  'borrar-todo'() {
    confirmar('¿Borrar todos los registros?', 'Se borran azúcar, insulina y comidas de este teléfono. No se pueden recuperar sin una copia de seguridad.', 'Sí, borrar todo', () => {
      const ok = Datos.cambiar((d) => { d.registros = []; }); E.semana = 0; dibujar(); aviso(ok ? 'Registros borrados' : SIN_ESPACIO, ok ? 'bien' : 'alerta');
    }, 'peligro');
  },
};

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) ACCIONES[b.dataset.a]?.(b.dataset.v); });
document.addEventListener('change', (e) => { if (e.target.id === 'copia' && e.target.files[0]) { recuperar(e.target.files[0]); e.target.value = ''; } });
let toque = null;
document.addEventListener('pointerdown', (e) => { toque = e.target.closest('#grafica') ? [e.clientX, e.clientY] : null; });
document.addEventListener('pointercancel', () => { toque = null; });
document.addEventListener('pointerup', (e) => {
  if (!toque) return;
  const dx = e.clientX - toque[0], dy = e.clientY - toque[1]; toque = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) ACCIONES.semana(dx > 0 ? -1 : 1);
});
addEventListener('hashchange', navegar);
addEventListener('storage', (e) => { if (e.key === CLAVE) { Datos.leer(); if (E.pantalla !== 'ajustes') dibujar(); } });
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); E.instalar = e; });
document.addEventListener('visibilitychange', () => { if (!document.hidden && ['inicio', 'registros'].includes(E.pantalla) && !$('#ventana').open) dibujar(); });
setInterval(() => { const r = $('#reloj'); if (r) r.textContent = fHora(Date.now()); }, 5000);
if ('serviceWorker' in navigator && !window.VISTA_PREVIA) navigator.serviceWorker.register('sw.js').catch(() => {});
navegar();
