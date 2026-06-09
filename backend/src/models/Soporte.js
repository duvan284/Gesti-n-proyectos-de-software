const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Soporte = sequelize.define('soporte', {
  id_soporte: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_postulacion: { type: DataTypes.INTEGER, allowNull: false },
  categoria: { type: DataTypes.STRING, allowNull: false },
  descripcion: { type: DataTypes.TEXT },
  ruta_archivo: { type: DataTypes.STRING, allowNull: false },
  hash_archivo: { type: DataTypes.STRING },
  fecha_carga: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'soporte',
  timestamps: false
});

module.exports = Soporte;
