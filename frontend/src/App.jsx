import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import Login from './pages/Login'
import Registro from './pages/Registro'
import PanelAspirante from './pages/PanelAspirante'
import SubirCV from './pages/SubirCV'
import ProcesarCV from './pages/ProcesarCV'
import EditarDatos from './pages/EditarDatos'
import Resultados from './pages/Resultados'
import PanelAdmin from './pages/PanelAdmin'
import Convocatorias from './pages/Convocatorias'
import Reglas from './pages/Reglas'
import EvaluacionAuto from './pages/EvaluacionAuto'
import Ranking from './pages/Ranking'
import DetalleAspirante from './pages/DetalleAspirante'
import EvaluacionManual from './pages/EvaluacionManual'
import Dashboard from './pages/Dashboard'

// Ruta protegida que valida sesión y rol
function Protegida({ children, rol }) {
  const { usuario, cargando } = useAuth()
  if (cargando) return <div className="spinner" style={{ marginTop: '100px' }} />
  if (!usuario) return <Navigate to="/login" replace />
  if (rol && usuario.rol !== rol) {
    return <Navigate to={usuario.rol === 'administrador' ? '/admin' : '/aspirante'} replace />
  }
  return children
}

function RaizRedirect() {
  const { usuario, cargando } = useAuth()
  if (cargando) return <div className="spinner" style={{ marginTop: '100px' }} />
  if (!usuario) return <Navigate to="/login" replace />
  return <Navigate to={usuario.rol === 'administrador' ? '/admin' : '/aspirante'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RaizRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* ASPIRANTE */}
          <Route path="/aspirante" element={<Protegida rol="aspirante"><PanelAspirante /></Protegida>} />
          <Route path="/aspirante/subir-cv" element={<Protegida rol="aspirante"><SubirCV /></Protegida>} />
          <Route path="/aspirante/procesar" element={<Protegida rol="aspirante"><ProcesarCV /></Protegida>} />
          <Route path="/aspirante/editar" element={<Protegida rol="aspirante"><EditarDatos /></Protegida>} />
          <Route path="/aspirante/resultados" element={<Protegida rol="aspirante"><Resultados /></Protegida>} />

          {/* ADMINISTRADOR */}
          <Route path="/admin" element={<Protegida rol="administrador"><PanelAdmin /></Protegida>} />
          <Route path="/admin/convocatorias" element={<Protegida rol="administrador"><Convocatorias /></Protegida>} />
          <Route path="/admin/reglas" element={<Protegida rol="administrador"><Reglas /></Protegida>} />
          <Route path="/admin/evaluacion" element={<Protegida rol="administrador"><EvaluacionAuto /></Protegida>} />
          <Route path="/admin/evaluacion/:id_postulacion" element={<Protegida rol="administrador"><EvaluacionAuto /></Protegida>} />
          <Route path="/admin/ranking" element={<Protegida rol="administrador"><Ranking /></Protegida>} />
          <Route path="/admin/aspirante/:id_postulacion" element={<Protegida rol="administrador"><DetalleAspirante /></Protegida>} />
          <Route path="/admin/aspirante/:id/manual" element={<Protegida rol="administrador"><EvaluacionManual /></Protegida>} />
          <Route path="/admin/dashboard" element={<Protegida rol="administrador"><Dashboard /></Protegida>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
