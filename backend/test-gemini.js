const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

async function main() {
    console.log("KEY:", process.env.GEMINI_API_KEY);

    const genAI = new GoogleGenerativeAI(
        process.env.GEMINI_API_KEY
    );

    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash"
    });

    const result = await model.generateContent(
        "Responde únicamente: FUNCIONA"
    );

    console.log(result.response.text());
}

main().catch(console.error);