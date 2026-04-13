const express = require("express");
const router = express.Router();

const {
  createDoctor,
  createNurse,
  getAllUsers,
  assignNurseToDoctor,
  syncNurseProfiles,
} = require("../controllers/admin.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");

router.post("/doctors", authMiddleware, roleMiddleware("admin"), createDoctor);
router.post("/nurses", authMiddleware, roleMiddleware("admin"), createNurse);
router.get("/users", authMiddleware, roleMiddleware("admin"), getAllUsers);
router.patch(
  "/assign-nurse",
  authMiddleware,
  roleMiddleware("admin"),
  assignNurseToDoctor
);
router.post(
  "/sync-nurse-profiles",
  authMiddleware,
  roleMiddleware("admin"),
  syncNurseProfiles
);

module.exports = router;