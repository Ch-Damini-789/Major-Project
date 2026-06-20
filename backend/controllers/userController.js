const User = require("../models/User");
const Activity = require("../models/Activity");

async function updateProfile(req, res) {
  const { name, email } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, email },
    { new: true, runValidators: true }
  ).select("-passwordHash");

  await Activity.create({ user: req.user._id, action: "UPDATE_PROFILE", details: "Profile updated", ipAddress: req.ip });
  res.json({ user });
}

async function updateSettings(req, res) {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { settings: req.body.settings },
    { new: true, runValidators: true }
  ).select("-passwordHash");

  await Activity.create({ user: req.user._id, action: "UPDATE_SETTINGS", details: "Settings updated", ipAddress: req.ip });
  res.json({ user });
}

async function listActivity(req, res) {
  const activities = await Activity.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ activities });
}

module.exports = { updateProfile, updateSettings, listActivity };
