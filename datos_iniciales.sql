-- ═══════════════════════════════════════════════════════════════
-- DATOS INICIALES - Sistema Evaluación Aspirantes Docentes
-- Universidad de Caldas · LUMINA SPARGO
-- ═══════════════════════════════════════════════════════════════
-- Ejecutar en MySQL Workbench DESPUÉS de tener la base de datos
-- 'aspirantes_docentes' creada con todas sus tablas.
-- ═══════════════════════════════════════════════════════════════

USE aspirantes_docentes;

-- ─────────────────────────────────────────────────────────────
-- 1) USUARIO ADMINISTRADOR DE PRUEBA
--    Correo: admin@ucaldas.edu.co
--    Contraseña: Admin123
-- ─────────────────────────────────────────────────────────────
INSERT INTO usuario (nombre, apellido, cedula, correo, contrasena_hash, rol, municipio, departamento, pais, activo)
VALUES (
  'Administrador', 'Sistema', '1000000000', 'admin@ucaldas.edu.co',
  '$2b$10$iww4l3jhu935v3O01emsXO6nNq1Xzx5budFaeT2ICXlx4TqHAnouq',
  'administrador', 'Manizales', 'Caldas', 'Colombia', 1
);

-- ─────────────────────────────────────────────────────────────
-- 2) USUARIO ASPIRANTE DE PRUEBA
--    Correo: aspirante@ucaldas.edu.co
--    Contraseña: Aspirante123
-- ─────────────────────────────────────────────────────────────
INSERT INTO usuario (nombre, apellido, cedula, correo, contrasena_hash, rol, municipio, departamento, pais, activo)
VALUES (
  'María', 'Pérez', '1053000001', 'aspirante@ucaldas.edu.co',
  '$2b$10$OY7BhCizYKCOwAqc7vGdBeSmH2dHAoVh4Lch0wnVwiAZJCM6NYzRC',
  'aspirante', 'Manizales', 'Caldas', 'Colombia', 1
);

-- ─────────────────────────────────────────────────────────────
-- 3) CONVOCATORIA ACTIVA DE PRUEBA
--    (toma el id del admin recién creado)
-- ─────────────────────────────────────────────────────────────
SET @id_admin = (SELECT id_usuario FROM usuario WHERE correo = 'admin@ucaldas.edu.co');

INSERT INTO convocatoria (nombre, descripcion, fecha_inicio, fecha_cierre, estado, id_admin)
VALUES (
  'Convocatoria Docente 2026-1',
  'Convocatoria para vinculación de docentes de planta - primer semestre 2026',
  '2026-01-15 00:00:00', '2026-06-30 23:59:59', 'activa', @id_admin
);

SET @id_conv = LAST_INSERT_ID();

-- ─────────────────────────────────────────────────────────────
-- 4) REGLAS DE EVALUACIÓN (6 categorías) para la convocatoria
--    Distribución: Exp 20 · Form 40 · Dist 10 · Prod 50 · Pon 10 · Inv 20 = 150
-- ─────────────────────────────────────────────────────────────
INSERT INTO regla_evaluacion (id_convocatoria, categoria, puntaje_maximo, condiciones_json, activa) VALUES
(@id_conv, 'experiencia',   20, '{"pts_por_anio_docente":2,"pts_por_anio_previa":1,"tope_anios":10}', 1),
(@id_conv, 'formacion',     40, '{"pregrado":10,"especializacion":20,"maestria":35,"doctorado":40}', 1),
(@id_conv, 'distinciones',  10, '{"pts_por_distincion":5,"max_distinciones":2}', 1),
(@id_conv, 'produccion',    50, '{"a1":10,"a2":5,"c":2,"libro":20,"capitulo":5,"patente":10,"variedad":5}', 1),
(@id_conv, 'ponencias',     10, '{"internacional":5,"nacional":2}', 1),
(@id_conv, 'investigacion', 20, '{"investigador":15,"coinvestigador":10}', 1);

-- ─────────────────────────────────────────────────────────────
-- LISTO. Ahora puedes iniciar sesión con:
--   ADMIN:     admin@ucaldas.edu.co     / Admin123
--   ASPIRANTE: aspirante@ucaldas.edu.co / Aspirante123
-- ─────────────────────────────────────────────────────────────
SELECT 'Datos iniciales cargados correctamente' AS resultado;
