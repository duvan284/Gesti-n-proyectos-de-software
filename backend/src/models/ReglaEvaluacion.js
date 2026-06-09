const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReglaEvaluacion = sequelize.define('regla_evaluacion', {
  id_regla: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_convocatoria: { type: DataTypes.INTEGER, allowNull: false },
  categoria: { type: DataTypes.ENUM('experiencia', 'formacion', 'distinciones', 'produccion', 'ponencias', 'investigacion'), allowNull: false },
  puntaje_maximo: { type: DataTypes.INTEGER, defaultValue: 0 },
  condiciones_json: { type: DataTypes.TEXT('long') },
  activa: { type: DataTypes.BOOLEAN, defaultValue: true },
  fecha_creacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'regla_evaluacion',
  timestamps: false
});

module.exports = ReglaEvaluacion;
