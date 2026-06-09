import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

export default function Convocatorias() {
  const [convocatorias, setConvocatorias] = useState([])
  const [resumen, setResumen] = useState({ total: 0, activas: 0, cerradas: 0 })
  const [form, setForm] = useState({ nombre: '', descripcion: '', fecha_inicio: '', fecha_cierre: '', umbral_aprobacion: 75 })
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState(null)
  const navigate = useNavigate()

  const cargar = () => {
    api.get('/admin/convocatorias').then(({ data }) => {
      setConvocatorias(data.convocatorias || [])
      setResumen(data.resumen || {})
      setCargando(false)
    }).catch(() => setCargando(false))
  }
  useEffect(() => { cargar() }, [])

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const crear = async (e) => {
    e.preventDefault()
    setMensaje(null)
    try {
      await api.post('/admin/convocatorias', form)
      setMensaje({ tipo: 'exito', texto: '✓ Convocatoria creada. Se generaron automáticamente 6 reglas de evaluación (regla_evaluacion).' })
      setForm({ nombre: '', descripcion: '', fecha_inicio: '', fecha_cierre: '', umbral_aprobacion: 75 })
      cargar()
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.response?.data?.error || 'Error al crear' })
    }
  }

  const fmtFecha = (f) => f ? new Date(f).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

  return (
    <Layout breadcrumb={['Inicio', 'Panel Admin', 'Gestionar Convocatorias']}>
      <div className="pagina-titulo">
        <div>
          <h2>Gestión de Convocatorias</h2>
          <div className="subtitulo">HU-08 · CU-08 · Registradas: {resumen.total} · Activas: {resumen.activas} · Cerradas: {resumen.cerradas}</div>
        </div>
        <div className="badge-hu">HU-08 · CU-08</div>
      </div>

      {mensaje && <div className={`alerta ${mensaje.tipo}`}>{mensaje.texto}</div>}

      <div className="card">
        <div className="card-header">Configuración de Nueva Convocatoria</div>
        <div className="card-body">
          <form onSubmit={crear}>
            <div className="form-grid">
              <div className="campo">
                <label>Nombre de la convocatoria <span className="req">*</span></label>
                <input name="nombre" value={form.nombre} onChange={cambiar} placeholder="Ej: Convocatoria Docente 2026-1" required />
              </div>
              <div className="campo">
                <label>Umbral de aprobación (% del puntaje) <span className="req">*</span></label>
                <input name="umbral_aprobacion" type="number" min="0" max="100" value={form.umbral_aprobacion} onChange={cambiar} />
              </div>
              <div className="campo">
                <label>Fecha de inicio <span className="req">*</span></label>
                <input name="fecha_inicio" type="date" value={form.fecha_inicio} onChange={cambiar} required />
              </div>
              <div className="campo">
                <label>Fecha de cierre <span className="req">*</span></label>
                <input name="fecha_cierre" type="date" value={form.fecha_cierre} onChange={cambiar} required />
              </div>
            </div>
            <div className="campo" style={{ marginTop: '14px' }}>
              <label>Descripción</label>
              <textarea name="descripcion" value={form.descripcion} onChange={cambiar} rows="2" placeholder="Detalle de la convocatoria..." />
            </div>
            <div className="alerta dorada" style={{ marginTop: '14px' }}>
              ⚙️ Al crear la convocatoria, el sistema genera automáticamente 6 reglas en <strong>regla_evaluacion</strong> (experiencia, formación, distinciones, producción, ponencias, investigación) con sus puntajes máximos por defecto. Podrás ajustarlas en "Configurar Reglas".
            </div>
            <div style={{ textAlign: 'right', marginTop: '14px' }}>
              <button type="submit" className="btn btn-verde">+ Crear Convocatoria</button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header dorado">Convocatorias Registradas</div>
        {cargando ? <div className="spinner" /> : (
          <table className="tabla">
            <thead>
              <tr><th>ID</th><th>Nombre</th><th>Inicio</th><th>Cierre</th><th>Aspirantes</th><th>Estado</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {convocatorias.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: '#90a4ae' }}>No hay convocatorias registradas</td></tr>
              ) : convocatorias.map((c) => (
                <tr key={c.id_convocatoria}>
                  <td>#{c.id_convocatoria}</td>
                  <td><strong>{c.nombre}</strong></td>
                  <td>{fmtFecha(c.fecha_inicio)}</td>
                  <td>{fmtFecha(c.fecha_cierre)}</td>
                  <td><span style={{ background: '#e8eef4', padding: '3px 10px', borderRadius: '10px', fontWeight: 700 }}>{c.total_aspirantes}</span></td>
                  <td><span className={`estado ${c.estado}`}>{c.estado.toUpperCase()}</span></td>
                  <td style={{ display: 'flex', gap: '6px' }}>
                    <button className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '11px' }} onClick={() => navigate('/admin/ranking')}>Ver</button>
                    <button className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '11px' }} onClick={() => navigate(`/admin/reglas?conv=${c.id_convocatoria}`)}>Reglas</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="footer-pagina">
        <span>HU-08 · crearConvocatoria() genera 6 ReglaEvaluacion automáticamente · Transacción atómica</span>
      </div>
    </Layout>
  )
}
