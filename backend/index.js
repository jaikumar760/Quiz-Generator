require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDB = require("./models/db");
const authRouter = require("./routes/authRouter");
const generatorRouter = require("./routes/questionGenRouter");
const { getUserQuestionHistory } = require("./controllers/getHistory");
const verifyAccessToken = require("./middleware/verifyAccessToken");
const submitScore = require("./controllers/submitScore");

const PORT = process.env.PORT || 5000;

const app = express();

// ✅ Connect to MongoDB
connectDB();

// ✅ Define allowed origins

// const allowedOrigins = [
//     "http://localhost:5173",
//     "http://localhost:5174",
//   ];


// app.use(cors({
//   origin: function (origin, callback) {
//     if (!origin || allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(new Error("CORS Not Allowed"));
//     }
//   },
//   credentials: true,
// }));

app.use(cors({
  origin: true,           // Reflect request origin dynamically
  credentials: true,      // Allow sending cookies
}));




// ✅ Logging every request + CORS headers
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  // res.on("finish", () => {
  //   console.log("=== RESPONSE HEADERS ===");
  //   console.log(res.getHeaders());
  // });
  next();
});

// ✅ Middleware
app.use(express.json());
app.use(cookieParser());

// ✅ Routes
app.get("/", (req, res) => {
  res.send("HomePage");
});

app.use("/auth", authRouter);
app.use("/generator",verifyAccessToken, generatorRouter);
app.get("/getHistory", verifyAccessToken, getUserQuestionHistory);
app.post("/submitScore", verifyAccessToken,submitScore)

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🚀 Server started on http://localhost:${PORT}`);
});
