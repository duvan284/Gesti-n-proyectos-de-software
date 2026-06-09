const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Postulacion = sequelize.define('postulacion', {
  id_postulacion: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_usuario: { type: DataTypes.INTEGER, allowNull: false },
  id_convocatoria: { type: DataTypes.INTEGER, allowNull: false },
  estado: { type: DataTypes.ENUM('borrador', 'enviada', 'en_revision', 'evaluada', 'aceptada', 'rechazada'), defaultValue: 'borrador' },
  fecha_envio: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fecha_actualizacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'postulacion',
  timestamps: false
});

module.exports = Postulacion;
