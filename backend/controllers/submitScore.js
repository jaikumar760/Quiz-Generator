const UserQuestion = require("../models/UserQuestion");

const submitScore = async (req, res) => {
  try {
    const { generationId, score, userAnswers } = req.body;

    if (!generationId || !score || !Array.isArray(userAnswers)) {
      return res.status(400).json({
        error: "Missing required fields",
        success: false,
      });
    }

    // 1. Update UserQuestion with score & answers
    const session = await UserQuestion.findOneAndUpdate(
      { generationId },
      {
        $set: {
          score: {
            ...score,
            attemptedAt: new Date(),
          },
          userAnswers,
        },
      },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({
        error: "Quiz session not found",
        success: false,
      });
    }

    res.status(200).json({
      message: "Score submitted and user stats updated",
      success: true,
    });
  } catch (err) {
    console.error("Submit Score Error:", err);
    res.status(500).json({
      error: "Internal server error: " + err.message,
      success: false,
    });
  }
};

module.exports = submitScore;
