const { generateMCQs, generateTFQs,generateFITBQs, generateSAQs} = require("../controllers/gemini_api_call");

const router = require("express").Router();

router.post("/mcq", generateMCQs);
router.post("/tf", generateTFQs);
router.post("/fitb", generateFITBQs);
router.post("/sa", generateSAQs);
// router.post("/coding", generateCodingQs);

module.exports = router;