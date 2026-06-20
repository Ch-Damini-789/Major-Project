const express = require("express");
const requireAuth = require("../middleware/auth");
const { auditPlainPassword, auditVault, listAlerts, markAlertRead } = require("../controllers/auditController");

const router = express.Router();

router.post("/password", auditPlainPassword);
router.get("/vault", requireAuth, auditVault);
router.get("/alerts", requireAuth, listAlerts);
router.patch("/alerts/:id/read", requireAuth, markAlertRead);

module.exports = router;
