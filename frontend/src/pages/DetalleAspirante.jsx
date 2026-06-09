import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

const NOMBRES_CAT = {
  experiencia: 'Experiencia', formacion: 'Formación', distinciones: 'Distinciones',
  produccion: 'Producción', ponencias: 'Ponencias', investigacion: 'Investigación'
}

export default function DetalleAspirante() {
  const { id_postulacion } = useParams()
  const [data, setData] = useState(null)
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/admin/postulaciones/${id_postulacion}/detalle`).then(({ data }) => {
      setData(data)
      setCargando(false)
    }).catch(() => setCargando(false))
  }, [id_postulacion])

  if (cargando) return <Layout><div className="spinner" /></Layout>
  if (!data || !data.aspirante) return <Layout><div className="alerta error">No se encontró el aspirante</div></Layout>

  const { aspirante, evaluacion, hoja, soportes, postulacion } = data
  const iniciales = (aspirante.nombre?.[0] || '') + (aspirante.apellido?.[0] || '')
  const aceptado = evaluacion?.estado_resultado === 'aceptado'
  const detalles = evaluacion?.detalles || []

  return (
    <Layout breadcrumb={['Inicio', 'Panel Admin', 'Ranking', 'Detalle del Aspirante']}>
      <div className="pagina-titulo">
        <div>
          <h2>Detalle del Aspirante</h2>
          <div className="subtitulo">HU-11 · CU-11 · Postulación #{postulacion?.id_postulacion} · {postulacion?.convocatoria}</div>
        </div>
        <div className="badge-hu">HU-11 · CU-11</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div>
          {/* Perfil */}
          <div className="card">
            <div className="card-body" style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
              <div style={{
                width: '70px', height: '70px', borderRadius: '50%', background: '#0a2942', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', fontWeight: 700
              }}>{iniciales.toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <h3 style={{ color: '#0a2942' }}>{aspirante.nombre} {aspirante.apellido}</h3>
                <div style={{ fontSize: '12px', color: '#5a6b7b' }}>
                  CC {aspirante.cedula} · {aspirante.correo}<br />
                  {aspirante.municipio}{aspirante.departamento ? `, ${aspirante.departamento}` : ''}
                </div>
              </div>
              {evaluacion && (
                <div style={{ textAlign: 'center' }}>
                  <span className={`estado ${evaluacion.estado_resultado}`} style={{ fontSize: '14px', padding: '8px 18px' }}>
                    {evaluacion.estado_resultado.toUpperCase()}
                  </span>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#0a2942', marginTop: '6px' }}>
                    {evaluacion.puntaje_total}/{evaluacion.puntaje_maximo}
                  </div>
                  {evaluacion.evaluado_manualmente && <div style={{ fontSize: '10px', color: '#e65100' }}>⚠ Evaluado manualmente</div>}
                </div>
              )}
            </div>
          </div>

          {/* Desglose por categoría */}
          <div className="card">
            <div className="card-header">Desglose de Puntaje por Categoría</div>
            <div className="card-body">
              {detalles.length === 0 ? (
                <div style={{ color: '#90a4ae', textAlign: 'center', padding: '20px' }}>Sin evaluación registrada aún</div>
              ) : detalles.map((det, i) => {
                const pct = det.puntaje_maximo > 0 ? (det.puntaje_obtenido / det.puntaje_maximo * 100) : 0
                return (
                  <div key={i} style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                      <strong>{NOMBRES_CAT[det.categoria]}</strong>
                      <span>{det.puntaje_obtenido} / {det.puntaje_maximo} pts</span>
                    </div>
                    <div className="barra-progreso">
                      <div className={`barra-relleno ${pct >= 50 ? 'verde' : 'naranja'}`} style={{ width: `${pct}%` }} />
                    </div>
                    {det.observacion && <div style={{ fontSize: '11px', color: '#5a6b7b', marginTop: '3px' }}>{det.observacion}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Panel derecho: soportes */}
        <div>
          <div className="card">
            <div className="card-header dorado">Hoja de Vida</div>
            <div className="card-body">
              {hoja ? (
                <>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ background: '#e3f2fd', color: '#0a2942', padding: '12px', borderRadius: '6px', fontWeight: 700 }}>{hoja.formato}</div>
                    <div style={{ fontSize: '12px' }}>
                      <strong>{hoja.tamano_mb} MB</strong><br />
                      <span className={`estado ${hoja.estado_procesamiento}`}>{hoja.estado_procesamiento}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: '10px', color: '#5a6b7b', wordBreak: 'break-all', background: '#f4f6f9', padding: '8px', borderRadius: '4px' }}>
                    <strong>SHA-256:</strong><br />{hoja.hash_archivo}
                  </div>
                </>
              ) : <div style={{ color: '#90a4ae' }}>Sin hoja de vida</div>}
            </div>
          </div>

          <div className="card">
            <div className="card-header">Soportes Documentales</div>
            <div className="card-body">
              {(!soportes || soportes.length === 0) ? (
                <div style={{ color: '#90a4ae', fontSize: '12px', textAlign: 'center', padding: '12px' }}>Sin soportes cargados</div>
              ) : soportes.map((s, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee' }}>
                  <div style={{ fontSize: '12px' }}>
                    <strong>{s.categoria}</strong><br />
                    <span style={{ color: '#5a6b7b' }}>{s.descripcion}</span>
                  </div>
                  <span className={`estado ${s.hash_archivo ? 'verificado' : 'pendiente'}`}>
                    {s.hash_archivo ? '✓ Verificado' : '⏳ Pendiente'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="footer-pagina">
        <span>HU-11 · detalleAspirante() · Verificación de integridad SHA-256</span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-outline" onClick={() => navigate(`/admin/aspirante/${id_postulacion}/manual`)}>Evaluación Manual</button>
          <button className="btn btn-outline" onClick={() => window.open(`/api/admin/postulaciones/${id_postulacion}/descargar-cv`)}>Descargar CV</button>
          <button className="btn btn-azul" onClick={() => navigate('/admin/ranking')}>Ver en Ranking</button>
        </div>
      </div>
    </Layout>
  )
}
