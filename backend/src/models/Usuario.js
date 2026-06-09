const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Usuario = sequelize.define('usuario', {
  id_usuario: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  apellido: { type: DataTypes.STRING, allowNull: false },
  cedula: { type: DataTypes.STRING, allowNull: false, unique: true },
  correo: { type: DataTypes.STRING, allowNull: false, unique: true },
  contrasena_hash: { type: DataTypes.STRING, allowNull: false },
  rol: { type: DataTypes.ENUM('aspirante', 'administrador'), allowNull: false },
  municipio: { type: DataTypes.STRING },
  departamento: { type: DataTypes.STRING },
  pais: { type: DataTypes.STRING },
  fecha_registro: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  activo: { type: DataTypes.BOOLEAN, defaultValue: true }
}, {
  tableName: 'usuario',
  timestamps: false
});

module.exports = Usuario;
