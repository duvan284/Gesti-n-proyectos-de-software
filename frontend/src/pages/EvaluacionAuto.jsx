import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

const META_CAT = {
  experiencia:   { nombre: 'Experiencia', color: '#2e7d32' },
  formacion:     { nombre: 'Formación Académica', color: '#2e7d32' },
  distinciones:  { nombre: 'Distinciones', color: '#e65100' },
  produccion:    { nombre: 'Producción Académica', color: '#2e7d32' },
  ponencias:     { nombre: 'Ponencias', color: '#2e7d32' },
  investigacion: { nombre: 'Investigación', color: '#2e7d32' }
}

export default function EvaluacionAuto() {
  const { id_postulacion } = useParams()
  const [aspirantes, setAspirantes] = useState([])
  const [seleccion, setSeleccion] = useState(id_postulacion || '')
  const [resultado, setResultado] = useState(null)
  const [evaluando, setEvaluando] = useState(false)
  const [mensaje, setMensaje] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/admin/ranking', { params: { estado: 'todos' } }).then(({ data }) => {
      setAspirantes(data.aspirantes || [])
    }).catch(() => {})
  }, [])

  const evaluar = async () => {
    if (!seleccion) return
    setEvaluando(true); setMensaje(null); setResultado(null)
    try {
      const { data } = await api.post(`/admin/postulaciones/${seleccion}/evaluar`)
      setResultado(data.resultado)
      setMensaje({ tipo: 'exito', texto: '✓ Evaluación completada. Detalles guardados en detalle_evaluacion.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.response?.data?.error || 'Error al evaluar' })
    } finally {
      setEvaluando(false)
    }
  }

  const aceptado = resultado?.estado_resultado === 'aceptado'

  return (
    <Layout breadcrumb={['Inicio', 'Panel Admin', 'Evaluación Automática']}>
      <div className="pagina-titulo">
        <div>
          <h2>Evaluación Automática — ScoringEngine</h2>
          <div className="subtitulo">HU-06 · CU-06 · Cálculo con reglas dinámicas de regla_evaluacion</div>
        </div>
        <div className="badge-hu">HU-06 · CU-06</div>
      </div>

      <div className="alerta dorada">
        🧮 Las reglas se cargan dinámicamente desde la BD. El ScoringEngine calcula las 6 categorías aplicando los topes definidos en cada convocatoria.
      </div>

      <div className="card">
        <div className="card-body" style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div className="campo" style={{ flex: 1 }}>
            <label>Seleccionar aspirante a evaluar</label>
            <select value={seleccion} onChange={(e) => setSeleccion(e.target.value)}>
              <option value="">— Seleccione —</option>
              {aspirantes.map(a => (
                <option key={a.id_postulacion} value={a.id_postulacion}>
                  {a.nombre} {a.apellido} · {a.correo}
                </option>
              ))}
            </select>
          </div>
          <button className="btn btn-verde" onClick={evaluar} disabled={!seleccion || evaluando}>
            {evaluando ? 'Evaluando...' : '🧮 Ejecutar ScoringEngine'}
          </button>
        </div>
      </div>

      {mensaje && <div className={`alerta ${mensaje.tipo}`}>{mensaje.texto}</div>}

      {resultado && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {resultado.detalles.map((det, i) => {
              const meta = META_CAT[det.categoria]
              const pct = det.puntaje_maximo > 0 ? (det.puntaje_obtenido / det.puntaje_maximo * 100) : 0
              return (
                <div key={i} className="card" style={{ marginBottom: 0 }}>
                  <div className="card-header" style={{ background: meta.color }}>{meta.nombre}</div>
                  <div className="card-body" style={{ textAlign: 'center' }}>
                    <div style={{
                      width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto 10px',
                      background: meta.color, color: 'white', display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center'
                    }}>
                      <span style={{ fontSize: '24px', fontWeight: 700 }}>{Math.round(det.puntaje_obtenido)}</span>
                      <span style={{ fontSize: '11px' }}>/ {det.puntaje_maximo}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#5a6b7b', minHeight: '30px' }}>{det.observacion || '—'}</div>
                    <div className="barra-progreso" style={{ marginTop: '8px' }}>
                      <div className="barra-relleno" style={{ width: `${pct}%`, background: meta.color }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Banner puntaje total */}
          <div className="card" style={{ marginTop: '16px' }}>
            <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '24px', background: '#0a2942', borderRadius: '8px', color: 'white' }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: '13px', opacity: 0.8 }}>PUNTAJE TOTAL</span>
                <div style={{ fontSize: '42px', fontWeight: 700 }}>{resultado.puntaje_total} <span style={{ fontSize: '20px', opacity: 0.7 }}>/ {resultado.puntaje_maximo}</span></div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span className="estado" style={{ background: aceptado ? '#e8f5e9' : '#ffebee', color: aceptado ? '#2e7d32' : '#c62828', fontSize: '16px', padding: '10px 24px' }}>
                  {aceptado ? '✓ ACEPTADO' : '✗ RECHAZADO'}
                </span>
                <div style={{ fontSize: '13px', marginTop: '6px', opacity: 0.85 }}>{resultado.porcentaje}% alcanzado</div>
              </div>
            </div>
          </div>

          {/* Tabla desglose */}
          <div className="card">
            <div className="card-header dorado">Desglose por Categoría</div>
            <table className="tabla">
              <thead>
                <tr><th>Categoría</th><th>Pts. Obtenidos</th><th>Pts. Máximo</th><th>Porcentaje</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {resultado.detalles.map((det, i) => {
                  const pct = det.puntaje_maximo > 0 ? Math.round(det.puntaje_obtenido / det.puntaje_maximo * 100) : 0
                  return (
                    <tr key={i}>
                      <td><strong>{META_CAT[det.categoria].nombre}</strong></td>
                      <td>{det.puntaje_obtenido}</td>
                      <td>{det.puntaje_maximo}</td>
                      <td>{pct}%</td>
                      <td><span className={`estado ${pct >= 50 ? 'aceptado' : 'pendiente'}`}>{pct >= 50 ? 'Óptimo' : 'Bajo'}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: 'right' }}>
            <button className="btn btn-azul" onClick={() => navigate(`/admin/aspirante/${seleccion}`)}>Ver Detalle Completo →</button>
          </div>
        </>
      )}

      <div className="footer-pagina">
        <span>HU-06 · evaluarPostulacion() · Guarda en evaluacion + detalle_evaluacion · Reglas desde regla_evaluacion</span>
      </div>
    </Layout>
  )
}
