const fs = require('fs');
const pdf = require('pdf-parse');

async function extraerTextoPDF(ruta) {

    const buffer =
        fs.readFileSync(ruta);

    const data =
        await pdf(buffer);

    return data.text;
}

module.exports = {
    extraerTextoPDF
};