const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Convocatoria = sequelize.define('convocatoria', {
  id_convocatoria: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  descripcion: { type: DataTypes.TEXT },
  fecha_inicio: { type: DataTypes.DATE, allowNull: false },
  fecha_cierre: { type: DataTypes.DATE, allowNull: false },
  estado: { type: DataTypes.ENUM('activa', 'cerrada', 'borrador'), defaultValue: 'activa' },
  id_admin: { type: DataTypes.INTEGER, allowNull: false },
  fecha_creacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fecha_actualizacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'convocatoria',
  timestamps: false
});

module.exports = Convocatoria;
