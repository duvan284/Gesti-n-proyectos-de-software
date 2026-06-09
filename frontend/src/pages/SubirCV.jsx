import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

const SOPORTES = [
  { categoria: 'Formación Académica', doc: 'Diploma de Maestría o Doctorado', estado: 'pendiente' },
  { categoria: 'Experiencia Docente', doc: 'Certificado laboral con fechas', estado: 'cargado' },
  { categoria: 'Producción Académica', doc: 'DOI o constancia de publicación', estado: 'cargado' },
  { categoria: 'Investigación', doc: 'Aval de grupo de investigación', estado: 'pendiente' },
  { categoria: 'Distinciones', doc: 'Resolución o certificado', estado: 'na' }
]

export default function SubirCV() {
  const [archivo, setArchivo] = useState(null)
  const [info, setInfo] = useState(null)
  const [arrastrando, setArrastrando] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [mensaje, setMensaje] = useState(null)
  const navigate = useNavigate()

  const seleccionar = (file) => {
    if (!file) return
    setArchivo(file)
    setInfo({
      nombre: file.name,
      tamano: (file.size / 1024 / 1024).toFixed(2),
      formato: file.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOCX'
    })
  }

  const subir = async () => {
    if (!archivo) return
    setCargando(true); setMensaje(null)
    try {
      const fd = new FormData()
      fd.append('archivo', archivo)
      const { data } = await api.post('/aspirante/subir-cv', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setInfo({ ...info, hash: data.hoja.hash_archivo })
      setMensaje({ tipo: 'exito', texto: '✓ Hoja de vida cargada exitosamente. Hash SHA-256 calculado.' })
      setTimeout(() => navigate('/aspirante/procesar'), 1500)
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.response?.data?.error || 'Error al subir' })
    } finally {
      setCargando(false)
    }
  }

  return (
    <Layout breadcrumb={['Inicio', 'Mi Panel', 'Subir Hoja de Vida']}>
      <div className="pagina-titulo">
        <div>
          <h2>Subir Hoja de Vida</h2>
          <div className="subtitulo">HU-03 · CU-03 · PDF o DOCX · Máx. 10 MB · Hash SHA-256 calculado al cargar</div>
        </div>
        <div className="badge-hu">HU-03 · CU-03</div>
      </div>

      <div className="alerta info">
        📎 Formatos aceptados: PDF y DOCX únicamente. El sistema calculará el hash SHA-256 del archivo para garantizar integridad.
      </div>

      {mensaje && <div className={`alerta ${mensaje.tipo}`}>{mensaje.texto}</div>}

      <div
        onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => { e.preventDefault(); setArrastrando(false); seleccionar(e.dataTransfer.files[0]) }}
        style={{
          border: `2px dashed ${arrastrando ? '#0a2942' : '#2c5780'}`,
          borderRadius: '8px', padding: '50px 20px', textAlign: 'center',
          background: arrastrando ? '#eef4fa' : '#f9fbfd', marginBottom: '16px'
        }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>📤</div>
        <h3 style={{ color: '#0a2942', marginBottom: '4px' }}>Arrastra tu hoja de vida aquí</h3>
        <p style={{ color: '#5a6b7b', margin: '8px 0' }}>o</p>
        <label className="btn btn-azul" style={{ cursor: 'pointer' }}>
          Seleccionar archivo
          <input type="file" accept=".pdf,.docx,.doc" hidden onChange={(e) => seleccionar(e.target.files[0])} />
        </label>
        <p style={{ fontSize: '12px', color: '#90a4ae', marginTop: '12px' }}>PDF · DOCX · Máximo 10 MB</p>
      </div>

      {info && (
        <div className="card">
          <div className="card-header">Archivo Seleccionado</div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: '#e3f2fd', color: '#0a2942', padding: '16px', borderRadius: '8px', fontWeight: 700 }}>{info.formato}</div>
            <div style={{ flex: 1 }}>
              <strong>{info.nombre}</strong>
              <div style={{ fontSize: '12px', color: '#5a6b7b' }}>
                Tamaño: {info.tamano} MB · Formato: {info.formato}
                {info.hash && <><br />Hash SHA-256: {info.hash.substring(0, 24)}... (calculado)</>}
              </div>
            </div>
            <span className="estado completado">✓ Archivo válido</span>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header dorado">Soportes Documentales Requeridos para Criterios de Aceptación</div>
        <table className="tabla">
          <thead>
            <tr><th>Categoría</th><th>Documento Requerido</th><th>Estado</th></tr>
          </thead>
          <tbody>
            {SOPORTES.map((s, i) => (
              <tr key={i}>
                <td><strong>{s.categoria}</strong></td>
                <td>{s.doc}</td>
                <td><span className={`estado ${s.estado}`}>
                  {s.estado === 'na' ? 'N/A' : s.estado === 'cargado' ? '✓ Cargado' : '⏳ Pendiente'}
                </span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="footer-pagina">
        <span>HU-03 · Hash SHA-256 calculado al cargar · JWT requerido: Bearer token en header Authorization</span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-outline" onClick={() => navigate('/aspirante')}>Cancelar</button>
          <button className="btn btn-azul" onClick={subir} disabled={!archivo || cargando}>
            {cargando ? 'Subiendo...' : 'Subir y procesar →'}
          </button>
        </div>
      </div>
    </Layout>
  )
}
