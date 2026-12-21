// Datos y cálculos. Todo se guarda en este teléfono (localStorage); nada se envía a internet.
const MIN = 60000, HORA = 60 * MIN, DIA = 24 * HORA;

const MOMENTOS = { ayunas: 'En ayunas', antes: 'Antes de comer', despues: 'Después de comer' };
const INSULINAS = { rapida: { nombre: 'Rápida', nota: 'Antes de comer' }, glargina: { nombre: 'Glargina', nota: '1 vez al día' } };
const COMIDAS = ['Desayuno', 'Comida', 'Cena', 'Colación'];
const GRUPOS = [
  { id: 'prot', nombre: 'Proteínas', color: '#B5483F', icono: 'proteina',
    alimentos: ['Pollo', 'Carne de res', 'Cerdo', 'Pescado', 'Huevo', 'Frijoles', 'Queso', 'Atún'] },
  { id: 'carb', nombre: 'Carbohidratos', color: '#A0661A', icono: 'trigo',
    alimentos: ['Tortillas', 'Arroz', 'Pan', 'Pasta', 'Papa', 'Fruta', 'Avena', 'Galletas'] },
  { id: 'gras', nombre: 'Grasas', color: '#3F7A3A', icono: 'aguacate',
    alimentos: ['Aguacate', 'Aceite', 'Mantequilla', 'Crema', 'Nueces', 'Chicharrón'] },
  { id: 'liq', nombre: 'Líquidos', color: '#2F6DB5', icono: 'vaso',
    alimentos: ['Agua', 'Café', 'Té', 'Leche', 'Jugo', 'Refresco', 'Agua de sabor', 'Atole'] },
];
const ALIMENTOS = GRUPOS.flatMap((g) => g.alimentos);
// Gramos aproximados de carbohidratos en una porción común. Solo sirven para
// decir Poca / Media / Mucha mientras no haya suficientes registros propios.
const CARBOHIDRATOS = { Tortillas: 25, Arroz: 30, Pan: 25, Pasta: 35, Papa: 25, Fruta: 15, Avena: 27, Galletas: 20,
  Jugo: 26, Refresco: 39, 'Agua de sabor': 25, Atole: 30, Leche: 12, Frijoles: 20 };

const NIVELES = [
  { id: 'baja', nombre: 'Baja', color: '#2F6DB5', fondo: '#2F6DB5', icono: 'abajo' },
  { id: 'normal', nombre: 'Normal', color: '#2C7A52', fondo: '#2C7A52', icono: 'bien' },
  { id: 'elevada', nombre: 'Elevada', color: '#C94141', fondo: '#C94141', icono: 'arriba' },
  { id: 'alta', nombre: 'Alta', color: '#A82626', fondo: '#A82626', icono: 'alerta' },
];
// [mínimo normal, máximo normal, máximo elevada] en mg/dL
const RANGOS_INICIALES = { antes: [70, 130, 180], despues: [70, 180, 250] };
const VALOR_MIN = 20, VALOR_MAX = 600;

const limites = (momento, ajustes) => ajustes.rangos[momento === 'despues' ? 'despues' : 'antes'];
function nivel(valor, momento, ajustes) {
  const [a, b, c] = limites(momento, ajustes);
  return NIVELES[valor < a ? 0 : valor <= b ? 1 : valor <= c ? 2 : 3];
}
const promedio = (lista) => (lista.length ? Math.round(lista.reduce((a, b) => a + b, 0) / lista.length) : null);
function resumen(glucosas, ajustes) {
  const v = glucosas.map((r) => r.valor);
  const cuenta = NIVELES.map((n) => glucosas.filter((r) => nivel(r.valor, r.momento, ajustes) === n).length);
  return { n: v.length, promedio: promedio(v), min: v.length ? Math.min(...v) : null, max: v.length ? Math.max(...v) : null,
    cuenta, enRango: v.length ? Math.round(cuenta[1] / v.length * 100) : null };
}

// ---------- Fechas ----------
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const dos = (n) => String(n).padStart(2, '0');
const inicioDia = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const sumarDias = (t, n) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime(); };
const inicioSemana = (t, desfase = 0) => sumarDias(t, -new Date(t).getDay() + 7 * desfase);
const fHora = (t) => { const d = new Date(t), h = d.getHours(); return `${h % 12 || 12}:${dos(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`; };
const fDia = (t) => { const d = new Date(t); return `${d.getDate()} ${MESES[d.getMonth()]}`; };
const fFecha = (t) => { const d = new Date(t); return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`; };
const fISO = (t) => { const d = new Date(t); return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`; };
function nombreDia(t, ahora = Date.now()) {
  const d = inicioDia(t);
  if (d === inicioDia(ahora)) return 'Hoy';
  if (d === sumarDias(ahora, -1)) return 'Ayer';
  return `${DIAS[new Date(t).getDay()]} ${fDia(t)}`;
}
function rangoSemana(ini) {
  const a = new Date(ini), b = new Date(sumarDias(ini, 6));
  return a.getMonth() === b.getMonth() ? `${a.getDate()} al ${b.getDate()} de ${MESES[b.getMonth()]}` : `${fDia(a)} al ${fDia(b)}`;
}

// ---------- Guardado ----------
const CLAVE = 'mi-azucar-v1';
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const datosVacios = () => ({ version: 1, ajustes: { nombre: '', rangos: structuredClone(RANGOS_INICIALES), confirmados: false }, registros: [] });

function rangosValidos(r) {
  return !!r && ['antes', 'despues'].every((k) => Array.isArray(r[k]) && r[k].length === 3
    && r[k].every((x) => Number.isInteger(x) && x >= VALOR_MIN && x <= VALOR_MAX) && r[k][0] < r[k][1] && r[k][1] < r[k][2]);
}
// Devuelve el registro limpio, o null si no es válido (sirve también para copias importadas).
function limpiarRegistro(r) {
  if (!r || typeof r !== 'object' || !Number.isFinite(r.t) || r.t <= 0 || r.t > 8e15) return null;
  const base = { id: typeof r.id === 'string' && /^[a-z0-9]{6,30}$/.test(r.id) ? r.id : nuevoId(), tipo: r.tipo, t: r.t };
  if (r.ejemplo === true) base.ejemplo = true;
  if (r.tipo === 'glucosa') {
    return Number.isInteger(r.valor) && r.valor >= VALOR_MIN && r.valor <= VALOR_MAX && Object.hasOwn(MOMENTOS, r.momento)
      ? { ...base, valor: r.valor, momento: r.momento } : null;
  }
  if (r.tipo === 'insulina') {
    return Number.isInteger(r.unidades) && r.unidades >= 1 && r.unidades <= 99 && Object.hasOwn(INSULINAS, r.insulina)
      ? { ...base, insulina: r.insulina, unidades: r.unidades } : null;
  }
  if (r.tipo === 'comida') {
    const alimentos = Array.isArray(r.alimentos) ? ALIMENTOS.filter((a) => r.alimentos.includes(a)) : [];
    return COMIDAS.includes(r.comida) && alimentos.length ? { ...base, comida: r.comida, alimentos } : null;
  }
  return null;
}
function limpiarDatos(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.registros)) return null;
  const d = datosVacios(), a = x.ajustes || {};
  if (typeof a.nombre === 'string') d.ajustes.nombre = a.nombre.slice(0, 30);
  if (rangosValidos(a.rangos)) { d.ajustes.rangos = { antes: [...a.rangos.antes], despues: [...a.rangos.despues] }; d.ajustes.confirmados = a.confirmados === true; }
  const vistos = new Set();
  d.registros = x.registros.map(limpiarRegistro).filter((r) => r && !vistos.has(r.id) && vistos.add(r.id)).sort((p, q) => p.t - q.t);
  return d;
}

const Datos = {
  actual: datosVacios(),
  leer() {
    let texto = null;
    try { texto = localStorage.getItem(CLAVE); } catch { return false; }
    if (texto === null) { this.actual = datosVacios(); return true; }
    let d = null;
    try { d = limpiarDatos(JSON.parse(texto)); } catch { /* contenido dañado */ }
    if (!d) { // no se pierde lo que había: queda aparte
      try { localStorage.setItem(CLAVE + '-danado-' + Date.now(), texto); } catch { /* sin espacio */ }
      d = datosVacios();
    }
    this.actual = d;
    return true;
  },
  // Vuelve a leer antes de cambiar, por si la app está abierta dos veces.
  cambiar(fn) {
    if (!this.leer()) return false;
    const copia = structuredClone(this.actual);
    fn(copia);
    copia.registros.sort((p, q) => p.t - q.t);
    try { localStorage.setItem(CLAVE, JSON.stringify(copia)); } catch { return false; }
    this.actual = copia;
    return true;
  },
  guardar(reg) {
    const r = limpiarRegistro(reg);
    return !!r && this.cambiar((d) => { d.registros = d.registros.filter((x) => x.id !== r.id).concat(r); });
  },
  de(tipo, desde = -Infinity, hasta = Infinity) {
    return this.actual.registros.filter((r) => r.tipo === tipo && r.t >= desde && r.t < hasta);
  },
};

// ---------- Tendencia ----------
const suben = (alimentos) => alimentos.filter((a) => CARBOHIDRATOS[a] >= 12);
function parecido(a, b) {
  const A = new Set(suben(a)), B = new Set(suben(b));
  if (!A.size && !B.size) return 1;
  const comunes = [...A].filter((x) => B.has(x)).length;
  return comunes / (A.size + B.size - comunes);
}
const VIGENCIA = 3 * HORA, PARECIDAS_MIN = 3;
const ultimaGlucosa = (registros, t) => registros.filter((r) => r.tipo === 'glucosa' && r.t <= t).at(-1) || null;

// Comidas pasadas con una medición previa (máx. 3 h) y otra "después de comer" entre 45 min y 4 h.
function comidasMedidas(registros, exceptoId) {
  const comidas = registros.filter((r) => r.tipo === 'comida' && r.id !== exceptoId);
  return comidas.map((c) => {
    const previa = ultimaGlucosa(registros, c.t);
    if (!previa || c.t - previa.t > VIGENCIA) return null;
    const siguiente = comidas.find((o) => o.t > c.t);
    const post = registros
      .filter((r) => r.tipo === 'glucosa' && r.momento === 'despues' && r.t >= c.t + 45 * MIN && r.t <= c.t + 4 * HORA && (!siguiente || r.t <= siguiente.t))
      .sort((p, q) => Math.abs(p.t - c.t - 2 * HORA) - Math.abs(q.t - c.t - 2 * HORA))[0];
    return post ? { t: c.t, alimentos: c.alimentos, momento: previa.momento, subida: post.valor - previa.valor } : null;
  }).filter(Boolean);
}
function tendencia(alimentos, t, registros, ajustes, exceptoId) {
  const ultima = ultimaGlucosa(registros, t);
  const vigente = !!ultima && t - ultima.t <= VIGENCIA;
  const res = { ultima, vigente, tipo: 'nada', escala: null };
  if (!alimentos.length) return res;
  res.principales = suben(alimentos).filter((a) => CARBOHIDRATOS[a] >= 20).sort((a, b) => CARBOHIDRATOS[b] - CARBOHIDRATOS[a]).slice(0, 3);
  // Se comparan solo comidas pasadas con el mismo punto de partida (antes/ayunas o después).
  const grupo = (m) => (m === 'despues' ? 'despues' : 'antes');
  const parecidas = ultima ? comidasMedidas(registros, exceptoId)
    .filter((c) => c.t < t && grupo(c.momento) === grupo(ultima.momento) && parecido(c.alimentos, alimentos) >= 0.5) : [];
  res.parecidas = parecidas.length;
  if (vigente && parecidas.length >= PARECIDAS_MIN) {
    res.tipo = 'propia';
    res.subida = promedio(parecidas.map((c) => c.subida));
    res.llegada = Math.max(0, ultima.valor + res.subida);
    res.nivel = nivel(res.llegada, 'despues', ajustes);
    res.escala = res.subida <= 30 ? 0 : res.subida <= 60 ? 1 : 2;
  } else {
    const gramos = alimentos.reduce((s, a) => s + (CARBOHIDRATOS[a] || 0), 0);
    res.tipo = 'general';
    res.escala = gramos <= 15 ? 0 : gramos <= 45 ? 1 : 2;
  }
  return res;
}

// ---------- Datos de ejemplo (para probar la app) ----------
function registrosEjemplo(ahora = Date.now()) {
  const out = [];
  const azar = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
  const varia = (n) => Math.round((azar() - 0.5) * 2 * n);
  for (let d = 20; d >= 0; d--) {
    const dia = new Date(sumarDias(ahora, -d));
    const a = (h, m, datos) => {
      const t = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m).getTime();
      if (t <= ahora) out.push({ id: nuevoId(), t, ejemplo: true, ...datos });
    };
    const ay = 104 + varia(16), co = d === 9 ? 64 : 116 + varia(16);
    a(7, 30, { tipo: 'glucosa', valor: ay, momento: 'ayunas' });
    a(8, 0, { tipo: 'insulina', insulina: 'glargina', unidades: 20 });
    a(8, 10, { tipo: 'comida', comida: 'Desayuno', alimentos: ['Huevo', 'Frijoles', d % 2 ? 'Pan' : 'Avena', 'Café'] });
    a(10, 10, { tipo: 'glucosa', valor: ay + 44 + varia(14), momento: 'despues' });
    a(13, 45, { tipo: 'glucosa', valor: co, momento: 'antes' });
    a(13, 50, { tipo: 'insulina', insulina: 'rapida', unidades: 8 });
    a(14, 0, { tipo: 'comida', comida: 'Comida', alimentos: d % 3 ? ['Pollo', 'Tortillas', 'Arroz', 'Agua'] : ['Carne de res', 'Tortillas', 'Arroz', 'Refresco'] });
    a(16, 0, { tipo: 'glucosa', valor: d === 6 ? 268 : co + (d % 3 ? 52 : 84) + varia(16), momento: 'despues' });
  }
  return out;
}
