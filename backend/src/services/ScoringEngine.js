/**
 * ScoringEngine - HU-06
 * Motor de evaluación que lee parámetros dinámicos desde regla_evaluacion (BD).
 * NO usa valores hardcoded. Cada convocatoria tiene sus propias reglas.
 *
 * Las 6 categorías: experiencia, formacion, distinciones, produccion, ponencias, investigacion
 * condiciones_json contiene los multiplicadores/topes por categoría.
 */

const { ReglaEvaluacion } = require('../models');

// Defaults usados solo si una regla no define condiciones_json
const CONDICIONES_DEFAULT = {
  experiencia:   { pts_por_anio_docente: 2, pts_por_anio_previa: 1, tope_anios: 10 },
  formacion:     { pregrado: 10, especializacion: 20, maestria: 35, doctorado: 40 },
  distinciones:  { pts_por_distincion: 5, max_distinciones: 2 },
  produccion:    { a1: 10, a2: 5, c: 2, libro: 20, capitulo: 5, patente: 10, variedad: 5 },
  ponencias:     { internacional: 5, nacional: 2 },
  investigacion: { investigador: 15, coinvestigador: 10 }
};

function num(v) { return parseFloat(v) || 0; }

function calcularCategoria(categoria, datos, puntajeMaximo, condiciones) {
  const c = condiciones || CONDICIONES_DEFAULT[categoria] || {};
  let pts = 0;
  const detalle = [];

  switch (categoria) {
    case 'experiencia': {
      const docente = num(datos.experiencia_docente_anios);
      const previa = num(datos.experiencia_previa_anios);
      const ptsDocente = docente * (c.pts_por_anio_docente ?? 2);
      const ptsPrevia = previa * (c.pts_por_anio_previa ?? 1);
      pts = ptsDocente + ptsPrevia;
      detalle.push(`Exp. Docente ${docente} años: +${ptsDocente.toFixed(0)}pts`);
      detalle.push(`Exp. Previa ${previa} años: +${ptsPrevia.toFixed(0)}pts`);
      break;
    }
    case 'formacion': {
      const f = (datos.formacion_maxima || '').toLowerCase();
      if (f.includes('doctor') || f.includes('phd')) { pts = c.doctorado ?? 40; detalle.push('Doctorado'); }
      else if (f.includes('maestr') || f.includes('mag/ster') || f.includes('máster') || f.includes('master')) { pts = c.maestria ?? 35; detalle.push('Maestría'); }
      else if (f.includes('especial')) { pts = c.especializacion ?? 20; detalle.push('Especialización'); }
      else if (f.includes('pregrado') || f.includes('profesional') || f.includes('licen')) { pts = c.pregrado ?? 10; detalle.push('Pregrado'); }
      else { pts = c.pregrado ?? 10; detalle.push('Formación base'); }
      break;
    }
    case 'distinciones': {
      const n = num(datos.num_distinciones);
      const max = c.max_distinciones ?? 2;
      const cuenta = Math.min(n, max);
      pts = cuenta * (c.pts_por_distincion ?? 5);
      detalle.push(`Reconocimiento académico: +${pts.toFixed(0)}pts`);
      break;
    }
    case 'produccion': {
      const a1 = num(datos.num_articulos_a1) * (c.a1 ?? 10);
      const a2 = num(datos.num_articulos_a2) * (c.a2 ?? 5);
      const ac = num(datos.num_articulos_c) * (c.c ?? 2);
      const libro = num(datos.num_libros) * (c.libro ?? 20);
      const cap = num(datos.num_capitulos_libro) * (c.capitulo ?? 5);
      const pat = num(datos.num_patentes) * (c.patente ?? 10);
      const vari = num(datos.num_variedades) * (c.variedad ?? 5);
      pts = a1 + a2 + ac + libro + cap + pat + vari;
      if (datos.num_articulos_a1) detalle.push(`Art. A1 (x${datos.num_articulos_a1}): +${a1}pts`);
      if (datos.num_articulos_a2) detalle.push(`Art. A2 (x${datos.num_articulos_a2}): +${a2}pts`);
      if (datos.num_libros) detalle.push(`Libro: +${libro}pts`);
      break;
    }
    case 'ponencias': {
      const int = num(datos.num_ponencias_int) * (c.internacional ?? 5);
      const nac = num(datos.num_ponencias_nac) * (c.nacional ?? 2);
      pts = int + nac;
      if (datos.num_ponencias_int) detalle.push(`Internacionales x${datos.num_ponencias_int}: +${int}pts`);
      if (datos.num_ponencias_nac) detalle.push(`Nacionales x${datos.num_ponencias_nac}: +${nac}pts`);
      break;
    }
    case 'investigacion': {
      const inv = num(datos.num_inv_investigador) * (c.investigador ?? 15);
      const coinv = num(datos.num_inv_coinvestigador) * (c.coinvestigador ?? 10);
      pts = inv + coinv;
      if (datos.num_inv_investigador) detalle.push(`Investigador x${datos.num_inv_investigador}: +${inv}pts`);
      if (datos.num_inv_coinvestigador) detalle.push(`Co-investigador x${datos.num_inv_coinvestigador}: +${coinv}pts`);
      break;
    }
  }

  // Aplicar tope del puntaje máximo de la categoría
  const ptsFinales = Math.min(pts, puntajeMaximo);
  return {
    categoria,
    puntaje_obtenido: parseFloat(ptsFinales.toFixed(2)),
    puntaje_maximo: puntajeMaximo,
    observacion: detalle.join(' · ')
  };
}

/**
 * Evalúa una postulación leyendo las reglas de la convocatoria desde BD.
 * @param {Object} datos - registro de datos_extraidos
 * @param {Number} idConvocatoria
 * @returns {Object} { puntaje_total, puntaje_maximo, estado_resultado, detalles[] }
 */
async function evaluar(datos, idConvocatoria, umbralAprobacion = 75) {
  // Leer reglas dinámicas de la BD (HU-09)
  const reglas = await ReglaEvaluacion.findAll({
    where: { id_convocatoria: idConvocatoria, activa: true }
  });

  const categorias = ['experiencia', 'formacion', 'distinciones', 'produccion', 'ponencias', 'investigacion'];
  const detalles = [];
  let puntajeTotal = 0;
  let puntajeMaximoTotal = 0;

  for (const cat of categorias) {
    const regla = reglas.find(r => r.categoria === cat);
    const puntajeMax = regla ? regla.puntaje_maximo : (CONDICIONES_DEFAULT[cat] ? 25 : 0);
    let condiciones = null;
    if (regla && regla.condiciones_json) {
      try { condiciones = JSON.parse(regla.condiciones_json); } catch (e) { condiciones = null; }
    }
    const resultado = calcularCategoria(cat, datos, puntajeMax, condiciones);
    detalles.push(resultado);
    puntajeTotal += resultado.puntaje_obtenido;
    puntajeMaximoTotal += puntajeMax;
  }

  puntajeTotal = parseFloat(puntajeTotal.toFixed(2));
  const porcentaje = puntajeMaximoTotal > 0 ? (puntajeTotal / puntajeMaximoTotal) * 100 : 0;
  const estado = porcentaje >= umbralAprobacion ? 'aceptado' : 'rechazado';

  return {
    puntaje_total: puntajeTotal,
    puntaje_maximo: puntajeMaximoTotal,
    porcentaje: parseFloat(porcentaje.toFixed(1)),
    estado_resultado: estado,
    detalles
  };
}

module.exports = { evaluar, calcularCategoria, CONDICIONES_DEFAULT };
