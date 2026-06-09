import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

const CAMPOS_IZQ = [
  { k: 'experiencia_docente_anios', l: 'Experiencia Docente (años)', req: true },
  { k: 'experiencia_previa_anios', l: 'Experiencia Previa (años)', req: true },
  { k: 'formacion_maxima', l: 'Formación Máxima', req: true, tipo: 'text' },
  { k: 'num_articulos_a1', l: 'Artículos A1 (Q1)', req: true },
  { k: 'num_articulos_a2', l: 'Artículos A2 (Q2)' },
  { k: 'num_articulos_c', l: 'Artículos C' },
  { k: 'num_libros', l: 'Libros de texto', req: true }
]
const CAMPOS_DER = [
  { k: 'num_capitulos_libro', l: 'Capítulos de libro' },
  { k: 'num_patentes', l: 'Patentes registradas' },
  { k: 'num_variedades', l: 'Variedades vegetales' },
  { k: 'num_ponencias_int', l: 'Ponencias internacionales' },
  { k: 'num_ponencias_nac', l: 'Ponencias nacionales' },
  { k: 'num_inv_investigador', l: 'Investigador principal', req: true },
  { k: 'num_inv_coinvestigador', l: 'Co-investigador' }
]

export default function EditarDatos() {
  const [datos, setDatos] = useState({})
  const [preview, setPreview] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/aspirante/mis-datos').then(({ data }) => {
      if (data.datos) setDatos(data.datos)
      setCargando(false)
    }).catch(() => setCargando(false))
  }, [])

  const cambiar = (k, v) => setDatos({ ...datos, [k]: v })

  const guardar = async () => {
    setMensaje(null)
    try {
      await api.put('/aspirante/editar-datos', datos)
      setMensaje({ tipo: 'exito', texto: '✓ Cambios guardados. editado_manualmente = TRUE registrado para auditoría.' })
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.response?.data?.error || 'Error' })
    }
  }

  if (cargando) return <Layout><div className="spinner" /></Layout>

  const renderCampo = (c) => (
    <div className="campo" key={c.k}>
      <label>{c.l} {c.req && <span className="req">**</span>}</label>
      <input type={c.tipo || 'number'} value={datos[c.k] ?? ''} onChange={(e) => cambiar(c.k, e.target.value)}
        className={datos[c.k] !== '' && datos[c.k] != null ? 'valido' : ''} step="any" />
    </div>
  )

  return (
    <Layout breadcrumb={['Inicio', 'Mi Panel', 'Editar mis Datos']}>
      <div className="pagina-titulo">
        <div>
          <h2>Edición Manual de Datos Extraídos — editarDatosManual()</h2>
          <div className="subtitulo">HU-05 · CU-05 · Datos editables post-procesamiento IA · editado_manualmente = TRUE</div>
        </div>
        <div className="badge-hu">HU-05 · CU-05</div>
      </div>

      <div className="alerta dorada">
        ✏️ Revise y corrija los datos extraídos por el módulo de IA. Cualquier cambio se registrará como editado_manualmente = TRUE para trazabilidad.
      </div>

      {mensaje && <div className={`alerta ${mensaje.tipo}`}>{mensaje.texto}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="card">
          <div className="card-header">Datos de Experiencia y Formación</div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {CAMPOS_IZQ.map(renderCampo)}
          </div>
        </div>
        <div className="card">
          <div className="card-header">Producción e Investigación</div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {CAMPOS_DER.map(renderCampo)}
          </div>
        </div>
      </div>

      <div className="footer-pagina">
        <span>HU-05 · editarDatosManual() · Cambios auditados con editado_manualmente = TRUE en datos_extraidos</span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-outline" onClick={() => navigate('/aspirante/procesar')}>Descartar cambios</button>
          <button className="btn btn-verde" onClick={guardar}>Guardar Cambios 💾</button>
        </div>
      </div>
    </Layout>
  )
}
