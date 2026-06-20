const express = require("express");
const requireAuth = require("../middleware/auth");
const { updateProfile, updateSettings, listActivity } = require("../controllers/userController");

const router = express.Router();

router.use(requireAuth);
router.put("/profile", updateProfile);
router.put("/settings", updateSettings);
router.get("/activity", listActivity);

module.exports = router;
