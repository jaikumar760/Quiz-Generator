const router = require("express").Router();

const {
  signUp,
  login,
  renewAccessToken,
  getProfile,
  logout,
  changePassword
} = require("../controllers/authController");
const { signupValidation, loginValidation } = require("../middleware/authValidation");
const verifyAccessToken = require("../middleware/verifyAccessToken");

router.post("/signup",signupValidation, signUp);
router.post("/login",loginValidation, login);
router.post("/changePassword",verifyAccessToken,changePassword)
router.get("/refresh-token", renewAccessToken);
router.get("/profile", verifyAccessToken,getProfile);
router.post("/logout",verifyAccessToken, logout);


module.exports = router;
