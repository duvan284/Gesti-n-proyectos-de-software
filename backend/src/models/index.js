const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Convocatoria = require('./Convocatoria');
const Postulacion = require('./Postulacion');
const HojaDeVida = require('./HojaDeVida');
const DatosExtraidos = require('./DatosExtraidos');
const Evaluacion = require('./Evaluacion');
const DetalleEvaluacion = require('./DetalleEvaluacion');
const ReglaEvaluacion = require('./ReglaEvaluacion');
const Soporte = require('./Soporte');

// Relaciones
Usuario.hasMany(Postulacion, { foreignKey: 'id_usuario' });
Postulacion.belongsTo(Usuario, { foreignKey: 'id_usuario' });

Convocatoria.hasMany(Postulacion, { foreignKey: 'id_convocatoria' });
Postulacion.belongsTo(Convocatoria, { foreignKey: 'id_convocatoria' });

Usuario.hasMany(Convocatoria, { foreignKey: 'id_admin' });
Convocatoria.belongsTo(Usuario, { foreignKey: 'id_admin', as: 'admin' });

Postulacion.hasOne(HojaDeVida, { foreignKey: 'id_postulacion' });
HojaDeVida.belongsTo(Postulacion, { foreignKey: 'id_postulacion' });

HojaDeVida.hasOne(DatosExtraidos, { foreignKey: 'id_hoja' });
DatosExtraidos.belongsTo(HojaDeVida, { foreignKey: 'id_hoja' });

Postulacion.hasOne(Evaluacion, { foreignKey: 'id_postulacion' });
Evaluacion.belongsTo(Postulacion, { foreignKey: 'id_postulacion' });

Evaluacion.hasMany(DetalleEvaluacion, { foreignKey: 'id_evaluacion' });
DetalleEvaluacion.belongsTo(Evaluacion, { foreignKey: 'id_evaluacion' });

Convocatoria.hasMany(ReglaEvaluacion, { foreignKey: 'id_convocatoria' });
ReglaEvaluacion.belongsTo(Convocatoria, { foreignKey: 'id_convocatoria' });

Postulacion.hasMany(Soporte, { foreignKey: 'id_postulacion' });
Soporte.belongsTo(Postulacion, { foreignKey: 'id_postulacion' });

module.exports = {
  sequelize,
  Usuario,
  Convocatoria,
  Postulacion,
  HojaDeVida,
  DatosExtraidos,
  Evaluacion,
  DetalleEvaluacion,
  ReglaEvaluacion,
  Soporte
};
