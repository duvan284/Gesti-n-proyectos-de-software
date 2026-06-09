const fs = require('fs');
const {
  Usuario, Convocatoria, Postulacion, HojaDeVida, DatosExtraidos,
  Evaluacion, DetalleEvaluacion, ReglaEvaluacion, Soporte, sequelize
} = require('../models');
const ScoringEngine = require('../services/ScoringEngine');
const { QueryTypes } = require('sequelize');

// ============ HU-08: GESTIÓN DE CONVOCATORIAS ============

async function listarConvocatorias(req, res) {
  try {
    const convocatorias = await Convocatoria.findAll({ order: [['id_convocatoria', 'DESC']] });
    const resultado = [];
    for (const c of convocatorias) {
      const totalAspirantes = await Postulacion.count({ where: { id_convocatoria: c.id_convocatoria } });
      resultado.push({
        id_convocatoria: c.id_convocatoria,
        nombre: c.nombre,
        descripcion: c.descripcion,
        fecha_inicio: c.fecha_inicio,
        fecha_cierre: c.fecha_cierre,
        estado: c.estado,
        total_aspirantes: totalAspirantes
      });
    }
    const activas = convocatorias.filter(c => c.estado === 'activa').length;
    const cerradas = convocatorias.filter(c => c.estado === 'cerrada').length;
    res.json({ exito: true, convocatorias: resultado, resumen: { total: convocatorias.length, activas, cerradas } });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

async function crearConvocatoria(req, res) {
  const t = await sequelize.transaction();
  try {
    const { nombre, descripcion, fecha_inicio, fecha_cierre, umbral_aprobacion } = req.body;
    if (!nombre || !fecha_inicio || !fecha_cierre) {
      await t.rollback();
      return res.status(400).json({ exito: false, error: 'Faltan campos obligatorios' });
    }

    const convocatoria = await Convocatoria.create({
      nombre, descripcion, fecha_inicio, fecha_cierre,
      estado: 'activa',
      id_admin: req.usuario.id_usuario
    }, { transaction: t });

    // Generar 6 reglas por defecto (HU-08 dice: Exp:20, Form:40, Dist:10, Prod:50, Pon:10, Inv:20)
    const reglasDefault = [
      { categoria: 'experiencia', puntaje_maximo: 20 },
      { categoria: 'formacion', puntaje_maximo: 40 },
      { categoria: 'distinciones', puntaje_maximo: 10 },
      { categoria: 'produccion', puntaje_maximo: 50 },
      { categoria: 'ponencias', puntaje_maximo: 10 },
      { categoria: 'investigacion', puntaje_maximo: 20 }
    ];
    for (const r of reglasDefault) {
      await ReglaEvaluacion.create({
        id_convocatoria: convocatoria.id_convocatoria,
        categoria: r.categoria,
        puntaje_maximo: r.puntaje_maximo,
        condiciones_json: JSON.stringify(ScoringEngine.CONDICIONES_DEFAULT[r.categoria]),
        activa: true
      }, { transaction: t });
    }

    await t.commit();
    res.status(201).json({ exito: true, convocatoria });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ exito: false, error: err.message });
  }
}

// ============ HU-09: CONFIGURAR REGLAS ============

async function obtenerReglas(req, res) {
  try {
    const { id_convocatoria } = req.params;
    const reglas = await ReglaEvaluacion.findAll({
      where: { id_convocatoria },
      order: [['id_regla', 'ASC']]
    });
    const sumaMaximos = reglas.reduce((s, r) => s + (r.puntaje_maximo || 0), 0);
    res.json({ exito: true, reglas, suma_maximos: sumaMaximos });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

async function actualizarReglas(req, res) {
  const t = await sequelize.transaction();
  try {
    const { reglas } = req.body; // [{ id_regla, puntaje_maximo, condiciones_json }]
    for (const r of reglas) {
      await ReglaEvaluacion.update(
        {
          puntaje_maximo: r.puntaje_maximo,
          condiciones_json: typeof r.condiciones_json === 'object'
            ? JSON.stringify(r.condiciones_json) : r.condiciones_json
        },
        { where: { id_regla: r.id_regla }, transaction: t }
      );
    }
    await t.commit();
    res.json({ exito: true, mensaje: 'Reglas actualizadas' });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ exito: false, error: err.message });
  }
}

// ============ HU-06: EVALUACIÓN AUTOMÁTICA ============

async function evaluarPostulacion(req, res) {
  const t = await sequelize.transaction();
  try {
    const { id_postulacion } = req.params;
    const postulacion = await Postulacion.findByPk(id_postulacion);
    if (!postulacion) {
      await t.rollback();
      return res.status(404).json({ exito: false, error: 'Postulación no encontrada' });
    }

    const hoja = await HojaDeVida.findOne({ where: { id_postulacion } });
    if (!hoja) {
      await t.rollback();
      return res.status(400).json({ exito: false, error: 'Sin hoja de vida' });
    }
    const datos = await DatosExtraidos.findOne({ where: { id_hoja: hoja.id_hoja } });
    if (!datos) {
      await t.rollback();
      return res.status(400).json({ exito: false, error: 'CV no procesado aún' });
    }

    // Ejecutar ScoringEngine con reglas dinámicas
    const resultado = await ScoringEngine.evaluar(datos, postulacion.id_convocatoria);

    // Guardar evaluación
    let evaluacion = await Evaluacion.findOne({ where: { id_postulacion } });
    if (evaluacion) {
      await evaluacion.update({
        puntaje_total: resultado.puntaje_total,
        puntaje_maximo: resultado.puntaje_maximo,
        estado_resultado: resultado.estado_resultado,
        fecha_actualizacion: new Date()
      }, { transaction: t });
      await DetalleEvaluacion.destroy({ where: { id_evaluacion: evaluacion.id_evaluacion }, transaction: t });
    } else {
      evaluacion = await Evaluacion.create({
        id_postulacion,
        puntaje_total: resultado.puntaje_total,
        puntaje_maximo: resultado.puntaje_maximo,
        estado_resultado: resultado.estado_resultado,
        evaluado_manualmente: false
      }, { transaction: t });
    }

    // Guardar detalles por categoría
    for (const det of resultado.detalles) {
      await DetalleEvaluacion.create({
        id_evaluacion: evaluacion.id_evaluacion,
        categoria: det.categoria,
        puntaje_obtenido: det.puntaje_obtenido,
        puntaje_maximo: det.puntaje_maximo,
        observacion: det.observacion
      }, { transaction: t });
    }

    postulacion.estado = 'en_proceso';
    await postulacion.save({ transaction: t });

    await t.commit();
    res.json({ exito: true, resultado, id_evaluacion: evaluacion.id_evaluacion });
  } catch (err) {
    await t.rollback();
    console.error('Error evaluar:', err);
    res.status(500).json({ exito: false, error: err.message });
  }
}

// Vista previa de scoring (sin guardar) - usado en HU-05, HU-12
async function previsualizarScoring(req, res) {
  try {
    const { id_convocatoria } = req.query;
    const datos = req.body;
    const conv = id_convocatoria || (await Convocatoria.findOne({ where: { estado: 'activa' } }))?.id_convocatoria;
    const resultado = await ScoringEngine.evaluar(datos, conv);
    res.json({ exito: true, resultado });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

// ============ HU-10: RANKING DE ASPIRANTES ============

async function rankingAspirantes(req, res) {
  try {
    const { buscar, estado, puntaje_min } = req.query;

    // Usar la vista v_ranking_aspirantes
    let query = 'SELECT * FROM v_ranking_aspirantes WHERE 1=1';
    const replacements = {};

    if (buscar) {
      query += ' AND (nombre LIKE :buscar OR apellido LIKE :buscar OR correo LIKE :buscar)';
      replacements.buscar = `%${buscar}%`;
    }
    if (estado && estado !== 'todos') {
      query += ' AND estado_resultado = :estado';
      replacements.estado = estado;
    }
    if (puntaje_min) {
      query += ' AND puntaje_total >= :puntaje_min';
      replacements.puntaje_min = parseFloat(puntaje_min);
    }
    query += ' ORDER BY puntaje_total DESC';

    let aspirantes;
    try {
      aspirantes = await sequelize.query(query, { replacements, type: QueryTypes.SELECT });
    } catch (e) {
      // Fallback si la vista no existe: construir desde tablas
      aspirantes = await rankingFallback(buscar, estado, puntaje_min);
    }

    // Para cada aspirante obtener detalle por categoría
    const detallados = [];
    for (const a of aspirantes) {
      const evalu = await Evaluacion.findOne({
        where: { id_postulacion: a.id_postulacion },
        include: [DetalleEvaluacion]
      });
      const porCategoria = {};
      if (evalu && evalu.detalle_evaluacions) {
        evalu.detalle_evaluacions.forEach(d => {
          porCategoria[d.categoria] = parseFloat(d.puntaje_obtenido);
        });
      }
      detallados.push({ ...a, categorias: porCategoria });
    }

    // Resumen
    const total = detallados.length;
    const aceptados = detallados.filter(a => a.estado_resultado === 'aceptado').length;
    const rechazados = detallados.filter(a => a.estado_resultado === 'rechazado').length;
    const errores = detallados.filter(a => a.estado_resultado === 'error_proc' || !a.estado_resultado).length;

    res.json({
      exito: true,
      aspirantes: detallados,
      resumen: { total, aceptados, rechazados, errores }
    });
  } catch (err) {
    console.error('Error ranking:', err);
    res.status(500).json({ exito: false, error: err.message });
  }
}

async function rankingFallback(buscar, estado, puntajeMin) {
  const postulaciones = await Postulacion.findAll({
    include: [
      { model: Usuario },
      { model: Convocatoria },
      { model: Evaluacion }
    ]
  });
  let lista = postulaciones.map((p, i) => ({
    id_usuario: p.usuario?.id_usuario,
    nombre: p.usuario?.nombre,
    apellido: p.usuario?.apellido,
    cedula: p.usuario?.cedula,
    correo: p.usuario?.correo,
    puntaje_total: p.evaluacion?.puntaje_total || 0,
    estado_resultado: p.evaluacion?.estado_resultado || 'pendiente',
    convocatoria: p.convocatorium?.nombre || '',
    id_postulacion: p.id_postulacion,
    ranking: i + 1
  }));
  lista.sort((a, b) => b.puntaje_total - a.puntaje_total);
  lista = lista.map((x, i) => ({ ...x, ranking: i + 1 }));
  return lista;
}

// ============ HU-11: DETALLE DEL ASPIRANTE ============

async function detalleAspirante(req, res) {
  try {
    const { id_postulacion } = req.params;
    const postulacion = await Postulacion.findByPk(id_postulacion, {
      include: [
        { model: Usuario },
        { model: Convocatoria }
      ]
    });
    if (!postulacion) return res.status(404).json({ exito: false, error: 'No encontrado' });

    const hoja = await HojaDeVida.findOne({ where: { id_postulacion } });
    const datos = hoja ? await DatosExtraidos.findOne({ where: { id_hoja: hoja.id_hoja } }) : null;
    const evaluacion = await Evaluacion.findOne({
      where: { id_postulacion },
      include: [DetalleEvaluacion]
    });
    const soportes = await Soporte.findAll({ where: { id_postulacion } });

    res.json({
      exito: true,
      aspirante: {
        id_usuario: postulacion.usuario.id_usuario,
        nombre: postulacion.usuario.nombre,
        apellido: postulacion.usuario.apellido,
        cedula: postulacion.usuario.cedula,
        correo: postulacion.usuario.correo,
        municipio: postulacion.usuario.municipio,
        departamento: postulacion.usuario.departamento
      },
      postulacion: {
        id_postulacion: postulacion.id_postulacion,
        estado: postulacion.estado,
        convocatoria: postulacion.convocatorium?.nombre,
        fecha_envio: postulacion.fecha_envio
      },
      hoja: hoja ? {
        formato: hoja.formato,
        hash_archivo: hoja.hash_archivo,
        estado_procesamiento: hoja.estado_procesamiento,
        tamano_mb: (hoja.tamano_bytes / 1024 / 1024).toFixed(2)
      } : null,
      datos,
      evaluacion: evaluacion ? {
        puntaje_total: evaluacion.puntaje_total,
        puntaje_maximo: evaluacion.puntaje_maximo,
        estado_resultado: evaluacion.estado_resultado,
        evaluado_manualmente: evaluacion.evaluado_manualmente,
        detalles: evaluacion.detalle_evaluacions || []
      } : null,
      soportes
    });
  } catch (err) {
    console.error('Error detalle:', err);
    res.status(500).json({ exito: false, error: err.message });
  }
}

// ============ HU-12: EVALUACIÓN MANUAL (FALLBACK) ============

async function evaluacionManual(req, res) {
  const t = await sequelize.transaction();
  try {
    const { id_postulacion } = req.params;
    const datosManual = req.body;

    const postulacion = await Postulacion.findByPk(id_postulacion);
    if (!postulacion) {
      await t.rollback();
      return res.status(404).json({ exito: false, error: 'Postulación no encontrada' });
    }

    let hoja = await HojaDeVida.findOne({ where: { id_postulacion } });
    if (!hoja) {
      hoja = await HojaDeVida.create({
        id_postulacion, ruta_archivo: 'manual', formato: 'PDF',
        estado_procesamiento: 'completado'
      }, { transaction: t });
    }

    // Guardar datos manuales con bandera editado/evaluado manualmente
    let datos = await DatosExtraidos.findOne({ where: { id_hoja: hoja.id_hoja } });
    const valores = {
      id_hoja: hoja.id_hoja,
      experiencia_docente_anios: datosManual.experiencia_docente_anios || 0,
      experiencia_previa_anios: datosManual.experiencia_previa_anios || 0,
      formacion_maxima: datosManual.formacion_maxima || 'Pregrado',
      num_articulos_a1: datosManual.num_articulos_a1 || 0,
      num_articulos_a2: datosManual.num_articulos_a2 || 0,
      num_articulos_c: datosManual.num_articulos_c || 0,
      num_libros: datosManual.num_libros || 0,
      num_capitulos_libro: datosManual.num_capitulos_libro || 0,
      num_patentes: datosManual.num_patentes || 0,
      num_variedades: datosManual.num_variedades || 0,
      num_ponencias_int: datosManual.num_ponencias_int || 0,
      num_ponencias_nac: datosManual.num_ponencias_nac || 0,
      num_inv_investigador: datosManual.num_inv_investigador || 0,
      num_inv_coinvestigador: datosManual.num_inv_coinvestigador || 0,
      num_distinciones: datosManual.num_distinciones || 0,
      editado_manualmente: true,
      evaluado_manualmente: true
    };
    if (datos) await datos.update({ ...valores, fecha_actualizacion: new Date() }, { transaction: t });
    else datos = await DatosExtraidos.create(valores, { transaction: t });

    // Ejecutar scoring
    const resultado = await ScoringEngine.evaluar(valores, postulacion.id_convocatoria);

    let evaluacion = await Evaluacion.findOne({ where: { id_postulacion } });
    if (evaluacion) {
      await evaluacion.update({
        puntaje_total: resultado.puntaje_total,
        puntaje_maximo: resultado.puntaje_maximo,
        estado_resultado: resultado.estado_resultado,
        evaluado_manualmente: true,
        fecha_actualizacion: new Date()
      }, { transaction: t });
      await DetalleEvaluacion.destroy({ where: { id_evaluacion: evaluacion.id_evaluacion }, transaction: t });
    } else {
      evaluacion = await Evaluacion.create({
        id_postulacion,
        puntaje_total: resultado.puntaje_total,
        puntaje_maximo: resultado.puntaje_maximo,
        estado_resultado: resultado.estado_resultado,
        evaluado_manualmente: true
      }, { transaction: t });
    }
    for (const det of resultado.detalles) {
      await DetalleEvaluacion.create({
        id_evaluacion: evaluacion.id_evaluacion,
        categoria: det.categoria,
        puntaje_obtenido: det.puntaje_obtenido,
        puntaje_maximo: det.puntaje_maximo,
        observacion: det.observacion
      }, { transaction: t });
    }

    postulacion.estado = 'aceptado';
    await postulacion.save({ transaction: t });

    await t.commit();
    res.json({ exito: true, resultado });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ exito: false, error: err.message });
  }
}

// Dashboard de convocatoria (usa v_dashboard_convocatoria)
async function dashboard(req, res) {
  try {
    let data;
    try {
      data = await sequelize.query('SELECT * FROM v_dashboard_convocatoria', { type: QueryTypes.SELECT });
    } catch (e) {
      data = [];
    }
    res.json({ exito: true, dashboard: data });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

// Descargar CV de un aspirante (admin)
async function descargarCVAspirante(req, res) {
  try {
    const { id_postulacion } = req.params;
    const hoja = await HojaDeVida.findOne({ where: { id_postulacion } });
    if (!hoja || !fs.existsSync(hoja.ruta_archivo)) {
      return res.status(404).json({ exito: false, error: 'Archivo no disponible' });
    }
    res.download(hoja.ruta_archivo);
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

module.exports = {
  listarConvocatorias, crearConvocatoria,
  obtenerReglas, actualizarReglas,
  evaluarPostulacion, previsualizarScoring,
  rankingAspirantes, detalleAspirante,
  evaluacionManual, dashboard, descargarCVAspirante
};
