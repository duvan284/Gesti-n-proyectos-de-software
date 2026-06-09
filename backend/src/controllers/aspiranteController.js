const crypto = require('crypto');
const fs = require('fs');
const {
  Postulacion, HojaDeVida, DatosExtraidos, Evaluacion, DetalleEvaluacion,
  Convocatoria, Soporte, sequelize
} = require('../models');
const { procesarCV } = require('../services/ServicioGemini');
const { extraerTexto } = require('../services/ExtractorTexto');
const ScoringEngine = require('../services/ScoringEngine');

// Obtener o crear postulación del aspirante en la convocatoria activa
async function obtenerPostulacionActiva(idUsuario) {
  let convocatoria = await Convocatoria.findOne({ where: { estado: 'activa' }, order: [['fecha_inicio', 'DESC']] });
  if (!convocatoria) {
    convocatoria = await Convocatoria.findOne({ order: [['id_convocatoria', 'DESC']] });
  }
  if (!convocatoria) return null;

  let postulacion = await Postulacion.findOne({
    where: { id_usuario: idUsuario, id_convocatoria: convocatoria.id_convocatoria }
  });
  if (!postulacion) {
    postulacion = await Postulacion.create({
        id_usuario: idUsuario,
        id_convocatoria: convocatoria.id_convocatoria,
        estado: 'enviado'
    });
  }
  return postulacion;
}

// HU-03: Subir hoja de vida
async function subirHojaDeVida(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ exito: false, error: 'No se recibió archivo' });
    }

    const postulacion = await obtenerPostulacionActiva(req.usuario.id_usuario);
    if (!postulacion) {
      return res.status(400).json({ exito: false, error: 'No hay convocatoria disponible' });
    }

    // Calcular hash SHA-256
    const buffer = fs.readFileSync(req.file.path);
    const hash = crypto.createHash('sha256').update(buffer).digest('hex');

    const ext = req.file.originalname.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOCX';

    // Eliminar hoja previa si existe
    let hoja = await HojaDeVida.findOne({ where: { id_postulacion: postulacion.id_postulacion } });
    if (hoja) {
      hoja.ruta_archivo = req.file.path;
      hoja.hash_archivo = hash;
      hoja.formato = ext;
      hoja.tamano_bytes = req.file.size;
      hoja.estado_procesamiento = 'pendiente';
      hoja.fecha_actualizacion = new Date();
      await hoja.save();
    } else {
      hoja = await HojaDeVida.create({
        id_postulacion: postulacion.id_postulacion,
        ruta_archivo: req.file.path,
        hash_archivo: hash,
        formato: ext,
        tamano_bytes: req.file.size,
        estado_procesamiento: 'pendiente'
      });
    }

    postulacion.estado = 'enviado';
    await postulacion.save();

    res.json({
      exito: true,
      hoja: {
        id_hoja: hoja.id_hoja,
        nombre_original: req.file.originalname,
        formato: ext,
        tamano_bytes: hoja.tamano_bytes,
        tamano_mb: (hoja.tamano_bytes / 1024 / 1024).toFixed(2),
        hash_archivo: hash,
        estado_procesamiento: hoja.estado_procesamiento,
        fecha_carga: hoja.fecha_carga
      }
    });
  } catch (err) {
    console.error('Error subir CV:', err);
    res.status(500).json({ exito: false, error: err.message });
  }
}

// HU-04: Procesar CV con IA (Gemini)
async function procesarConIA(req, res) {
  try {
    const postulacion = await obtenerPostulacionActiva(req.usuario.id_usuario);
    if (!postulacion) return res.status(400).json({ exito: false, error: 'Sin postulación' });

    const hoja = await HojaDeVida.findOne({ where: { id_postulacion: postulacion.id_postulacion } });
    if (!hoja) return res.status(404).json({ exito: false, error: 'Primero suba su hoja de vida' });

    hoja.estado_procesamiento = 'pendiente';
    await hoja.save();

    // Extraer texto del archivo
    const texto = await extraerTexto(hoja.ruta_archivo);

    // Procesar con Gemini
    const resultado = await procesarCV(texto);

    if (!resultado.exito && !resultado.datos) {
      hoja.estado_procesamiento = 'error_proc';
      hoja.mensaje_error = resultado.error;
      await hoja.save();
      return res.status(500).json({ exito: false, error: resultado.error });
    }

    const d = resultado.datos;

    // Guardar datos extraídos
    let datos = await DatosExtraidos.findOne({ where: { id_hoja: hoja.id_hoja } });
    const valores = {
      id_hoja: hoja.id_hoja,
      experiencia_docente_anios: d.experiencia_docente_anios || 0,
      experiencia_previa_anios: d.experiencia_previa_anios || 0,
      formacion_maxima: d.formacion_maxima || 'Pregrado',
      num_articulos_a1: d.num_articulos_a1 || 0,
      num_articulos_a2: d.num_articulos_a2 || 0,
      num_articulos_c: d.num_articulos_c || 0,
      num_libros: d.num_libros || 0,
      num_capitulos_libro: d.num_capitulos_libro || 0,
      num_patentes: d.num_patentes || 0,
      num_variedades: d.num_variedades || 0,
      num_ponencias_int: d.num_ponencias_int || 0,
      num_ponencias_nac: d.num_ponencias_nac || 0,
      num_inv_investigador: d.num_inv_investigador || 0,
      num_inv_coinvestigador: d.num_inv_coinvestigador || 0,
      num_distinciones: d.num_distinciones || 0,
      otros_diplomados: d.otros_diplomados || 0,
      datos_json: JSON.stringify(d),
      editado_manualmente: false
    };

    if (datos) {
      await datos.update({ ...valores, fecha_actualizacion: new Date() });
    } else {
      datos = await DatosExtraidos.create(valores);
    }

    hoja.estado_procesamiento = 'completado';
    await hoja.save();

    res.json({
      exito: true,
      llm: {
        modelo: resultado.modelo,
        tiempo_resp: resultado.tiempo_resp,
        tokens: resultado.tokens,
        simulado: resultado.simulado
      },
      datos: valores,
      archivo: {
        nombre: hoja.ruta_archivo.split(/[\\/]/).pop(),
        tamano_mb: (hoja.tamano_bytes / 1024 / 1024).toFixed(2),
        hash: hoja.hash_archivo,
        formato: hoja.formato
      }
    });
  } catch (err) {
    console.error('Error procesar IA:', err);
    res.status(500).json({ exito: false, error: err.message });
  }
}

// HU-05: Obtener datos extraídos para editar
async function obtenerMisDatos(req, res) {
  try {
    const postulacion = await obtenerPostulacionActiva(req.usuario.id_usuario);
    if (!postulacion) return res.json({ exito: true, datos: null });

    const hoja = await HojaDeVida.findOne({ where: { id_postulacion: postulacion.id_postulacion } });
    if (!hoja) return res.json({ exito: true, datos: null, hoja: null });

    const datos = await DatosExtraidos.findOne({ where: { id_hoja: hoja.id_hoja } });
    res.json({
      exito: true,
      datos,
      hoja: {
        id_hoja: hoja.id_hoja,
        formato: hoja.formato,
        tamano_mb: (hoja.tamano_bytes / 1024 / 1024).toFixed(2),
        hash_archivo: hoja.hash_archivo,
        estado_procesamiento: hoja.estado_procesamiento,
        fecha_carga: hoja.fecha_carga
      }
    });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

// HU-05: Guardar datos editados manualmente
async function editarMisDatos(req, res) {
  try {
    const postulacion = await obtenerPostulacionActiva(req.usuario.id_usuario);
    const hoja = await HojaDeVida.findOne({ where: { id_postulacion: postulacion.id_postulacion } });
    if (!hoja) return res.status(404).json({ exito: false, error: 'Sin hoja de vida' });

    let datos = await DatosExtraidos.findOne({ where: { id_hoja: hoja.id_hoja } });
    if (!datos) return res.status(404).json({ exito: false, error: 'Sin datos extraídos' });

    const campos = [
      'experiencia_docente_anios', 'experiencia_previa_anios', 'formacion_maxima',
      'num_articulos_a1', 'num_articulos_a2', 'num_articulos_c', 'num_libros',
      'num_capitulos_libro', 'num_patentes', 'num_variedades', 'num_ponencias_int',
      'num_ponencias_nac', 'num_inv_investigador', 'num_inv_coinvestigador', 'num_distinciones'
    ];
    const actualizacion = { editado_manualmente: true, fecha_actualizacion: new Date() };
    campos.forEach(c => {
      if (req.body[c] !== undefined) actualizacion[c] = req.body[c];
    });

    await datos.update(actualizacion);
    res.json({ exito: true, datos });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

// HU-07: Ver resultados de evaluación del aspirante
async function misResultados(req, res) {
  try {
    const postulacion = await obtenerPostulacionActiva(req.usuario.id_usuario);
    if (!postulacion) return res.json({ exito: true, evaluacion: null });

    const evaluacion = await Evaluacion.findOne({
      where: { id_postulacion: postulacion.id_postulacion },
      include: [DetalleEvaluacion]
    });

    if (!evaluacion) return res.json({ exito: true, evaluacion: null });

    const convocatoria = await Convocatoria.findByPk(postulacion.id_convocatoria);

    res.json({
      exito: true,
      evaluacion: {
        puntaje_total: evaluacion.puntaje_total,
        puntaje_maximo: evaluacion.puntaje_maximo,
        estado_resultado: evaluacion.estado_resultado,
        porcentaje: evaluacion.puntaje_maximo > 0
          ? ((evaluacion.puntaje_total / evaluacion.puntaje_maximo) * 100).toFixed(0) : 0,
        fecha_evaluacion: evaluacion.fecha_evaluacion,
        detalles: evaluacion.detalle_evaluacions || [],
        convocatoria: convocatoria ? convocatoria.nombre : ''
      },
      aspirante: {
        nombre: req.usuario.nombre,
        apellido: req.usuario.apellido
      }
    });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

// Descargar CV
async function descargarCV(req, res) {
  try {
    const postulacion = await obtenerPostulacionActiva(req.usuario.id_usuario);
    const hoja = await HojaDeVida.findOne({ where: { id_postulacion: postulacion.id_postulacion } });
    if (!hoja || !fs.existsSync(hoja.ruta_archivo)) {
      return res.status(404).json({ exito: false, error: 'Archivo no encontrado' });
    }
    res.download(hoja.ruta_archivo);
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

module.exports = {
  subirHojaDeVida, procesarConIA, obtenerMisDatos,
  editarMisDatos, misResultados, descargarCV, obtenerPostulacionActiva
};
