# 🎓 Sistema de Evaluación de Aspirantes Docentes
### Universidad de Caldas · LUMINA SPARGO ®

Sistema completo para la evaluación automatizada de aspirantes a cargos docentes, con extracción de datos por inteligencia artificial (Google Gemini), motor de puntaje dinámico (ScoringEngine) y dos interfaces diferenciadas: **Aspirante** y **Administrador**.

---

## 📋 Historias de Usuario implementadas (HU-01 a HU-12)

### 👤 Interfaz ASPIRANTE
| HU | Pantalla | Descripción |
|----|----------|-------------|
| HU-01 | Login | Autenticación con JWT (bcrypt + token 8h) |
| HU-02 | Registro | Alta de aspirante con validación de correo en tiempo real |
| HU-03 | Subir Hoja de Vida | Carga PDF/DOCX con hash SHA-256 |
| HU-04 | Procesar CV con IA | Extracción de datos con Google Gemini |
| HU-05 | Editar mis Datos | Corrección manual (editado_manualmente = TRUE) |
| HU-07 | Ver Resultados | Resultado de evaluación con desglose por categoría |

### 👨‍💼 Interfaz ADMINISTRADOR
| HU | Pantalla | Descripción |
|----|----------|-------------|
| HU-06 | Evaluación Automática | Ejecuta el ScoringEngine sobre una postulación |
| HU-08 | Gestionar Convocatorias | Crea convocatorias (genera 6 reglas automáticamente) |
| HU-09 | Configurar Reglas | Ajusta puntajes máximos por categoría (dinámicos en BD) |
| HU-10 | Ranking de Aspirantes | Listado ordenado por puntaje (vista v_ranking_aspirantes) |
| HU-11 | Detalle del Aspirante | Perfil + desglose + soportes con verificación SHA-256 |
| HU-12 | Evaluación Manual | Fallback cuando la IA falla (evaluado_manualmente = TRUE) |

---

## 🛠️ Stack Tecnológico

**Backend:** Node.js · Express · Sequelize · MySQL2 · JWT · bcryptjs · Multer · @google/generative-ai
**Frontend:** React 18 · Vite · React Router 6 · Axios
**Base de datos:** MySQL (`aspirantes_docentes`) — 9 tablas + 2 vistas
**IA:** Google Gemini 1.5 Flash

---

## 🚀 Instalación y Ejecución

### Requisitos previos
- Node.js 18 o superior
- MySQL 8 (con la base `aspirantes_docentes` ya creada)
- (Opcional) API Key de Google Gemini → https://aistudio.google.com/app/apikey

### Paso 1 — Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `backend/.env` con tus credenciales reales de MySQL:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=TU_CONTRASEÑA_MYSQL
DB_NAME=aspirantes_docentes
GEMINI_API_KEY=          # (opcional - sin esto funciona en modo simulado)
```

Inicia el servidor:

```bash
npm run dev      # con recarga automática (nodemon)
# o
npm start        # producción
```

El backend corre en **http://localhost:5000**
Verifica que conectó a MySQL: deberías ver `✓ Conexión a MySQL exitosa`.

### Paso 2 — Datos iniciales (usuarios de prueba)

En **MySQL Workbench**, abre y ejecuta el archivo `datos_iniciales.sql`.
Esto crea un administrador, un aspirante y una convocatoria activa con sus 6 reglas.

### Paso 3 — Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

El frontend corre en **http://localhost:3000** (las peticiones `/api` se redirigen al backend automáticamente).

---

## 🔑 Credenciales de prueba

Tras ejecutar `datos_iniciales.sql`:

| Rol | Correo | Contraseña |
|-----|--------|------------|
| **Administrador** | `admin@ucaldas.edu.co` | `Admin123` |
| **Aspirante** | `aspirante@ucaldas.edu.co` | `Aspirante123` |

> El login detecta el rol y redirige automáticamente: el administrador entra al Ranking, el aspirante a Subir Hoja de Vida.

---

## 🧠 Sobre el ScoringEngine (motor de puntaje)

El corazón del sistema. **No usa valores fijos en el código**: lee las reglas desde la tabla `regla_evaluacion` en cada evaluación. Esto permite que cada convocatoria tenga su propia configuración de puntajes, editable desde la pantalla HU-09.

Las 6 categorías evaluadas: **experiencia, formación, distinciones, producción, ponencias, investigación.**

---

## 🤖 Sobre Google Gemini

- **Con API Key:** procesa el texto real del CV (PDF/DOCX) y extrae los datos estructurados.
- **Sin API Key:** el sistema funciona en *modo simulado* (extracción básica por palabras clave), para que puedas probar todo el flujo sin configurar nada.

Para activarlo, pon tu clave en `GEMINI_API_KEY` dentro de `backend/.env`.

---

## 📁 Estructura del proyecto

```
ucaldas-sistema/
├── backend/
│   ├── src/
│   │   ├── config/database.js       Conexión Sequelize ↔ MySQL
│   │   ├── models/                  9 modelos mapeados a tus tablas
│   │   ├── controllers/             auth · aspirante · admin
│   │   ├── routes/                  authRoutes · aspiranteRoutes · adminRoutes
│   │   ├── middleware/auth.js       JWT + Multer
│   │   ├── services/
│   │   │   ├── ScoringEngine.js     Motor de puntaje dinámico (HU-06)
│   │   │   ├── ServicioGemini.js    Integración Google Gemini (HU-04)
│   │   │   └── ExtractorTexto.js    Lectura de PDF/DOCX
│   │   └── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/                   12 pantallas (HU-01 a HU-12) + paneles
│   │   ├── components/Layout.jsx    Header · Sidebar · Breadcrumb
│   │   ├── context/AuthContext.jsx  Sesión y rol
│   │   ├── services/api.js          Axios + interceptor JWT
│   │   └── styles/global.css        Diseño corporativo UCaldas
│   └── vite.config.js
└── datos_iniciales.sql              Usuarios y convocatoria de prueba
```

---

## ✅ Flujo de demostración recomendado

1. Ejecuta `datos_iniciales.sql` en Workbench.
2. Inicia backend y frontend.
3. **Como aspirante** (`aspirante@ucaldas.edu.co`): sube un CV → procésalo con IA → revisa/edita los datos.
4. **Como administrador** (`admin@ucaldas.edu.co`): ve a Evaluación Automática → evalúa al aspirante → consulta el Ranking → abre el Detalle.
5. Ajusta los puntajes en Configurar Reglas y vuelve a evaluar para ver cómo cambian los resultados (parámetros dinámicos).

---

Universidad de Caldas · Sistema de Evaluación de Aspirantes Docentes · 2026
