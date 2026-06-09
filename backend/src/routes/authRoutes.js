const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const { verificarToken } = require('../middleware/auth');

router.post('/login', auth.login);
router.post('/registro', auth.registro);
router.post('/verificar-correo', auth.verificarCorreo);
router.get('/verificar', verificarToken, auth.verificar);

module.exports = router;
