import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'

export default function PanelAdmin() {
  const navigate = useNavigate()
  const { usuario } = useAuth()

  const modulos = [
    { icono: '📋', titulo: 'Gestionar Convocatorias', desc: 'Crear y administrar convocatorias', ruta: '/admin/convocatorias', hu: 'HU-08' },
    { icono: '⚙️', titulo: 'Configurar Reglas', desc: 'Puntajes por categoría (dinámicos)', ruta: '/admin/reglas', hu: 'HU-09' },
    { icono: '🧮', titulo: 'Evaluación Automática', desc: 'Ejecutar ScoringEngine', ruta: '/admin/evaluacion', hu: 'HU-06' },
    { icono: '🏆', titulo: 'Ranking de Aspirantes', desc: 'Ordenado por puntaje', ruta: '/admin/ranking', hu: 'HU-10' },
    { icono: '📊', titulo: 'Dashboard', desc: 'Métricas consolidadas', ruta: '/admin/dashboard', hu: 'Vista' }
  ]

  return (
    <Layout breadcrumb={['Inicio', 'Panel Administrador']}>
      <div className="pagina-titulo">
        <div>
          <h2>Panel del Administrador</h2>
          <div className="subtitulo">Bienvenido, {usuario?.nombre} · Gestión completa del proceso de evaluación</div>
        </div>
        <div className="badge-hu">Administrador</div>
      </div>

      <div className="alerta dorada">
        🎓 Desde aquí gestionas todo el ciclo: convocatorias, reglas de puntaje, evaluación automática con IA, evaluación manual de fallback y el ranking final de aspirantes.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {modulos.map((m, i) => (
          <div key={i} className="card" style={{ marginBottom: 0, cursor: 'pointer', borderTop: '4px solid #d4a017' }} onClick={() => navigate(m.ruta)}>
            <div className="card-body" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '40px', marginBottom: '8px' }}>{m.icono}</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <strong style={{ color: '#0a2942' }}>{m.titulo}</strong>
              </div>
              <span style={{ fontSize: '10px', background: '#0a2942', color: 'white', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', margin: '6px 0' }}>{m.hu}</span>
              <div style={{ fontSize: '12px', color: '#5a6b7b' }}>{m.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}
