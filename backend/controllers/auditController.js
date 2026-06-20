const VaultItem = require("../models/VaultItem");
const Alert = require("../models/Alert");
const Activity = require("../models/Activity");
const { strengthFromPlainText } = require("../utils");

async function auditPlainPassword(req, res) {
  const result = strengthFromPlainText(req.body.password || "");
  res.json(result);
}

async function auditVault(req, res) {
  const items = await VaultItem.find({ user: req.user._id }).sort({ strengthScore: 1 });
  const weak = items.filter((item) => item.strengthScore <= 1);
  const fair = items.filter((item) => item.strengthScore === 2);
  const strong = items.filter((item) => item.strengthScore >= 3);

  await Activity.create({ user: req.user._id, action: "RUN_AUDIT", details: "Vault audit completed", ipAddress: req.ip });

  res.json({
    total: items.length,
    weak: weak.length,
    fair: fair.length,
    strong: strong.length,
    items
  });
}

async function listAlerts(req, res) {
  const alerts = await Alert.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ alerts });
}

async function markAlertRead(req, res) {
  const alert = await Alert.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );
  if (!alert) return res.status(404).json({ message: "Alert not found." });
  res.json({ alert });
}

module.exports = { auditPlainPassword, auditVault, listAlerts, markAlertRead };
