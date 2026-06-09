require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const { sequelize } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rutas
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/aspirante', require('./routes/aspiranteRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/api/salud', (req, res) => {
  res.json({
    exito: true,
    mensaje: 'API Universidad de Caldas - LUMINA SPARGO',
    version: '1.0.0'
  });
});

// Middleware de errores
app.use((err, req, res, next) => {
  console.error(err);

  return res.status(400).json({
    exito: false,
    error: err.message
  });
});

async function iniciar() {
  try {
    await sequelize.authenticate();

    console.log('═══════════════════════════════════════════════════');
    console.log('✓ Conexión a MySQL exitosa');
    console.log('═══════════════════════════════════════════════════');

    app.listen(PORT, () => {
      console.log(`🚀 API ejecutándose en puerto ${PORT}`);
      console.log(`🌐 http://localhost:${PORT}/api`);
      console.log(`❤️  http://localhost:${PORT}/api/salud`);
      console.log(
        `🤖 Gemini: ${
          process.env.GEMINI_API_KEY
            ? 'Configurado ✓'
            : 'NO configurado'
        }`
      );
      console.log('═══════════════════════════════════════════════════');
    });

  } catch (err) {

    console.error('❌ Error MySQL');
    console.error(err);

    process.exit(1);
  }
}

iniciar();
