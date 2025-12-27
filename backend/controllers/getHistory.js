const UserQuestion = require("../models/UserQuestion");

const getUserQuestionHistory = async (req, res) => {
  try {
    const userId = req.user.id; // 👈 from JWT payload

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalSessions = await UserQuestion.countDocuments({ userId });

    const history = await UserQuestion.find({ userId })
      .sort({ generatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("questionIds");  // populate will replace the ids with referenced objects

    res.json({
      success: true,
      history,
      currentPage: page,
      totalPages: Math.ceil(totalSessions / limit),
      totalSessions,
    });
  } catch (err) {
    console.error("Error fetching question history:", err);
    res.status(500).json({error: "Server error" , success: false, });
  }
};

module.exports = { getUserQuestionHistory };
