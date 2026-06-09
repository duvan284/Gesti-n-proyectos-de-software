const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HojaDeVida = sequelize.define('hoja_de_vida', {
  id_hoja: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_postulacion: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  ruta_archivo: { type: DataTypes.STRING, allowNull: false },
  hash_archivo: { type: DataTypes.STRING },
  formato: { type: DataTypes.ENUM('PDF', 'DOCX'), allowNull: false },
  tamano_bytes: { type: DataTypes.INTEGER },
  estado_procesamiento: { type: DataTypes.ENUM('pendiente', 'completado', 'error_proc'), defaultValue: 'pendiente' },
  mensaje_error: { type: DataTypes.TEXT },
  fecha_carga: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fecha_actualizacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'hoja_de_vida',
  timestamps: false
});

module.exports = HojaDeVida;
