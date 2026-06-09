import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import api from '../services/api'

export default function Ranking() {
  const [aspirantes, setAspirantes] = useState([])
  const [resumen, setResumen] = useState({ total: 0, aceptados: 0, rechazados: 0, errores: 0 })
  const [buscar, setBuscar] = useState('')
  const [estado, setEstado] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const navigate = useNavigate()

  const cargar = () => {
    setCargando(true)
    api.get('/admin/ranking', { params: { buscar, estado } })
      .then(({ data }) => {
        setAspirantes(data.aspirantes || [])
        setResumen(data.resumen || {})
        setCargando(false)
      }).catch(() => setCargando(false))
  }

  useEffect(() => { cargar() }, [estado])
  useEffect(() => {
    const t = setTimeout(cargar, 400)
    return () => clearTimeout(t)
  }, [buscar])

  const Tarjeta = ({ valor, label, color, bg }) => (
    <div className="card" style={{ borderTop: `3px solid ${color}`, marginBottom: 0 }}>
      <div className="card-body" style={{ textAlign: 'center', background: bg }}>
        <div style={{ fontSize: '32px', fontWeight: 700, color }}>{valor}</div>
        <div style={{ fontSize: '12px', color: '#5a6b7b' }}>{label}</div>
      </div>
    </div>
  )

  const barraColor = (estado) => estado === 'aceptado' ? 'verde' : estado === 'rechazado' ? 'naranja' : 'azul'

  return (
    <Layout breadcrumb={['Inicio', 'Panel Admin', 'Ranking de Aspirantes']}>
      <div className="pagina-titulo">
        <div>
          <h2>Ranking de Aspirantes</h2>
          <div className="subtitulo">HU-10 · CU-10 · Ordenado por puntaje total descendente · v_ranking_aspirantes</div>
        </div>
        <div className="badge-hu">HU-10 · CU-10</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <Tarjeta valor={resumen.total} label="Total Aspirantes" color="#0a2942" bg="#e8eef4" />
        <Tarjeta valor={resumen.aceptados} label="Aceptados" color="#2e7d32" bg="#e8f5e9" />
        <Tarjeta valor={resumen.rechazados} label="Rechazados" color="#c62828" bg="#ffebee" />
        <Tarjeta valor={resumen.errores} label="Error / Pendiente" color="#e65100" bg="#fff3e0" />
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input placeholder="🔍 Buscar aspirante..." value={buscar} onChange={(e) => setBuscar(e.target.value)}
          style={{ flex: 1, minWidth: '200px', padding: '9px 12px', border: '1px solid #e0e4e8', borderRadius: '5px' }} />
        <select value={estado} onChange={(e) => setEstado(e.target.value)}
          style={{ padding: '9px 12px', border: '1px solid #e0e4e8', borderRadius: '5px' }}>
          <option value="todos">Estado: Todos</option>
          <option value="aceptado">Aceptados</option>
          <option value="rechazado">Rechazados</option>
          <option value="error_proc">Error Proc.</option>
        </select>
      </div>

      <div className="card">
        {cargando ? <div className="spinner" /> : (
          <table className="tabla">
            <thead>
              <tr>
                <th>#</th><th>Nombre</th><th>Correo</th><th>Puntaje</th>
                <th>Exp</th><th>Form</th><th>Prod</th><th>Pon</th><th>Inv</th><th>Estado</th><th></th>
              </tr>
            </thead>
            <tbody>
              {aspirantes.length === 0 ? (
                <tr><td colSpan="11" style={{ textAlign: 'center', padding: '30px', color: '#90a4ae' }}>No hay aspirantes evaluados aún</td></tr>
              ) : aspirantes.map((a, i) => {
                const cat = a.categorias || {}
                return (
                  <tr key={a.id_postulacion} style={{ background: a.estado_resultado === 'error_proc' ? '#fff8f0' : '' }}>
                    <td><div style={{ width: '24px', height: '24px', borderRadius: '50%', background: i < 4 ? '#d4a017' : '#cfd8dc', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>{a.ranking || i + 1}</div></td>
                    <td><strong>{a.nombre} {a.apellido}</strong></td>
                    <td style={{ fontSize: '12px', color: '#5a6b7b' }}>{a.correo}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="barra-progreso" style={{ width: '70px', height: '12px' }}>
                          <div className={`barra-relleno ${barraColor(a.estado_resultado)}`} style={{ width: `${Math.min((a.puntaje_total / 150) * 100, 100)}%` }} />
                        </div>
                        <strong>{Math.round(a.puntaje_total)}</strong>
                      </div>
                    </td>
                    <td>{Math.round(cat.experiencia || 0)}</td>
                    <td>{Math.round(cat.formacion || 0)}</td>
                    <td>{Math.round(cat.produccion || 0)}</td>
                    <td>{Math.round(cat.ponencias || 0)}</td>
                    <td>{Math.round(cat.investigacion || 0)}</td>
                    <td><span className={`estado ${a.estado_resultado || 'pendiente'}`}>{(a.estado_resultado || 'pendiente').toUpperCase()}</span></td>
                    <td><button className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '11px' }} onClick={() => navigate(`/admin/aspirante/${a.id_postulacion}`)}>Ver →</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="footer-pagina">
        <span>Vista: v_ranking_aspirantes · Total: {resumen.total} aspirantes</span>
      </div>
    </Layout>
  )
}
