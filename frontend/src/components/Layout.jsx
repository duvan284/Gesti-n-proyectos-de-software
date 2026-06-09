import logoUcaldas from '../assets/logo-ucaldas.png'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Header() {
  const { usuario } = useAuth()

  return (
    <div className="header-ucaldas">
      <div className="header-marca">

        <img
          src={logoUcaldas}
          alt="Universidad de Caldas"
          className="header-logo"
        />

        <div className="header-titulo">
          <h1>UNIVERSIDAD DE CALDAS</h1>
          <p>Sistema de Evaluación de Aspirantes Docentes</p>
          <span className="header-lumina">LUMINA SPARGO ®</span>
        </div>

      </div>

      {usuario && (
        <div className="header-usuario">
          <div className="nombre">
            {usuario.rol === 'administrador'
              ? 'Admin: '
              : ''}
            {usuario.nombre} {usuario.apellido}
          </div>

          <div className="rol">
            {usuario.rol === 'administrador'
              ? 'Administrador'
              : 'Aspirante'}
          </div>
        </div>
      )}
    </div>
  )
}

export function Breadcrumb({ items }) {
  return (
    <div className="breadcrumb">
      {items.map((item, i) => (
        <span key={i}>
          {i > 0 && '/'} <span>{item}</span>
        </span>
      ))}
    </div>
  )
}

const MENU_ASPIRANTE = [
  { icono: '🏠', texto: 'Panel Principal', ruta: '/aspirante' },
  { icono: '📤', texto: 'Subir Hoja de Vida', ruta: '/aspirante/subir-cv' },
  { icono: '🤖', texto: 'Procesar CV con IA', ruta: '/aspirante/procesar' },
  { icono: '✏️', texto: 'Editar mis Datos', ruta: '/aspirante/editar' },
  { icono: '📊', texto: 'Ver Resultados', ruta: '/aspirante/resultados' }
]

const MENU_ADMIN = [
  { icono: '🏠', texto: 'Panel Administrador', ruta: '/admin' },
  { icono: '📋', texto: 'Gestionar Convoc.', ruta: '/admin/convocatorias' },
  { icono: '⚙️', texto: 'Configurar Reglas', ruta: '/admin/reglas' },
  { icono: '🧮', texto: 'Evaluación Auto.', ruta: '/admin/evaluacion' },
  { icono: '🏆', texto: 'Ranking Aspirantes', ruta: '/admin/ranking' },
  { icono: '📊', texto: 'Dashboard', ruta: '/admin/dashboard' }
]

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { usuario, logout } = useAuth()
  const menu = usuario?.rol === 'administrador' ? MENU_ADMIN : MENU_ASPIRANTE

  return (
    <div className="sidebar">
      {menu.map((item) => (
        <div
          key={item.ruta}
          className={`sidebar-item ${location.pathname === item.ruta ? 'activo' : ''}`}
          onClick={() => navigate(item.ruta)}
        >
          <span style={{ fontSize: '16px' }}>{item.icono}</span>
          <span>{item.texto}</span>
        </div>
      ))}
      <div
        className="sidebar-item"
        style={{ marginTop: '20px', color: '#c62828' }}
        onClick={() => { logout(); navigate('/login') }}
      >
        <span style={{ fontSize: '16px' }}>🚪</span>
        <span>Cerrar Sesión</span>
      </div>
    </div>
  )
}

export default function Layout({ children, breadcrumb }) {
  return (
    <>
      <Header />
      {breadcrumb && <Breadcrumb items={breadcrumb} />}
      <div className="layout">
        <Sidebar />
        <div className="contenido">{children}</div>
      </div>
    </>
  )
}
