const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Evaluacion = sequelize.define('evaluacion', {
  id_evaluacion: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_postulacion: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  puntaje_total: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
  puntaje_maximo: { type: DataTypes.INTEGER, defaultValue: 150 },
  estado_resultado: { type: DataTypes.ENUM('aceptado', 'rechazado', 'error_proc','pendiente'), defaultValue: 'pendiente' },
  evaluado_manualmente: { type: DataTypes.BOOLEAN, defaultValue: false },
  fecha_evaluacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fecha_actualizacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'evaluacion',
  timestamps: false
});

module.exports = Evaluacion;
