const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DetalleEvaluacion = sequelize.define('detalle_evaluacion', {
  id_detalle: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_evaluacion: { type: DataTypes.INTEGER, allowNull: false },
  categoria: { type: DataTypes.ENUM('experiencia', 'formacion', 'distinciones', 'produccion', 'ponencias', 'investigacion'), allowNull: false },
  puntaje_obtenido: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
  puntaje_maximo: { type: DataTypes.INTEGER, defaultValue: 0 },
  observacion: { type: DataTypes.TEXT },
  fecha_creacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'detalle_evaluacion',
  timestamps: false
});

module.exports = DetalleEvaluacion;
