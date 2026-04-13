// const express = require("express");
// const router = express.Router();

// router.get("/test", (req, res) => {
//   res.json({
//     success: true,
//     message: "Auth route working",
//   });
// });

// module.exports = router;
const express = require("express");
const router = express.Router();

const { loginUser, getMe } = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.post("/login", loginUser);
router.get("/me", authMiddleware, getMe);

module.exports = router;