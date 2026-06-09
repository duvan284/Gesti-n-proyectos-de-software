/**
 * Extrae texto de archivos PDF y DOCX para alimentar a Gemini.
 * Usa import dinámico para no requerir las librerías si no están.
 */
const fs = require('fs');
const path = require('path');

async function extraerTexto(rutaArchivo) {
  const ext = path.extname(rutaArchivo).toLowerCase();
  try {
    if (ext === '.pdf') {
      const pdfParse = require('pdf-parse');
      const buffer = fs.readFileSync(rutaArchivo);
      const data = await pdfParse(buffer);
      return data.text;
    } else if (ext === '.docx' || ext === '.doc') {
      const mammoth = require('mammoth');
      const result = await mammoth.extractRawText({ path: rutaArchivo });
      return result.value;
    }
  } catch (err) {
    // Si las librerías no están instaladas, devolver texto vacío para usar fallback
    console.log('Aviso extracción texto:', err.message);
    return '';
  }
  return '';
}

module.exports = { extraerTexto };
