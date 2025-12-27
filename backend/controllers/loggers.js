const fs = require("fs");
const path = require("path");


const QUERY_LOG_PATH = "./logs/queries.log";
const LLM_RESPONSE_LOG_PATH = "./logs/llm_responses.json";
const FAILED_PARSING_RESPONSE_PATH = "./logs/failed_parsing_responses.json";

// Ensure necessary files/directories exist
[QUERY_LOG_PATH, LLM_RESPONSE_LOG_PATH, FAILED_PARSING_RESPONSE_PATH].forEach(
  (file) => {
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, file.endsWith(".json") ? "[]" : "", "utf-8");
    }
  }
);

function logFailedParse(data, error) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    error: error.message,
    data,
  };

  let existingLogs = [];
  try {
    if (fs.existsSync(FAILED_PARSING_RESPONSE_PATH)) {
      existingLogs = JSON.parse(
        fs.readFileSync(FAILED_PARSING_RESPONSE_PATH, "utf-8")
      );
    }
  } catch (e) {
    console.error("Error reading existing logs:", e.message);
  }

  existingLogs.push(logEntry);

  try {
    fs.writeFileSync(
      FAILED_PARSING_RESPONSE_PATH,
      JSON.stringify(existingLogs, null, 2)
    );
  } catch (e) {
    console.error("Error writing to log file:", e.message);
  }
}

function logUserQuery(query, numQuestions) {
  if (typeof numQuestions !== "number" || isNaN(numQuestions)) {
    numQuestions = 10;
  }

  const logMessage = `${new Date().toISOString()} - Query: "${query}" - Number of Questions: ${numQuestions}\n`;

  try {
    fs.appendFileSync(QUERY_LOG_PATH, logMessage, "utf-8");
    console.log("Query logged successfully");
  } catch (error) {
    console.error("Error logging query:", error);
  }
}

function logLLMResponse(fullResponse, numQuestions) {
  try {
    const data = JSON.parse(fs.readFileSync(LLM_RESPONSE_LOG_PATH, "utf-8"));
    const concatenatedText = fullResponse
      .map((r) => (typeof r === "string" ? r : JSON.stringify(r)))
      .join("\n");

    data.push({
      timestamp: new Date().toISOString(),
      numQuestions,
      estimatedTokens: estimateTokenCount(concatenatedText),
      rawResponse: fullResponse,
    });

    fs.writeFileSync(
      LLM_RESPONSE_LOG_PATH,
      JSON.stringify(data, null, 2),
      "utf-8"
    );
    console.log("LLM response logged successfully");
  } catch (error) {
    console.error("Error logging LLM response:", error);
  }
}

function estimateTokenCount(text) {
  const words = text.trim().split(/\s+/).length;
  return Math.round(words / 0.75);
}


module.exports = {
  logFailedParse,
  logUserQuery,
  logLLMResponse,
};
