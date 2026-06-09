const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
const { JWT_SECRET } = require('../middleware/auth');
require('dotenv').config();

const JWT_EXPIRE = process.env.JWT_EXPIRE || '8h';

function generarToken(usuario) {
  return jwt.sign(
    {
      id_usuario: usuario.id_usuario,
      correo: usuario.correo,
      rol: usuario.rol,
      nombre: usuario.nombre,
      apellido: usuario.apellido
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );
}

// HU-01: Login con JWT
async function login(req, res) {
  try {
    const { correo, contrasena } = req.body;
    if (!correo || !contrasena) {
      return res.status(400).json({ exito: false, error: 'Correo y contraseña requeridos' });
    }

    const usuario = await Usuario.findOne({ where: { correo } });
    if (!usuario) {
      return res.status(401).json({ exito: false, error: 'Credenciales inválidas' });
    }
    if (!usuario.activo) {
      return res.status(403).json({ exito: false, error: 'Usuario inactivo' });
    }

    const valido = await bcrypt.compare(contrasena, usuario.contrasena_hash);
    if (!valido) {
      return res.status(401).json({ exito: false, error: 'Credenciales inválidas' });
    }

    const token = generarToken(usuario);
    res.json({
      exito: true,
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });
  } catch (err) {
    console.error('Error login:', err);
    res.status(500).json({ exito: false, error: 'Error del servidor: ' + err.message });
  }
}

// HU-02: Registro de aspirante
async function registro(req, res) {
  try {
    const { nombre, apellido, cedula, correo, contrasena, municipio, departamento, pais } = req.body;

    if (!nombre || !apellido || !cedula || !correo || !contrasena) {
      return res.status(400).json({ exito: false, error: 'Faltan campos obligatorios' });
    }
    if (contrasena.length < 8) {
      return res.status(400).json({ exito: false, error: 'La contraseña debe tener mínimo 8 caracteres' });
    }

    // Verificar duplicados
    const existeCorreo = await Usuario.findOne({ where: { correo } });
    if (existeCorreo) {
      return res.status(409).json({ exito: false, error: 'El correo ya está registrado' });
    }
    const existeCedula = await Usuario.findOne({ where: { cedula } });
    if (existeCedula) {
      return res.status(409).json({ exito: false, error: 'La cédula ya está registrada' });
    }

    const hash = await bcrypt.hash(contrasena, 10);
    const usuario = await Usuario.create({
      nombre, apellido, cedula, correo,
      contrasena_hash: hash,
      rol: 'aspirante',
      municipio, departamento, pais,
      activo: true
    });

    const token = generarToken(usuario);
    res.status(201).json({
      exito: true,
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });
  } catch (err) {
    console.error('Error registro:', err);
    res.status(500).json({ exito: false, error: 'Error del servidor: ' + err.message });
  }
}

// Verificar correo disponible (validación en tiempo real)
async function verificarCorreo(req, res) {
  try {
    const { correo } = req.body;
    const existe = await Usuario.findOne({ where: { correo } });
    res.json({ exito: true, disponible: !existe });
  } catch (err) {
    res.status(500).json({ exito: false, error: err.message });
  }
}

// Verificar token actual
async function verificar(req, res) {
  res.json({ exito: true, usuario: req.usuario });
}

module.exports = { login, registro, verificarCorreo, verificar };
