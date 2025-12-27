const Question = require("../models/Questions");
const UserQuestion = require("../models/UserQuestion");
const User = require("../models/User");

const { v4: uuidv4 } = require("uuid");

async function saveGeneratedQuestions({
  userId,
  prompt,
  questions,
  questionType,
  topic,
}) {
  const insertedQuestionIds = [];
  const savedQuestions = [];
  const generationId = uuidv4();

  console.log(questions);

  for (const q of questions) {
    let existing = await Question.findOne({ question: q.question });

    if (!existing) {
      const data = {};
      if (q.options) data.options = q.options;
      if (q.answer !== undefined) data.answer = q.answer;
      if (q.explanation) data.explanation = q.explanation;

      existing = await Question.create({
        type: questionType,
        topic,
        subtopic: q.subtopic,
        difficulty: q.difficulty,
        question: q.question,
        data,
      });
    }

    insertedQuestionIds.push(existing._id);
    savedQuestions.push(existing); // Save for response
  }

  await UserQuestion.create({
    userId,
    generationId,
    prompt,
    totalQuestions: insertedQuestionIds.length,
    topic,
    types: [questionType],
    questionIds: insertedQuestionIds,
  });

  console.log("Questions saved and linked to user.");

  await User.findByIdAndUpdate(userId, {
    $inc: { totalQuizzes: 1 },
  });
  console.log("Total quizzes increased by one");

  return {
    generationId,
    questions: savedQuestions,
  };
}

module.exports = { saveGeneratedQuestions };
