const jwt = require("jsonwebtoken");

const verifyAccessToken = (req, res, next) => {
  
  // allow preflight
  if (req.method === "OPTIONS") return next();

  const token = req.cookies?.accessToken;
  if (!token) return res.status(401).json({ error: "No access token" , success: false});

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_TOKEN_SECRET);
    req.user = decoded;

    console.log(req.user);
    
    next();
  } catch (err) {
    return res.status(403).json({ error: "Invalid token" , success:false});
  }
};

module.exports = verifyAccessToken;



