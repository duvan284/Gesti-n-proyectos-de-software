import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

const COL_IZQ = [
  { k: 'experiencia_docente_anios', l: 'Experiencia Docente (años)' },
  { k: 'experiencia_previa_anios', l: 'Experiencia Previa (años)' },
  { k: 'formacion_maxima', l: 'Formación Máxima', tipo: 'select' },
  { k: 'num_articulos_a1', l: 'Artículos A1' },
  { k: 'num_articulos_a2', l: 'Artículos A2' },
  { k: 'num_articulos_c', l: 'Artículos C' },
  { k: 'num_libros', l: 'Libros' }
]
const COL_DER = [
  { k: 'num_capitulos_libro', l: 'Capítulos de libro' },
  { k: 'num_patentes', l: 'Patentes' },
  { k: 'num_variedades', l: 'Variedades vegetales' },
  { k: 'num_ponencias_int', l: 'Ponencias internacionales' },
  { k: 'num_ponencias_nac', l: 'Ponencias nacionales' },
  { k: 'num_inv_investigador', l: 'Investigador principal' },
  { k: 'num_inv_coinvestigador', l: 'Co-investigador' },
  { k: 'num_distinciones', l: 'Distinciones' }
]

export default function EvaluacionManual() {
  const { id } = useParams()
  const [aspirante, setAspirante] = useState(null)
  const [datos, setDatos] = useState({ formacion_maxima: 'Pregrado' })
  const [preview, setPreview] = useState(null)
  const [mensaje, setMensaje] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/admin/postulaciones/${id}/detalle`).then(({ data }) => {
      setAspirante(data.aspirante)
      if (data.datos) setDatos({ ...data.datos })
    }).catch(() => {})
  }, [id])

  const cambiar = (k, v) => setDatos({ ...datos, [k]: v })

  const previsualizar = async () => {
    try {
      const { data } = await api.post('/admin/previsualizar-scoring', datos)
      setPreview(data.resultado)
    } catch (err) {
      setMensaje({ tipo: 'error', texto: 'Error al previsualizar' })
    }
  }

  const evaluar = async () => {
    setGuardando(true); setMensaje(null)
    try {
      const { data } = await api.post(`/admin/postulaciones/${id}/evaluar-manual`, datos)
      setPreview(data.resultado)
      setMensaje({ tipo: 'exito', texto: '✓ Evaluación manual guardada. evaluado_manualmente = TRUE en evaluacion y datos_extraidos.' })
      setTimeout(() => navigate(`/admin/aspirante/${id}`), 1800)
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.response?.data?.error || 'Error al evaluar' })
    } finally {
      setGuardando(false)
    }
  }

  const renderCampo = (c) => (
    <div className="campo" key={c.k}>
      <label>{c.l}</label>
      {c.tipo === 'select' ? (
        <select value={datos[c.k] || 'Pregrado'} onChange={(e) => cambiar(c.k, e.target.value)}>
          <option>Pregrado</option><option>Especialización</option><option>Maestría</option><option>Doctorado</option>
        </select>
      ) : (
        <input type="number" step="any" value={datos[c.k] ?? ''} onChange={(e) => cambiar(c.k, e.target.value)} />
      )}
    </div>
  )

  return (
    <Layout breadcrumb={['Inicio', 'Panel Admin', 'Ranking', 'Evaluación Manual']}>
      <div className="pagina-titulo">
        <div>
          <h2>Evaluación Manual (Fallback)</h2>
          <div className="subtitulo">HU-12 · CU-12 · Ingreso manual cuando la IA no pudo procesar el CV</div>
        </div>
        <div className="badge-hu">HU-12 · CU-12</div>
      </div>

      <div className="alerta error">
        ⚠️ El módulo de IA no pudo procesar el CV después de 2 intentos (estado <strong>ERROR_PROC</strong>). El administrador debe ingresar los datos manualmente. Al guardar, se marcará <strong>evaluado_manualmente = TRUE</strong> para auditoría.
      </div>

      {aspirante && (
        <div className="card">
          <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ color: '#0a2942', fontSize: '16px' }}>{aspirante.nombre} {aspirante.apellido}</strong>
              <div style={{ fontSize: '12px', color: '#5a6b7b' }}>CC {aspirante.cedula} · {aspirante.correo}</div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="estado error_proc">ERROR_PROC</span>
              <span className="estado pendiente">evaluado_manualmente = TRUE</span>
            </div>
          </div>
        </div>
      )}

      {mensaje && <div className={`alerta ${mensaje.tipo}`}>{mensaje.texto}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="card">
          <div className="card-header">Datos Académicos</div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {COL_IZQ.map(renderCampo)}
          </div>
        </div>
        <div className="card">
          <div className="card-header">Producción e Investigación</div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {COL_DER.map(renderCampo)}
          </div>
        </div>
      </div>

      {preview && (
        <div className="card" style={{ borderTop: `4px solid ${preview.estado_resultado === 'aceptado' ? '#2e7d32' : '#c62828'}` }}>
          <div className="card-header verde">Vista Previa del Scoring</div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div>
              <div style={{ fontSize: '36px', fontWeight: 700, color: '#0a2942' }}>{preview.puntaje_total} / {preview.puntaje_maximo}</div>
              <div style={{ fontSize: '12px', color: '#5a6b7b' }}>{preview.porcentaje}% del máximo</div>
            </div>
            <span className={`estado ${preview.estado_resultado}`} style={{ fontSize: '15px', padding: '10px 24px' }}>
              {preview.estado_resultado.toUpperCase()}
            </span>
            <div style={{ flex: 1, fontSize: '11px', color: '#5a6b7b' }}>
              {preview.detalles.map((d, i) => (
                <span key={i} style={{ marginRight: '12px', display: 'inline-block' }}>
                  {d.categoria}: <strong>{d.puntaje_obtenido}/{d.puntaje_maximo}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="footer-pagina">
        <span>HU-12 · evaluacionManual() · Marca evaluado_manualmente = TRUE</span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-outline" onClick={() => navigate(`/admin/aspirante/${id}`)}>Cancelar</button>
          <button className="btn btn-dorado" onClick={previsualizar}>👁 Vista Previa</button>
          <button className="btn btn-verde" onClick={evaluar} disabled={guardando}>{guardando ? 'Guardando...' : 'Evaluar y Guardar'}</button>
        </div>
      </div>
    </Layout>
  )
}
