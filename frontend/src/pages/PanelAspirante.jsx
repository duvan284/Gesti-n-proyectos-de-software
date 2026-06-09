import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'

export default function PanelAspirante() {
  const navigate = useNavigate()
  const { usuario } = useAuth()

  const pasos = [
    {
      icono: '📤',
      titulo: 'Subir Hoja de Vida',
      desc: 'Carga tu CV en formato PDF o DOCX',
      ruta: '/aspirante/subir-cv'
    },
    {
      icono: '🤖',
      titulo: 'Procesar con IA',
      desc: 'Análisis automático con Gemini AI',
      ruta: '/aspirante/procesar'
    },
    {
      icono: '✏️',
      titulo: 'Editar Información',
      desc: 'Verifica y corrige los datos extraídos',
      ruta: '/aspirante/editar'
    },
    {
      icono: '📊',
      titulo: 'Resultados',
      desc: 'Consulta tu evaluación final',
      ruta: '/aspirante/resultados'
    }
  ]

  return (
    <Layout breadcrumb={['Inicio', 'Panel del Aspirante']}>

      <div
        style={{
          background: 'linear-gradient(135deg,#0a2942,#1a3a5c)',
          borderRadius: '12px',
          padding: '30px',
          color: 'white',
          marginBottom: '24px'
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: '30px',
            fontWeight: '700'
          }}
        >
          Bienvenido, {usuario?.nombre}
        </h1>

        <p
          style={{
            marginTop: '10px',
            opacity: 0.9
          }}
        >
          Sistema de Evaluación de Aspirantes Docentes
        </p>

        <div
          style={{
            marginTop: '20px',
            display: 'flex',
            gap: '12px'
          }}
        >
          <div className="estado activa">
            Convocatoria Activa
          </div>

          <div className="estado completado">
            IA Gemini Integrada
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4,1fr)',
          gap: '16px',
          marginBottom: '24px'
        }}
      >
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '42px' }}>📄</div>
            <h3>CV</h3>
            <p>Subir Hoja de Vida</p>
          </div>
        </div>

        <div className="card">
          <div className="card-body" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '42px' }}>🤖</div>
            <h3>IA</h3>
            <p>Procesamiento Gemini</p>
          </div>
        </div>

        <div className="card">
          <div className="card-body" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '42px' }}>📝</div>
            <h3>Datos</h3>
            <p>Validación Manual</p>
          </div>
        </div>

        <div className="card">
          <div className="card-body" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '42px' }}>🏆</div>
            <h3>Resultado</h3>
            <p>Evaluación Final</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header dorado">
          Flujo de Postulación
        </div>

        <div className="card-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2,1fr)',
              gap: '20px'
            }}
          >
            {pasos.map((p, index) => (
              <div
                key={index}
                onClick={() => navigate(p.ruta)}
                style={{
                  border: '1px solid #dfe5eb',
                  borderRadius: '10px',
                  padding: '20px',
                  cursor: 'pointer',
                  transition: 'all .2s',
                  background: 'white'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px'
                  }}
                >
                  <div
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '50%',
                      background: '#0a2942',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '28px'
                    }}
                  >
                    {p.icono}
                  </div>

                  <div>
                    <h3
                      style={{
                        margin: 0,
                        color: '#0a2942'
                      }}
                    >
                      {p.titulo}
                    </h3>

                    <p
                      style={{
                        marginTop: '5px',
                        color: '#5a6b7b'
                      }}
                    >
                      {p.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </Layout>
  )
}
