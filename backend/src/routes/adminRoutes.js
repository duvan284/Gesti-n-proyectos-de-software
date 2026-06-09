const express = require('express');
const router = express.Router();
const admin = require('../controllers/adminController');
const { verificarToken, soloAdmin } = require('../middleware/auth');

router.use(verificarToken, soloAdmin);

// HU-08 Convocatorias
router.get('/convocatorias', admin.listarConvocatorias);
router.post('/convocatorias', admin.crearConvocatoria);

// HU-09 Reglas
router.get('/convocatorias/:id_convocatoria/reglas', admin.obtenerReglas);
router.put('/reglas', admin.actualizarReglas);

// HU-06 Evaluación automática
router.post('/postulaciones/:id_postulacion/evaluar', admin.evaluarPostulacion);
router.post('/previsualizar-scoring', admin.previsualizarScoring);

// HU-10 Ranking
router.get('/ranking', admin.rankingAspirantes);

// HU-11 Detalle
router.get('/postulaciones/:id_postulacion/detalle', admin.detalleAspirante);

// HU-12 Evaluación manual
router.post('/postulaciones/:id_postulacion/evaluar-manual', admin.evaluacionManual);

// Dashboard
router.get('/dashboard', admin.dashboard);
router.get('/postulaciones/:id_postulacion/descargar-cv', admin.descargarCVAspirante);

module.exports = router;
