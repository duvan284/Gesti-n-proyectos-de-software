import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import api from '../services/api'

export default function Dashboard() {
  const [data, setData] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => {
        setData(data.dashboard || [])
        setCargando(false)
      })
      .catch(() => setCargando(false))
  }, [])

  return (
    <Layout breadcrumb={['Inicio', 'Panel Admin', 'Dashboard']}>

      <div className="pagina-titulo">
        <div>
          <h2>Dashboard de Convocatorias</h2>
          <div className="subtitulo">
            Vista consolidada · v_dashboard_convocatoria
          </div>
        </div>

        <div className="badge-hu">
          Dashboard
        </div>
      </div>

      {cargando ? (
        <div className="spinner" />
      ) : data.length === 0 ? (
        <div className="alerta info">
          No hay datos de convocatorias para mostrar.
        </div>
      ) : (
        data.map((c) => {
          const total = c.total_aspirantes || 0
          const aceptados = parseInt(c.aceptados || 0)
          const rechazados = parseInt(c.rechazados || 0)
          const errores = parseInt(c.errores_procesamiento || 0)

          return (
            <div
              key={c.id_convocatoria}
              className="dashboard-card"
            >
              <div className="dashboard-header">

                <span>
                  {c.nombre}
                </span>

                <span className={`estado ${c.estado}`}>
                  {c.estado?.toUpperCase()}
                </span>

              </div>

              <div className="dashboard-metricas">

                <div className="metrica total">
                  <div
                    className="metrica-numero"
                    style={{ color: '#0a2942' }}
                  >
                    {total}
                  </div>

                  <div className="metrica-label">
                    Total Aspirantes
                  </div>
                </div>

                <div className="metrica aceptados">
                  <div
                    className="metrica-numero"
                    style={{ color: '#2e7d32' }}
                  >
                    {aceptados}
                  </div>

                  <div className="metrica-label">
                    Aceptados
                  </div>
                </div>

                <div className="metrica rechazados">
                  <div
                    className="metrica-numero"
                    style={{ color: '#c62828' }}
                  >
                    {rechazados}
                  </div>

                  <div className="metrica-label">
                    Rechazados
                  </div>
                </div>

                <div className="metrica error">
                  <div
                    className="metrica-numero"
                    style={{ color: '#e65100' }}
                  >
                    {errores}
                  </div>

                  <div className="metrica-label">
                    Errores Proc.
                  </div>
                </div>

              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0 18px 18px',
                  fontSize: '12px',
                  color: '#5a6b7b'
                }}
              >
                <span>
                  Puntaje promedio:{' '}
                  <strong>
                    {parseFloat(
                      c.puntaje_promedio || 0
                    ).toFixed(1)}
                  </strong>
                </span>

                <span>
                  {new Date(
                    c.fecha_inicio
                  ).toLocaleDateString('es-CO')}
                  {' — '}
                  {new Date(
                    c.fecha_cierre
                  ).toLocaleDateString('es-CO')}
                </span>
              </div>

            </div>
          )
        })
      )}

    </Layout>
  )
}
