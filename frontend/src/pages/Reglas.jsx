import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

const META_CAT = {
  experiencia:   { nombre: 'Experiencia', color: '#2e7d32', regla: 'Años docentes × 2 + años previos × 1' },
  formacion:     { nombre: 'Formación Académica', color: '#2e7d32', regla: 'Doctorado 40 · Maestría 35 · Especialización 20 · Pregrado 10' },
  distinciones:  { nombre: 'Distinciones', color: '#e65100', regla: 'Distinción × 5 (tope 2)' },
  produccion:    { nombre: 'Producción Académica', color: '#2e7d32', regla: 'A1×10 · A2×5 · C×2 · Libro×20 · Capítulo×5' },
  ponencias:     { nombre: 'Ponencias', color: '#2e7d32', regla: 'Internacional × 5 · Nacional × 2' },
  investigacion: { nombre: 'Investigación', color: '#2e7d32', regla: 'Investigador × 15 · Co-investigador × 10' }
}

export default function Reglas() {
  const [params] = useSearchParams()
  const [reglas, setReglas] = useState([])
  const [idConv, setIdConv] = useState(params.get('conv') || null)
  const [convocatorias, setConvocatorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState(null)

  useEffect(() => {
    api.get('/admin/convocatorias').then(({ data }) => {
      setConvocatorias(data.convocatorias || [])
      const cid = params.get('conv') || data.convocatorias?.[0]?.id_convocatoria
      if (cid) { setIdConv(cid); cargarReglas(cid) }
      else setCargando(false)
    }).catch(() => setCargando(false))
  }, [])

  const cargarReglas = (cid) => {
    setCargando(true)
    api.get(`/admin/convocatorias/${cid}/reglas`).then(({ data }) => {
      setReglas(data.reglas || [])
      setCargando(false)
    }).catch(() => setCargando(false))
  }

  const cambiarPuntaje = (id_regla, valor) => {
    setReglas(reglas.map(r => r.id_regla === id_regla ? { ...r, puntaje_maximo: parseInt(valor) || 0 } : r))
  }

  const guardar = async () => {
    setMensaje(null)
    try {
      await api.put('/admin/reglas', { reglas: reglas.map(r => ({ id_regla: r.id_regla, puntaje_maximo: r.puntaje_maximo, condiciones_json: r.condiciones_json })) })
      setMensaje({ tipo: 'exito', texto: '✓ Configuración guardada en regla_evaluacion (MySQL). El ScoringEngine usará estos valores.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.response?.data?.error || 'Error al guardar' })
    }
  }

  const sumaMaximos = reglas.reduce((s, r) => s + (r.puntaje_maximo || 0), 0)

  return (
    <Layout breadcrumb={['Inicio', 'Panel Admin', 'Configurar Reglas']}>
      <div className="pagina-titulo">
        <div>
          <h2>Configuración de Reglas de Evaluación</h2>
          <div className="subtitulo">HU-09 · CU-09 · Parámetros dinámicos por convocatoria · Tabla regla_evaluacion</div>
        </div>
        <div className="badge-hu">HU-09 · CU-09</div>
      </div>

      <div className="alerta dorada">
        ⚙️ Los puntajes máximos se leen dinámicamente desde <strong>regla_evaluacion (MySQL)</strong>. El ScoringEngine NO usa valores fijos en código: lee estas reglas en cada evaluación.
      </div>

      {convocatorias.length > 0 && (
        <div className="campo" style={{ maxWidth: '400px', marginBottom: '16px' }}>
          <label>Convocatoria</label>
          <select value={idConv || ''} onChange={(e) => { setIdConv(e.target.value); cargarReglas(e.target.value) }}>
            {convocatorias.map(c => <option key={c.id_convocatoria} value={c.id_convocatoria}>{c.nombre}</option>)}
          </select>
        </div>
      )}

      {mensaje && <div className={`alerta ${mensaje.tipo}`}>{mensaje.texto}</div>}

      {cargando ? <div className="spinner" /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {reglas.map((r) => {
            const meta = META_CAT[r.categoria] || { nombre: r.categoria, color: '#0a2942', regla: '' }
            return (
              <div key={r.id_regla} className="card" style={{ borderTop: `4px solid ${meta.color}`, marginBottom: 0 }}>
                <div className="card-body">
                  <strong style={{ color: '#0a2942', fontSize: '15px' }}>{meta.nombre}</strong>
                  <div style={{ fontSize: '11px', color: '#5a6b7b', margin: '8px 0', minHeight: '32px' }}>{meta.regla}</div>
                  <label style={{ fontSize: '11px', fontWeight: 600 }}>Puntaje máximo</label>
                  <input type="number" min="0" value={r.puntaje_maximo} onChange={(e) => cambiarPuntaje(r.id_regla, e.target.value)}
                    style={{ width: '100%', padding: '10px', border: `2px solid ${meta.color}`, borderRadius: '5px', fontSize: '18px', fontWeight: 700, textAlign: 'center', color: '#0a2942', marginTop: '4px' }} />
                  <div style={{ fontSize: '10px', color: '#90a4ae', marginTop: '6px', textAlign: 'center' }}>condiciones_json configurable</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {reglas.length > 0 && (
        <div className="card" style={{ marginTop: '16px', background: '#0a2942' }}>
          <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
            <div>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>SUMA DE MÁXIMOS CONFIGURADOS</span>
              <div style={{ fontSize: '28px', fontWeight: 700 }}>{sumaMaximos} puntos</div>
            </div>
            <button className="btn btn-dorado" onClick={guardar}>💾 Guardar Configuración</button>
          </div>
        </div>
      )}

      <div className="footer-pagina">
        <span>HU-09 · obtenerReglas() / actualizarReglas() · ScoringEngine lee regla_evaluacion en tiempo de evaluación</span>
      </div>
    </Layout>
  )
}
