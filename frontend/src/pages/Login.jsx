import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import logoUcaldas from '../assets/logo-ucaldas.png'

export default function Login() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [recordar, setRecordar] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const manejarLogin = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      const usuario = await login(
        correo,
        contrasena,
        recordar
      )

      navigate(
        usuario.rol === 'administrador'
          ? '/admin/ranking'
          : '/aspirante/subir-cv'
      )
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Error al iniciar sesión'
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#032c5a',
        backgroundImage: `
          linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        borderTop: '6px solid #d4a017',
        borderBottom: '6px solid #d4a017',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '30px'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px'
        }}
      >
        {/* CABECERA */}

        <div
          style={{
            textAlign: 'center',
            color: 'white',
            marginBottom: '18px'
          }}
        >
          <img
            src={logoUcaldas}
            alt="Universidad de Caldas"
            style={{
              width: '58px',
              marginBottom: '10px'
            }}
          />

          <h1
            style={{
              fontSize: '18px',
              fontWeight: 700
            }}
          >
            UNIVERSIDAD DE CALDAS
          </h1>

          <div
            style={{
              fontSize: '12px',
              opacity: '.9'
            }}
          >
            Sistema de Evaluación de Aspirantes Docentes
          </div>

          <div
            style={{
              color: '#d4a017',
              fontWeight: 700,
              fontSize: '13px',
              marginTop: '4px'
            }}
          >
            LUMINA SPARGO ®
          </div>
        </div>

        {/* TARJETA */}

        <div
          style={{
            background: '#fff',
            borderRadius: '14px',
            borderTop: '5px solid #d4a017',
            padding: '20px',
            boxShadow: '0 20px 40px rgba(0,0,0,.25)'
          }}
        >
          <h2
            style={{
              textAlign: 'center',
              color: '#0a2942',
              marginBottom: '5px'
            }}
          >
            Iniciar Sesión
          </h2>

          <p
            style={{
              textAlign: 'center',
              color: '#777',
              fontSize: '12px',
              marginBottom: '14px'
            }}
          >
            Ingrese sus credenciales institucionales
          </p>

          <div
            style={{
              background: '#dce9ff',
              border: '1px solid #4f7ecb',
              color: '#1f4f9d',
              textAlign: 'center',
              fontSize: '11px',
              padding: '8px',
              borderRadius: '4px',
              marginBottom: '16px'
            }}
          >
            🔐 Autenticación JWT — Bearer Token — Sesión de 8 horas
          </div>

          {error && (
            <div className="alerta error">
              {error}
            </div>
          )
          }
          <form onSubmit={manejarLogin}>
            <div className="campo">
              <label>Correo electrónico</label>
              <input
                type="email"
                value={correo}
                onChange={(e) =>
                  setCorreo(e.target.value)
                }
                placeholder="correo@ucaldas.edu.co"
                required
              />
            </div>

            <div
              className="campo"
              style={{ marginTop: '12px' }}
            >
              <label>Contraseña</label>

              <input
                type="password"
                value={contrasena}
                onChange={(e) =>
                  setContrasena(e.target.value)
                }
                placeholder="••••••••"
                required
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '11px',
                marginTop: '12px'
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#666',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="checkbox"
                  checked={recordar}
                  onChange={(e) => setRecordar(e.target.checked)}
                />
                Recordar sesión
              </label>

              <span
                style={{
                  color: '#1f5fbf',
                  cursor: 'pointer'
                }}
              >
                ¿Olvidó su contraseña?
              </span>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="btn btn-azul"
              style={{
                width: '100%',
                justifyContent: 'center',
                marginTop: '14px',
                padding: '12px'
              }}
            >
              {cargando
                ? 'Ingresando...'
                : 'Ingresar al Sistema →'}
            </button>
          </form>

          <div
            style={{
              background: '#f4f6f9',
              marginTop: '12px',
              borderRadius: '6px',
              padding: '12px',
              textAlign: 'center',
              fontSize: '11px',
              color: '#666'
            }}
          >
            <strong>Al ingresar al sistema:</strong>
            <br />
            1. Verifica hash bcrypt de la contraseña
            <br />
            2. Genera JWT firmado con rol y id
            <br />
            3. Expira en 8h
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              marginTop: '14px'
            }}
          >
            <button
              type="button"
              className="btn btn-outline"
            >
              ← Panel Aspirante
            </button>

            <button
              type="button"
              className="btn btn-outline"
            >
              → Panel Admin
            </button>
          </div>

          <div
            style={{
              borderTop: '1px solid #ddd',
              marginTop: '14px',
              paddingTop: '14px'
            }}
          >
            <button
              type="button"
              onClick={() => navigate('/registro')}
              style={{
                width: '100%',
                background: '#dff3e2',
                border: '1px solid #2e7d32',
                color: '#2e7d32',
                padding: '12px',
                borderRadius: '6px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              ¿Nuevo aspirante? → Crear cuenta
            </button>
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            textAlign: 'center',
            color: 'rgba(255,255,255,.55)',
            fontSize: '11px'
          }}
        >
          Universidad de Caldas · Sistema de Evaluación de Aspirantes Docentes · 2026
        </div>
      </div>
    </div>
  )
}
