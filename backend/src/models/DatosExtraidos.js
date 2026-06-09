const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DatosExtraidos = sequelize.define('datos_extraidos', {
  id_datos: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_hoja: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  experiencia_docente_anios: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  experiencia_previa_anios: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0 },
  formacion_maxima: { type: DataTypes.STRING },
  num_articulos_a1: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_articulos_a2: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_articulos_c: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_libros: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_capitulos_libro: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_patentes: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_variedades: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_ponencias_int: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_ponencias_nac: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_inv_investigador: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_inv_coinvestigador: { type: DataTypes.INTEGER, defaultValue: 0 },
  num_distinciones: { type: DataTypes.INTEGER, defaultValue: 0 },
  otros_diplomados: { type: DataTypes.INTEGER, defaultValue: 0 },
  datos_json: { type: DataTypes.TEXT('long') },
  editado_manualmente: { type: DataTypes.BOOLEAN, defaultValue: false },
  evaluado_manualmente: { type: DataTypes.BOOLEAN, defaultValue: false },
  fecha_extraccion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fecha_actualizacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'datos_extraidos',
  timestamps: false
});

module.exports = DatosExtraidos;
