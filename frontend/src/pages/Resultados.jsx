import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import api from '../services/api'

const COLORES_CAT = {
  experiencia: 'verde', formacion: 'verde', distinciones: 'naranja',
  produccion: 'verde', ponencias: 'verde', investigacion: 'verde'
}
const NOMBRES_CAT = {
  experiencia: 'Experiencia', formacion: 'Formación Académica', distinciones: 'Distinciones',
  produccion: 'Producción Académica', ponencias: 'Ponencias', investigacion: 'Investigación'
}

export default function Resultados() {
  const [data, setData] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api.get('/aspirante/mis-resultados').then(({ data }) => {
      setData(data.evaluacion)
      setCargando(false)
    }).catch(() => setCargando(false))
  }, [])

  if (cargando) return <Layout><div className="spinner" /></Layout>

  if (!data) return (
    <Layout breadcrumb={['Inicio', 'Mi Panel', 'Mis Resultados']}>
      <div className="pagina-titulo"><div><h2>Resultado de Evaluación</h2></div><div className="badge-hu">HU-07 · CU-07</div></div>
      <div className="alerta info">Tu postulación aún no ha sido evaluada por el administrador. Vuelve a consultar más tarde.</div>
    </Layout>
  )

  const aceptado = data.estado_resultado === 'aceptado'
  const detalles = data.detalles || []

  return (
    <Layout breadcrumb={['Inicio', 'Mi Panel', 'Mis Resultados']}>
      <div className="pagina-titulo">
        <div>
          <h2>Resultado de Evaluación</h2>
          <div className="subtitulo">HU-07 · CU-07 · Convocatoria: {data.convocatoria} · ScoringEngine con parámetros dinámicos</div>
        </div>
        <div className="badge-hu">HU-07 · CU-07</div>
      </div>

      {/* Banner resultado */}
      <div className="card" style={{ borderTop: `4px solid ${aceptado ? '#2e7d32' : '#c62828'}` }}>
        <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '24px', background: aceptado ? '#e8f5e9' : '#ffebee', borderRadius: '8px' }}>
          <div style={{ textAlign: 'center', minWidth: '120px' }}>
            <div style={{ fontSize: '40px' }}>{aceptado ? '✓' : '✗'}</div>
            <div style={{ fontWeight: 700, fontSize: '18px', color: aceptado ? '#2e7d32' : '#c62828' }}>
              {aceptado ? 'ACEPTADO' : 'RECHAZADO'}
            </div>
            <div style={{ fontSize: '11px', color: '#5a6b7b' }}>Resultado final</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '48px', fontWeight: 700, color: '#0a2942' }}>{data.puntaje_total}</div>
            <div style={{ fontSize: '14px', color: '#5a6b7b' }}>/ {data.puntaje_maximo} puntos · {data.porcentaje}% del máximo posible</div>
            <div className="barra-progreso" style={{ marginTop: '8px', height: '20px' }}>
              <div className={`barra-relleno ${aceptado ? 'verde' : 'naranja'}`} style={{ width: `${data.porcentaje}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Tarjetas por categoría */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {detalles.map((det, i) => {
          const pct = det.puntaje_maximo > 0 ? (det.puntaje_obtenido / det.puntaje_maximo * 100) : 0
          const esNaranja = COLORES_CAT[det.categoria] === 'naranja'
          return (
            <div key={i} className="card" style={{ borderTop: `3px solid ${esNaranja ? '#e65100' : '#2e7d32'}` }}>
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <strong style={{ color: '#0a2942' }}>{NOMBRES_CAT[det.categoria]}</strong>
                  <div style={{
                    width: '54px', height: '54px', borderRadius: '50%',
                    background: esNaranja ? '#e65100' : '#2e7d32', color: 'white',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '18px', fontWeight: 700 }}>{Math.round(det.puntaje_obtenido)}</span>
                    <span style={{ fontSize: '9px' }}>/{det.puntaje_maximo}</span>
                  </div>
                </div>
                <div className="barra-progreso" style={{ margin: '10px 0' }}>
                  <div className={`barra-relleno ${esNaranja ? 'naranja' : 'verde'}`} style={{ width: `${pct}%` }} />
                </div>
                <div style={{ fontSize: '11px', color: '#5a6b7b' }}>{Math.round(pct)}% · Máx: {det.puntaje_maximo} pts (dinámico)</div>
                {det.observacion && <div style={{ fontSize: '11px', color: '#5a6b7b', marginTop: '6px' }}>{det.observacion}</div>}
              </div>
            </div>
          )
        })}
      </div>

      <div className="footer-pagina">
        <span>HU-07 · Resultados calculados por ScoringEngine · Parámetros dinámicos desde regla_evaluacion (BD)</span>
        <button className="btn btn-azul" onClick={() => window.print()}>Descargar Resultado 📄</button>
      </div>
    </Layout>
  )
}
