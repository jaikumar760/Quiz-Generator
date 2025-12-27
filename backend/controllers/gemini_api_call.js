const fs = require("fs");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");
const jwt = require("jsonwebtoken");

const {
  MCQ_PROMPT,
  TF_PROMPT,
  FILL_IN_THE_BLANK_PROMPT,
  SHORT_ANSWER_PROMPT,
  CODING_PROMPT,
} = require("../prompts/prompt");
const { saveGeneratedQuestions } = require("./save_questions");
const {logFailedParse,logLLMResponse,logUserQuery} = require("./loggers")

const MODEL = process.env.MODEL_NAME || "gemini-2.5-flash";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// ---------------------- caller ----------------------


async function callGemini(req, res, systemPrompt, questionType) {
  try {
    const userPrompt = req.body.message;
    const numQuestions = req.body.numQuestions || 10;
    const userId = req.user?.id;

    if (!userPrompt || userPrompt.trim() === "") {
      return { error: "User prompt required" };
    }

    const BATCH_SIZE = 30;
    const MAX_ATTEMPTS = 10;

    console.log(
      `User prompt: ${userPrompt}\nNumber of Questions: ${numQuestions}`
    );

    const chat = genAI.chats.create({
      model: MODEL,
      history: [],
      config: { systemInstruction: systemPrompt },
    });

    let fullResponse = [];
    let allQuestions = [];
    let remaining = numQuestions;
    let batchNumber = 1;
    let attempts = 0;
    let topic = "";

    while (remaining > 0 && attempts < MAX_ATTEMPTS) {
      const currentBatchSize = Math.min(BATCH_SIZE, remaining);
      const prompt = `${userPrompt}\nGenerate ${currentBatchSize} questions starting from id ${
        allQuestions.length + 1
      }.`;

      console.log(
        `Sending batch ${batchNumber}: requesting ${currentBatchSize} questions`
      );

      const stream = await chat.sendMessageStream({ message: prompt });

      let streamedText = "";
      for await (const chunk of stream) {
        streamedText += chunk.text;
      }

      // console.log(
      //   `STREAMED TEXT TOKENS: ${estimateTokenCount(
      //     streamedText
      //   )}\nSTREAMED TEXT:\n${streamedText}`
      // );

      fullResponse.push(streamedText);

      const parsed = parseLLMJson(streamedText);
      const questions = parsed.questions || parsed;

      if (!Array.isArray(questions)) {
        throw new Error("Parsed questions is not an array");
      }

      if (!topic && parsed.topic) topic = parsed.topic;

      allQuestions.push(...questions);
      remaining = numQuestions - allQuestions.length;
      batchNumber++;
      attempts++;
    }

    if (allQuestions.length < numQuestions) {
      console.warn(
        "Max continuation attempts reached. Sending partial results."
      );
    }

    // logUserQuery(userPrompt, numQuestions);
    // logLLMResponse(fullResponse, allQuestions.length);

    const { generationId, questions } = await saveGeneratedQuestions({
      userId,
      prompt: userPrompt,
      questions: allQuestions.slice(0, numQuestions),
      questionType,
      topic,
    });

    return res.status(200).json({
      generationId,
      topic,
      totalQuestion: allQuestions.length,
      questions: questions,
    });
  } catch (error) {
    console.error("Error during Generation:", error);
    return res
      .status(500)
      .json({ error: error.message || "Internal server error" });
  }
}

// ---------------------- Handlers ----------------------

const generateMCQs = (req, res) => {
  callGemini(req, res, MCQ_PROMPT, "MCQ");
};
const generateTFQs = (req, res) =>
  callGemini(req, res, TF_PROMPT, "TF");

const generateFITBQs = (req, res) =>
  callGemini(req, res, FILL_IN_THE_BLANK_PROMPT, "FITB");

const generateSAQs = (req, res) =>
  callGemini(req, res, SHORT_ANSWER_PROMPT, "SAQ");

async function generateCodingQs(req, res) {
  try {
    const accessToken = req.cookies.accessToken;
    const decoded = jwt.verify(
      accessToken,
      process.env.JWT_ACCESS_TOKEN_SECRET
    );

    const userPrompt = req.body.message;

    if (!userPrompt || userPrompt.trim() === "") {
      return res.status(400).json({ error: "Prompt message is required" });
    }

    const result = await genAI.models.generateContent({
      model: "gemini-1.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: CODING_PROMPT,
      },
    });

    const jsonData = parseLLMJson(result.text);

    if (!jsonData || !Array.isArray(jsonData)) {
      return res
        .status(400)
        .json({ error: "Failed to generate coding questions" });
    }

    await saveGeneratedQuestions({
      userId: decoded.id,
      prompt: userPrompt,
      questions: jsonData,
      questionType: "CODING",
      topic: "Coding Problems",
    });

    res.json({
      topic: "Coding Problems",
      totalQuestion: jsonData.length,
      questions: jsonData,
    });
  } catch (error) {
    console.error("Error calling Gemini:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// ---------------------- Helpers ----------------------


function parseLLMJson(data) {
  try {
    // 1. Trim whitespace and remove markdown code fences.
    let cleaned = data.replace(/```(json)?/g, "").trim();

    // 2. Find the index of the first '{' to start the JSON.
    const startIndex = cleaned.indexOf('{');
    if (startIndex === -1) {
      throw new Error("Could not find the start of a JSON object ('{').");
    }

    // 3. Find the index of the VERY LAST '}' to end the JSON.
    const endIndex = cleaned.lastIndexOf('}');
    if (endIndex === -1 || endIndex < startIndex) {
      throw new Error("Could not find a complete JSON object structure.");
    }

    // 4. Extract the substring that contains the FULL JSON object.
    // This is the crucial step that the regex gets wrong.
    let jsonString = cleaned.substring(startIndex, endIndex + 1);

    // 5. Now, attempt to parse the complete, isolated JSON string.
    const parsed = JSON.parse(jsonString);
    console.log("Successfully parsed JSON.");
    return parsed;

  } catch (err) {
    console.error("Failed to parse JSON from LLM output:", err.message);
    // You could log the `jsonString` here to debug what was attempted.
    // console.log("Attempted to parse:", jsonString);
    return {};
  }
}

// ---------------------- Exports ----------------------

module.exports = {
  generateMCQs,
  generateTFQs,
  generateFITBQs,
  generateSAQs,
  generateCodingQs,
};
