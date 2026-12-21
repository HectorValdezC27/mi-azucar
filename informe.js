// Archivos para enviar: informe PDF, tabla CSV y copia de seguridad. Se crean dentro del teléfono.

// ---------- PDF mínimo (texto, líneas y formas), sin bibliotecas ----------
class PDF {
  constructor() { this.W = 612; this.H = 792; this.paginas = []; this.nueva(); }
  nueva() { this.c = []; this.paginas.push(this.c); }
  static hex(h) { return [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' '); }
  ancho(txt, tam, negrita) {
    PDF.ctx ||= document.createElement('canvas').getContext('2d');
    PDF.ctx.font = `${negrita ? 'bold ' : ''}100px Helvetica, Arial, sans-serif`;
    return PDF.ctx.measureText(txt).width * tam / 100;
  }
  texto(x, y, txt, { tam = 10, negrita = false, color = '#2B3445', alinear = 'izq' } = {}) {
    const s = String(txt).replace(/[−–—]/g, '-').replace(/[^\x20-\xFF]/g, '?');
    if (alinear === 'der') x -= this.ancho(s, tam, negrita);
    if (alinear === 'centro') x -= this.ancho(s, tam, negrita) / 2;
    this.c.push(`BT /${negrita ? 'F2' : 'F1'} ${tam} Tf ${PDF.hex(color)} rg ${x.toFixed(1)} ${(this.H - y).toFixed(1)} Td (${s.replace(/[\\()]/g, '\\$&')}) Tj ET`);
  }
  caja(x, y, w, h, color) { if (w > 0 && h > 0) this.c.push(`${PDF.hex(color)} rg ${x.toFixed(1)} ${(this.H - y - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`); }
  linea(x1, y1, x2, y2, color = '#C9D3E1', g = 0.7, punteada = false) {
    this.c.push(`${PDF.hex(color)} RG ${g} w ${punteada ? '[4 3]' : '[]'} 0 d ${x1.toFixed(1)} ${(this.H - y1).toFixed(1)} m ${x2.toFixed(1)} ${(this.H - y2).toFixed(1)} l S`);
  }
  punto(x, y, r, color) {
    const k = r * 0.5523, Y = this.H - y, n = (v) => v.toFixed(2);
    this.c.push(`${PDF.hex(color)} rg ${n(x - r)} ${n(Y)} m ${n(x - r)} ${n(Y + k)} ${n(x - k)} ${n(Y + r)} ${n(x)} ${n(Y + r)} c ${n(x + k)} ${n(Y + r)} ${n(x + r)} ${n(Y + k)} ${n(x + r)} ${n(Y)} c ${n(x + r)} ${n(Y - k)} ${n(x + k)} ${n(Y - r)} ${n(x)} ${n(Y - r)} c ${n(x - k)} ${n(Y - r)} ${n(x - r)} ${n(Y - k)} ${n(x - r)} ${n(Y)} c f`);
  }
  renglones(txt, ancho, tam) {
    const out = ['']; 
    for (const p of txt.split(' ')) {
      const prueba = out.at(-1) ? out.at(-1) + ' ' + p : p;
      if (out.at(-1) && this.ancho(prueba, tam) > ancho) out.push(p); else out[out.length - 1] = prueba;
    }
    return out;
  }
  bytes() {
    const n = this.paginas.length, obj = [];
    obj[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    obj[2] = `<< /Type /Pages /Count ${n} /Kids [${this.paginas.map((_, i) => `${5 + 2 * i} 0 R`).join(' ')}] >>`;
    obj[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    obj[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    this.paginas.forEach((c, i) => {
      const s = c.join('\n');
      obj[5 + 2 * i] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`;
      obj[6 + 2 * i] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
    });
    let doc = '%PDF-1.4\n'; const pos = [];
    for (let i = 1; i < obj.length; i++) { pos[i] = doc.length; doc += `${i} 0 obj\n${obj[i]}\nendobj\n`; }
    const x = doc.length;
    doc += `xref\n0 ${obj.length}\n0000000000 65535 f \n${pos.slice(1).map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
    return Uint8Array.from(doc, (ch) => ch.charCodeAt(0));
  }
}

function descripcion(r, ajustes) {
  if (r.tipo === 'glucosa') return { tipo: 'Azúcar', valor: `${r.valor} mg/dL`, nivel: nivel(r.valor, r.momento, ajustes), detalle: MOMENTOS[r.momento] };
  if (r.tipo === 'insulina') return { tipo: 'Insulina', valor: `${r.unidades} u`, detalle: INSULINAS[r.insulina].nombre };
  return { tipo: 'Comida', valor: '', detalle: `${r.comida}: ${r.alimentos.join(', ')}` };
}

function informePDF({ registros, ajustes }, desde, hasta) {
  const p = new PDF(), X = 42, D = 570;
  const regs = registros.filter((r) => r.t >= desde && r.t <= hasta);
  const glu = regs.filter((r) => r.tipo === 'glucosa'), ins = regs.filter((r) => r.tipo === 'insulina');
  const s = resumen(glu, ajustes);
  let y = 54;
  const espacio = (alto) => { if (y + alto > 738) { p.nueva(); y = 54; } };
  const titulo = (t) => { espacio(60); y += 12; p.texto(X, y, t, { tam: 13, negrita: true }); y += 6; p.linea(X, y, D, y); y += 16; };
  const tabla = (cols, filas) => {
    const cab = () => { cols.forEach(([t, x]) => p.texto(X + x, y, t, { tam: 9, negrita: true, color: '#4A5568' })); y += 15; };
    cab();
    for (const f of filas) {
      const alto = Math.max(1, ...f.map((c) => (Array.isArray(c?.t) ? c.t.length : 1))) * 12 + 3;
      if (y + alto > 738) { p.nueva(); y = 54; cab(); }
      f.forEach((c, i) => {
        const o = c && c.t !== undefined ? c : { t: c };
        (Array.isArray(o.t) ? o.t : [o.t ?? '-']).forEach((l, j) => p.texto(X + cols[i][1], y + 12 * j, l, { tam: 9.5, color: o.color, negrita: !!o.color }));
      });
      y += alto;
    }
  };

  p.texto(X, y, 'Informe de azúcar en sangre', { tam: 20, negrita: true }); y += 20;
  const dias = `${fFecha(desde)} al ${fFecha(hasta)}`;
  p.texto(X, y, `${ajustes.nombre ? ajustes.nombre + ' · ' : ''}Del ${dias}`, { tam: 11, color: '#4A5568' }); y += 10;
  if (regs.some((r) => r.ejemplo)) {
    p.caja(X, y, D - X, 20, '#A82626'); p.texto(X + 8, y + 14, 'INCLUYE DATOS DE EJEMPLO. No usar como informe real.', { negrita: true, color: '#FFFFFF' }); y += 24;
  }
  titulo('Resumen');
  y += 6;
  const cajas = [['Promedio', s.promedio === null ? '-' : `${s.promedio} mg/dL`], ['En rango normal', s.enRango === null ? '-' : `${s.enRango}%`],
    ['Mediciones', s.n], ['Más baja', s.min ?? '-'], ['Más alta', s.max ?? '-']];
  cajas.forEach(([t, v], i) => { p.texto(X + i * 106, y, t, { tam: 9, color: '#4A5568' }); p.texto(X + i * 106, y + 18, v, { tam: 15, negrita: true }); });
  y += 36;
  if (s.n) {
    let x = X;
    s.cuenta.forEach((c, i) => { const w = c / s.n * (D - X); p.caja(x, y, w, 12, NIVELES[i].fondo); x += w; });
    y += 25;
    s.cuenta.forEach((c, i) => { p.caja(X + i * 132, y - 8, 8, 8, NIVELES[i].fondo); p.texto(X + 13 + i * 132, y, `${NIVELES[i].nombre}: ${c} (${Math.round(c / s.n * 100)}%)`, { tam: 9.5 }); });
    y += 10;

    titulo('Mediciones del periodo');
    const alto = 150, izq = X + 26, tope = Math.max(300, s.max + 10), b = y;
    const ini = inicioDia(desde), fin = sumarDias(hasta, 1);
    const Y = (v) => b + alto - Math.max(0, v - 40) / (tope - 40) * alto, PX = (t) => izq + 4 + (t - ini) / (fin - ini) * (D - izq - 8);
    const [l0, l1, l2] = ajustes.rangos.despues;
    [[l2, tope, '#F4CFCF'], [l1, l2, '#F9E2DA'], [l0, l1, '#D9EDE1'], [40, l0, '#D8E5F5']].forEach(([a, c, col]) => p.caja(izq, Y(c), D - izq, Y(a) - Y(c), col));
    [l0, l1, l2].forEach((v) => p.texto(izq - 5, Y(v) + 3, v, { tam: 8, alinear: 'der', color: '#4A5568' }));
    p.linea(izq, Y(ajustes.rangos.antes[1]), D, Y(ajustes.rangos.antes[1]), '#2F6DB5', 0.8, true);
    glu.forEach((r) => p.punto(PX(r.t), Y(r.valor), 2.4, r.momento === 'despues' ? '#D04545' : '#2F6DB5'));
    y += alto + 13;
    p.texto(izq, y, fDia(ini), { tam: 8, color: '#4A5568' }); p.texto(D, y, fDia(hasta), { tam: 8, color: '#4A5568', alinear: 'der' }); y += 14;
    p.punto(X + 4, y - 3, 3, '#2F6DB5'); p.texto(X + 12, y, 'En ayunas o antes de comer', { tam: 9 });
    p.punto(X + 154, y - 3, 3, '#D04545'); p.texto(X + 162, y, 'Después de comer', { tam: 9 });
    p.texto(X + 254, y, `Franjas: rangos después de comer. Línea punteada: ${ajustes.rangos.antes[1]}, antes de comer`, { tam: 8, color: '#4A5568' }); y += 6;

    const fila = (n, l) => { const q = resumen(l, ajustes); return [n, q.n, q.promedio, q.min, q.max, q.enRango === null ? '-' : q.enRango + '%']; };
    const cols = (n) => [[n, 0], ['Mediciones', 170], ['Promedio', 250], ['Más baja', 325], ['Más alta', 395], ['En rango', 465]];
    titulo('Por momento');
    tabla(cols('Momento'), Object.keys(MOMENTOS).map((m) => fila(MOMENTOS[m], glu.filter((r) => r.momento === m))));
    titulo('Por horario');
    const h = (r) => new Date(r.t).getHours();
    tabla(cols('Horario'), [['Mañana (5 AM a 12 PM)', 5, 12], ['Tarde (12 PM a 7 PM)', 12, 19], ['Noche (7 PM a 12 AM)', 19, 24], ['Madrugada (12 AM a 5 AM)', 0, 5]]
      .map(([n, a, c]) => fila(n, glu.filter((r) => h(r) >= a && h(r) < c))));
    const extremos = glu.filter((r) => ['baja', 'alta'].includes(nivel(r.valor, r.momento, ajustes).id));
    titulo(`Mediciones bajas y altas (${extremos.length})`);
    if (extremos.length) tabla([['Fecha', 0], ['Hora', 80], ['Valor', 150], ['Nivel', 230], ['Momento', 310]],
      extremos.toReversed().map((r) => { const q = descripcion(r, ajustes); return [fFecha(r.t), fHora(r.t), q.valor, { t: q.nivel.nombre, color: q.nivel.color }, q.detalle]; }));
    else { p.texto(X, y, 'Ninguna en este periodo.'); y += 14; }
  }
  if (ins.length) {
    titulo('Insulina aplicada');
    tabla([['Tipo', 0], ['Dosis', 170], ['Total', 250], ['Promedio por dosis', 325]], Object.keys(INSULINAS).map((k) => {
      const l = ins.filter((r) => r.insulina === k).map((r) => r.unidades), tot = l.reduce((a, b) => a + b, 0);
      return [INSULINAS[k].nombre, l.length, `${tot} u`, l.length ? `${(tot / l.length).toFixed(1)} u` : '-'];
    }));
  }
  titulo('Notas');
  const R = ajustes.rangos;
  [`Rangos usados (mg/dL): ayunas y antes de comer, normal ${R.antes[0]} a ${R.antes[1]}, elevada hasta ${R.antes[2]}; después de comer, normal ${R.despues[0]} a ${R.despues[1]}, elevada hasta ${R.despues[2]}.`,
    ajustes.confirmados ? 'Rangos marcados en la app como indicados por su médico.' : 'Son rangos generales, todavía no confirmados por su médico.',
    'Datos anotados a mano por la persona. Los porcentajes son de mediciones, no de tiempo.'].flatMap((t) => p.renglones(t, D - X, 8.5)).forEach((t) => { p.texto(X, y, t, { tam: 8.5, color: '#4A5568' }); y += 12; });
  titulo('Todos los registros');
  tabla([['Fecha', 0], ['Hora', 70], ['Registro', 130], ['Valor', 195], ['Nivel', 260], ['Detalle', 320]], regs.toReversed().map((r) => {
    const q = descripcion(r, ajustes);
    return [fFecha(r.t), fHora(r.t), q.tipo, q.valor, q.nivel ? { t: q.nivel.nombre, color: q.nivel.color } : ' ', { t: p.renglones(q.detalle, D - X - 320, 9.5) }];
  }));
  p.paginas.forEach((c, i) => { p.c = c; p.texto(D, 768, `Página ${i + 1} de ${p.paginas.length}`, { tam: 8.5, color: '#4A5568', alinear: 'der' }); });
  return new File([p.bytes()], `informe-azucar-${fISO(hasta)}.pdf`, { type: 'application/pdf' });
}

function tablaCSV({ registros, ajustes }, desde, hasta) {
  const celda = (v) => (/[",\n]/.test(v) ? `"${String(v).replaceAll('"', '""')}"` : v);
  const filas = registros.filter((r) => r.t >= desde && r.t <= hasta).map((r) => [fISO(r.t), `${dos(new Date(r.t).getHours())}:${dos(new Date(r.t).getMinutes())}`,
    descripcion(r, ajustes).tipo, r.valor ?? '', r.valor ? nivel(r.valor, r.momento, ajustes).nombre : '', r.momento ? MOMENTOS[r.momento] : '',
    r.insulina ? INSULINAS[r.insulina].nombre : '', r.unidades ?? '', r.comida ?? '', (r.alimentos || []).join(', '), r.ejemplo ? 'Sí' : '']);
  const cab = ['Fecha', 'Hora', 'Registro', 'Azúcar (mg/dL)', 'Nivel', 'Momento', 'Insulina', 'Unidades', 'Comida', 'Alimentos', 'Dato de ejemplo'];
  return new File(['\ufeff' + [cab, ...filas].map((f) => f.map(celda).join(',')).join('\r\n')], `registros-azucar-${fISO(hasta)}.csv`, { type: 'text/csv' });
}

const copiaSeguridad = (datos) => new File([JSON.stringify(datos)], `copia-mi-azucar-${fISO(Date.now())}.json`, { type: 'application/json' });
