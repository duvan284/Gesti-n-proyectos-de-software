import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

const PASOS = ['CV Cargado', 'Extracción Texto', 'Procesamiento IA', 'Validación Datos', 'Resultado Guardado']

export default function ProcesarCV() {
  const [pasoActual, setPasoActual] = useState(1)
  const [procesando, setProcesando] = useState(false)
  const [resultado, setResultado] = useState(null)
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/aspirante/mis-datos').then(({ data }) => {
      if (data.hoja) {
        setArchivo(data.hoja)
        setPasoActual(1)
        if (data.datos) {
          setResultado({ datos: data.datos })
          setPasoActual(5)
        }
      }
    }).catch(() => {})
  }, [])

  const procesar = async () => {
    setProcesando(true); setError('')
    try {
      for (let p = 2; p <= 4; p++) {
        setPasoActual(p)
        await new Promise(r => setTimeout(r, 600))
      }
      const { data } = await api.post('/aspirante/procesar-ia')
      setResultado(data)
      setPasoActual(5)
    } catch (err) {
      setError(err.response?.data?.error || 'Error al procesar')
      setPasoActual(1)
    } finally {
      setProcesando(false)
    }
  }

  const d = resultado?.datos || {}
  // Cálculo visual de barras (estimado sobre máximos típicos)
  const stats = [
    { label: 'Experiencia Docente', valor: Math.round((d.experiencia_docente_anios || 0) * 2 + (d.experiencia_previa_anios || 0)), max: 20 },
    { label: 'Formación Académica', valor: d.formacion_maxima?.toLowerCase().includes('maestr') ? 35 : d.formacion_maxima?.toLowerCase().includes('doctor') ? 40 : 20, max: 40 },
    { label: 'Distinciones', valor: (d.num_distinciones || 0) * 5, max: 10 },
    { label: 'Producción Académica', valor: (d.num_articulos_a1 || 0) * 10 + (d.num_articulos_a2 || 0) * 5 + (d.num_libros || 0) * 20, max: 50 },
    { label: 'Ponencias', valor: (d.num_ponencias_int || 0) * 5 + (d.num_ponencias_nac || 0) * 2, max: 10 },
    { label: 'Investigación', valor: (d.num_inv_investigador || 0) * 15 + (d.num_inv_coinvestigador || 0) * 10, max: 20 }
  ]
  const total = stats.reduce((s, x) => s + Math.min(x.valor, x.max), 0)
  const maxTotal = stats.reduce((s, x) => s + x.max, 0)

  return (
    <Layout breadcrumb={['Inicio', 'Mi Panel', 'Procesamiento de Hoja de Vida']}>
      <div className="pagina-titulo">
        <div>
          <h2>Procesamiento del CV con Inteligencia Artificial</h2>
          <div className="subtitulo">HU-04 · CU-04 · Estado: {pasoActual === 5 ? 'Completado' : 'En proceso'}</div>
        </div>
        <div className="badge-hu">HU-04 · CU-04</div>
      </div>

      {/* Stepper */}
      <div className="card"><div className="card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {PASOS.map((paso, i) => {
            const n = i + 1
            const activo = n <= pasoActual
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < PASOS.length - 1 ? 1 : 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '50%',
                    background: activo ? '#2e7d32' : '#cfd8dc', color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '16px'
                  }}>{activo ? '✓' : n}</div>
                  <span style={{ fontSize: '11px', marginTop: '6px', textAlign: 'center', color: activo ? '#2e7d32' : '#90a4ae', maxWidth: '80px' }}>{paso}</span>
                </div>
                {i < PASOS.length - 1 && <div style={{ flex: 1, height: '3px', background: n < pasoActual ? '#2e7d32' : '#cfd8dc', margin: '0 8px', marginBottom: '20px' }} />}
              </div>
            )
          })}
        </div>
      </div></div>

      {error && <div className="alerta error">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {/* Archivo procesado */}
        <div className="card">
          <div className="card-header">Archivo Procesado</div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <div style={{ background: '#e3f2fd', color: '#0a2942', padding: '16px', borderRadius: '8px', fontWeight: 700 }}>PDF</div>
              <div style={{ flex: 1 }}>
                <strong>{archivo?.nombre || resultado?.archivo?.nombre || 'hoja_de_vida.pdf'}</strong>
                <div style={{ fontSize: '12px', color: '#5a6b7b' }}>
                  Tamaño: {archivo?.tamano_mb || resultado?.archivo?.tamano_mb || '—'} MB · Formato: {archivo?.formato || 'PDF'}<br />
                  Hash SHA-256: {(archivo?.hash_archivo || resultado?.archivo?.hash || '').substring(0, 20)}...
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
              <span className="estado completado" style={{ flex: 1, padding: '8px' }}>✓ Archivo válido</span>
              <span className={`estado ${pasoActual === 5 ? 'completado' : 'pendiente'}`} style={{ flex: 1, padding: '8px' }}>
                {pasoActual === 5 ? 'COMPLETADO' : 'PENDIENTE'}
              </span>
            </div>

            {resultado?.llm && (
              <div style={{ marginTop: '16px', background: '#0a2942', color: 'white', borderRadius: '6px', padding: '14px' }}>
                <strong style={{ fontSize: '12px' }}>LLM Utilizado: {resultado.llm.modelo}</strong>
                <div style={{ fontSize: '11px', marginTop: '8px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', opacity: 0.9 }}>
                  <span>Tiempo resp.: {resultado.llm.tiempo_resp}s</span>
                  <span>Tokens: {resultado.llm.tokens}</span>
                  <span>Estado: ✓ Respuesta válida</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Estadísticas extraídas */}
        <div className="card">
          <div className="card-header">Estadísticas Extraídas del Aspirante</div>
          <div className="card-body">
            <div style={{ background: '#0a2942', color: 'white', borderRadius: '8px', padding: '18px', textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '36px', fontWeight: 700 }}>{total}</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>/ {maxTotal} puntos — {maxTotal > 0 ? Math.round(total / maxTotal * 100) : 0}% del máximo</div>
            </div>
            {stats.map((s, i) => {
              const pct = Math.min(s.valor / s.max * 100, 100)
              const color = pct >= 70 ? 'verde' : pct >= 40 ? 'naranja' : 'naranja'
              return (
                <div key={i} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '3px' }}>
                    <span>{s.label}</span><strong>{Math.min(s.valor, s.max)}/{s.max}</strong>
                  </div>
                  <div className="barra-progreso"><div className={`barra-relleno ${color}`} style={{ width: `${pct}%` }} /></div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="footer-pagina">
        <span>HU-04 · Procesamiento con Google Gemini · {resultado?.llm?.simulado ? 'Modo simulado (configura GEMINI_API_KEY)' : 'Gemini activo'}</span>
        <div style={{ display: 'flex', gap: '10px' }}>
          {pasoActual < 5 && <button className="btn btn-verde" onClick={procesar} disabled={procesando}>{procesando ? 'Procesando con IA...' : '🤖 Procesar con IA'}</button>}
          {pasoActual === 5 && <>
            <button className="btn btn-outline" onClick={() => navigate('/aspirante/editar')}>Editar Datos</button>
            <button className="btn btn-azul" onClick={() => navigate('/aspirante/resultados')}>Ver Resultados →</button>
          </>}
        </div>
      </div>
    </Layout>
  )
}
