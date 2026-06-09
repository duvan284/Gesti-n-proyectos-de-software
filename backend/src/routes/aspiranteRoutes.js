const express = require('express');
const router = express.Router();
const asp = require('../controllers/aspiranteController');
const { verificarToken, upload } = require('../middleware/auth');

router.use(verificarToken);

router.post('/subir-cv', upload.single('archivo'), asp.subirHojaDeVida);
router.post('/procesar-ia', asp.procesarConIA);
router.get('/mis-datos', asp.obtenerMisDatos);
router.put('/editar-datos', asp.editarMisDatos);
router.get('/mis-resultados', asp.misResultados);
router.get('/descargar-cv', asp.descargarCV);

module.exports = router;
