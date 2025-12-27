const mongoose = require("mongoose");
const { Schema } = mongoose;

const userQuestionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },

  generationId: {
    type: String,
    required: true,
    unique: true, // Ensures one session per ID
  },

  prompt: { type: String },
  totalQuestions: { type: Number },
  topic: { type: String },
  types: [{ type: String }], // ["MCQ", "TF", "FITB", "SA"]
  questionIds: [{ type: Schema.Types.ObjectId, ref: "Question" }],

  generatedAt: {
    type: Date,
    default: Date.now,
  },

  // ✅ Stores quiz score
  score: {
    total: { type: Number }, // total questions attempted
    correct: { type: Number }, // correct answers
    percent: { type: Number, min: 0, max: 100 ,}, // percentage score
    attemptedAt: { type: Date }, // when user submitted the quiz
    breakdown: {
      easy: {
        correct: { type: Number },
        total: { type: Number },
      },
      medium: {
        correct: { type: Number },
        total: { type: Number },
      },
      hard: {
        correct: { type: Number },
        total: { type: Number },
      },
    },
  },

  // ✅ Stores user's selected answers per question
  userAnswers: [
    {
      questionId: {
        type: Schema.Types.ObjectId,
        ref: "Question",
        required: true,
      },
      selectedOption: { type: Schema.Types.Mixed, required: true }, // number (MCQ/TF) or string (FITB/SA)
      isCorrect: { type: Boolean, required: true },
      _id: false,
    },
  ],
});

module.exports = mongoose.model("UserQuestion", userQuestionSchema);
