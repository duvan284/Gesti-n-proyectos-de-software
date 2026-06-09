/**
 * ServicioGemini - HU-04
 * Procesa el CV con Google Gemini 2.5 Flash.
 * Extrae datos estructurados del texto del CV en formato JSON.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const API_KEY = process.env.GEMINI_API_KEY;

const PROMPT_EXTRACCION = `
Eres un asistente experto en análisis de hojas de vida académicas para la Universidad de Caldas.

Analiza el siguiente CV de un aspirante docente y extrae EXACTAMENTE estos datos en formato JSON.

Estructura JSON requerida:

{
  "experiencia_docente_anios": 0,
  "experiencia_previa_anios": 0,
  "formacion_maxima": "Pregrado",
  "num_articulos_a1": 0,
  "num_articulos_a2": 0,
  "num_articulos_c": 0,
  "num_libros": 0,
  "num_capitulos_libro": 0,
  "num_patentes": 0,
  "num_variedades": 0,
  "num_ponencias_int": 0,
  "num_ponencias_nac": 0,
  "num_inv_investigador": 0,
  "num_inv_coinvestigador": 0,
  "num_distinciones": 0,
  "otros_diplomados": 0
}

IMPORTANTE:

- Responde únicamente un objeto JSON válido.
- No uses markdown.
- No uses bloques \`\`\`json.
- No agregues explicaciones.
- No escribas texto antes ni después del JSON.
- Si un dato no existe, usa 0.
- Todos los textos deben estar en español.

CV A ANALIZAR:
`;

/**
 * Procesa el texto de un CV usando Gemini
 */
async function procesarCV(textoCV) {

  if (!API_KEY) {
    console.log('⚠ GEMINI_API_KEY no configurada');

    return {
      exito: true,
      simulado: true,
      datos: analisisSimulado(textoCV),
      modelo: 'Simulado',
      tiempo_resp: 0,
      tokens: 0
    };
  }

  try {

    console.log('🤖 Procesando CV con Gemini 2.5 Flash...');

    const inicio = Date.now();

    const genAI = new GoogleGenerativeAI(API_KEY);

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash'
    });

    const result = await model.generateContent(
      PROMPT_EXTRACCION + textoCV
    );

    const respuesta = await result.response.text();

    const tiempo = (
      (Date.now() - inicio) / 1000
    ).toFixed(1);

    console.log('✅ Respuesta recibida de Gemini');

    let jsonLimpio = respuesta
      .replace(/```json/gi, '')
      .replace(/```/gi, '')
      .trim();

    const inicioJson = jsonLimpio.indexOf('{');
    const finJson = jsonLimpio.lastIndexOf('}');

    if (inicioJson === -1 || finJson === -1) {
      throw new Error(
        'No se encontró un JSON válido en la respuesta'
      );
    }

    jsonLimpio = jsonLimpio.substring(
      inicioJson,
      finJson + 1
    );

    let datos;

    try {
      datos = JSON.parse(jsonLimpio);
    } catch (errorJson) {

      console.error(
        '❌ Error convirtiendo respuesta a JSON'
      );

      console.error(
        'Respuesta completa de Gemini:'
      );

      console.error(respuesta);

      throw new Error(
        'Gemini devolvió un JSON inválido'
      );
    }

    return {
      exito: true,
      simulado: false,
      datos,
      modelo: 'gemini-2.5-flash',
      tiempo_resp: tiempo,
      tokens:
        result.response?.usageMetadata?.totalTokenCount || 0
    };

  } catch (err) {

    console.error('❌ Error Gemini:', err.message);

    return {
      exito: false,
      error: err.message,
      datos: analisisSimulado(textoCV)
    };
  }
}

/**
 * Análisis básico de respaldo
 * Se usa cuando Gemini falla
 */
function analisisSimulado(texto) {

  const t = (texto || '').toLowerCase();

  let formacion = 'Pregrado';

  if (
    t.includes('doctor') ||
    t.includes('phd')
  ) {
    formacion = 'Doctorado';
  }
  else if (
    t.includes('maestr') ||
    t.includes('master')
  ) {
    formacion = 'Maestría';
  }
  else if (
    t.includes('especial')
  ) {
    formacion = 'Especialización';
  }

  const contar = (regex) =>
    (texto.match(regex) || []).length;

  return {

    experiencia_docente_anios: 3.5,

    experiencia_previa_anios: 5.0,

    formacion_maxima: formacion,

    num_articulos_a1: contar(/a1|q1/gi),

    num_articulos_a2: contar(/a2|q2/gi),

    num_articulos_c: 0,

    num_libros: contar(/libro/gi),

    num_capitulos_libro: contar(
      /cap[ií]tulo/gi
    ),

    num_patentes: contar(/patente/gi),

    num_variedades: 0,

    num_ponencias_int: contar(
      /ponencia.*internacional|internacional.*ponencia/gi
    ),

    num_ponencias_nac: contar(
      /ponencia.*nacional|nacional.*ponencia/gi
    ),

    num_inv_investigador: contar(
      /investigador principal/gi
    ),

    num_inv_coinvestigador: contar(
      /co-?investigador/gi
    ),

    num_distinciones: contar(
      /distinci[oó]n|reconocimiento|premio/gi
    ),

    otros_diplomados: contar(
      /diplomado/gi
    )
  };
}

module.exports = {
  procesarCV
};