const mongoose = require("mongoose");
const { Schema } = mongoose;

const testCaseSchema = new Schema(
  {
    args: { type: [Schema.Types.Mixed], required: true },
    kwargs: { type: Schema.Types.Mixed, required: true },
    expected: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const constraintsSchema = new Schema(
  {
    time_complexity: { type: String },
    space_complexity: { type: String },
  },
  { _id: false }
);

const questionSchema = new Schema({
  type: {
    type: String,
    enum: ["MCQ", "TF", "FITB", "SAQ", "CODE"],
    required: true,
  },
  topic: { type: String, required: true },
  subtopic: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    required: true,
  },
  question: { type: String, required: true },
  data: Schema.Types.Mixed, // Free-form structure
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Question", questionSchema);
