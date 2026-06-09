import logoUcaldas from '../assets/logo-ucaldas.png'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function Registro() {
  const [form, setForm] = useState({
    nombre: '', apellido: '', cedula: '', correo: '',
    municipio: '', departamento: '', pais: 'Colombia', contrasena: ''
  })
  const [correoDisponible, setCorreoDisponible] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()
  const { registro } = useAuth()

  const cambiar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const verificarCorreo = async () => {
    if (!form.correo) return
    try {
      const { data } = await api.post('/auth/verificar-correo', { correo: form.correo })
      setCorreoDisponible(data.disponible)
    } catch (e) {}
  }

  const enviar = async (e) => {
    e.preventDefault()
    setError(''); setCargando(true)
    try {
      await registro(form)
      navigate('/aspirante/subir-cv')
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar')
    } finally {
      setCargando(false)
    }
  }

  const Paso = ({ n, texto, activo }) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
      <div style={{
        width: '36px', height: '36px', borderRadius: '50%',
        background: activo ? '#0a2942' : '#cfd8dc', color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700
      }}>{n}</div>
      <span style={{ fontSize: '11px', marginTop: '6px', color: activo ? '#0a2942' : '#90a4ae' }}>{texto}</span>
    </div>
  )

  return (
    <div style={{
      minHeight: '100vh', background: '#0a2942', padding: '20px',
      borderTop: '4px solid #d4a017', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'
    }}>
      <div
      style={{
        width: '100%',
        maxWidth: '900px',
        marginTop: '20px'
      }}
      >
      <div
        style={{
          textAlign: 'center',
          marginBottom: '20px',
          color: 'white'
        }}
      >
        <img
          src={logoUcaldas}
          alt="Universidad de Caldas"
          style={{
            width: '65px',
            marginBottom: '10px'
          }}
        />

        <h1
          style={{
            fontSize: '20px',
            fontWeight: 700
          }}
        >
          UNIVERSIDAD DE CALDAS
        </h1>

        <p
          style={{
            fontSize: '13px',
            color: '#d4a017',
            fontWeight: 700
          }}
        >
          Registro de Nuevo Aspirante
        </p>

        <div
          style={{
            fontSize: '11px',
            opacity: '.85',
            marginTop: '4px'
          }}
        >
          Sistema de Evaluación de Aspirantes Docentes
        </div>
      </div>

        <div style={{ background: 'white', borderRadius: '10px', borderTop: '5px solid #d4a017', padding: '32px' }}>
          <h2 style={{ textAlign: 'center', color: '#0a2942', fontSize: '20px' }}>Crear cuenta de Aspirante</h2>
          <p style={{ textAlign: 'center', color: '#5a6b7b', fontSize: '12px', marginBottom: '16px' }}>Complete todos los campos marcados con (*)</p>

          <div className="alerta info" style={{ textAlign: 'center', fontSize: '12px' }}>
            Al completar el registro el sistema generará automáticamente un JWT para su sesión inicial.
          </div>

          {error && <div className="alerta error">{error}</div>}

          <form onSubmit={enviar}>
            <div className="form-grid">
              <div className="campo">
                <label>Nombres <span className="req">*</span></label>
                <input name="nombre" value={form.nombre} onChange={cambiar} className={form.nombre ? 'valido' : ''} required />
              </div>
              <div className="campo">
                <label>Apellidos <span className="req">*</span></label>
                <input name="apellido" value={form.apellido} onChange={cambiar} className={form.apellido ? 'valido' : ''} required />
              </div>
              <div className="campo">
                <label>Número de Cédula <span className="req">*</span></label>
                <input name="cedula" value={form.cedula} onChange={cambiar} className={form.cedula ? 'valido' : ''} required />
              </div>
              <div className="campo">
                <label>Correo electrónico <span className="req">*</span></label>
                <input name="correo" type="email" value={form.correo} onChange={cambiar} onBlur={verificarCorreo}
                  className={correoDisponible === true ? 'valido' : ''} required />
              </div>
              <div className="campo">
                <label>Municipio <span className="req">*</span></label>
                <input name="municipio" value={form.municipio} onChange={cambiar} className={form.municipio ? 'valido' : ''} />
              </div>
              <div className="campo">
                <label>Departamento <span className="req">*</span></label>
                <input name="departamento" value={form.departamento} onChange={cambiar} className={form.departamento ? 'valido' : ''} />
              </div>
              <div className="campo">
                <label>País <span className="req">*</span></label>
                <input name="pais" value={form.pais} onChange={cambiar} className={form.pais ? 'valido' : ''} />
              </div>
              <div className="campo">
                <label style={{ color: '#c62828' }}>Contraseña (mín. 8 c.) <span className="req">*</span></label>
                <input name="contrasena" type="password" value={form.contrasena} onChange={cambiar} minLength={8} required />
              </div>
            </div>

            {correoDisponible === false && <div className="alerta error" style={{ marginTop: '12px' }}>Este correo ya está registrado</div>}

            <div className="alerta info" style={{ marginTop: '16px', textAlign: 'center', fontSize: '12px' }}>
              🔍 El sistema valida en tiempo real que el correo no esté registrado — POST /api/auth/verificar-correo
            </div>
            <p style={{ fontSize: '11px', color: '#90a4ae', textAlign: 'center', marginBottom: '20px' }}>
              Contraseña: mínimo 8 caracteres · 1 mayúscula · 1 número · Almacenada como hash bcrypt (no texto plano)
            </p>

            <div style={{ display: 'flex', margin: '20px 0' }}>
              <Paso n="1" texto="Registro" activo={true} />
              <Paso n="2" texto="Verificación email" activo={false} />
              <Paso n="3" texto="Panel Aspirante" activo={false} />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => navigate('/login')}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-azul" style={{ flex: 1, justifyContent: 'center' }} disabled={cargando}>
                {cargando ? 'Creando...' : 'Crear cuenta →'}
              </button>
            </div>
          </form>
        </div>
      </div>
      </div>
  )
}
