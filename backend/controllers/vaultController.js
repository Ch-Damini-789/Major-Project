const VaultItem = require("../models/VaultItem");
const Alert = require("../models/Alert");
const Activity = require("../models/Activity");
const { strengthFromScore } = require("../utils");

async function listItems(req, res) {
  const items = await VaultItem.find({ user: req.user._id }).sort({ updatedAt: -1 });
  res.json({ items });
}

async function getItem(req, res) {
  const item = await VaultItem.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ message: "Vault item not found." });
  res.json({ item });
}

async function createItem(req, res) {
  const { title, website, usernameCipher, passwordCipher, notesCipher, iv, strengthScore, suggestions, tags } = req.body;
  const strengthLabel = strengthFromScore(Number(strengthScore || 0));

  const item = await VaultItem.create({
    user: req.user._id,
    title,
    website,
    usernameCipher,
    passwordCipher,
    notesCipher,
    iv,
    strengthScore,
    strengthLabel,
    suggestions,
    tags
  });

  if (Number(strengthScore) <= 1) {
    await Alert.create({
      user: req.user._id,
      vaultItem: item._id,
      type: "weak-password",
      message: `${title} has a weak password. Update it soon.`
    });
  }

  await Activity.create({ user: req.user._id, action: "CREATE_PASSWORD", details: title, ipAddress: req.ip });
  res.status(201).json({ item });
}

async function updateItem(req, res) {
  const item = await VaultItem.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ message: "Vault item not found." });

  const oldScore = item.strengthScore;
  Object.assign(item, req.body);
  item.strengthLabel = strengthFromScore(Number(item.strengthScore || 0));
  await item.save();

  if (oldScore !== item.strengthScore) {
    await Alert.create({
      user: req.user._id,
      vaultItem: item._id,
      type: "updated-strength",
      message: `${item.title} strength changed to ${item.strengthLabel}.`
    });
  }

  await Activity.create({ user: req.user._id, action: "UPDATE_PASSWORD", details: item.title, ipAddress: req.ip });
  res.json({ item });
}

async function deleteItem(req, res) {
  const item = await VaultItem.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ message: "Vault item not found." });

  await Activity.create({ user: req.user._id, action: "DELETE_PASSWORD", details: item.title, ipAddress: req.ip });
  res.json({ message: "Vault item deleted." });
}

module.exports = { listItems, getItem, createItem, updateItem, deleteItem };
