const mongoose = require("mongoose");

const vaultItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    website: { type: String, default: "" },
    usernameCipher: { type: String, required: true },
    passwordCipher: { type: String, required: true },
    notesCipher: { type: String, default: "" },
    iv: { type: String, required: true },
    strengthScore: { type: Number, default: 0 },
    strengthLabel: { type: String, default: "Unknown" },
    suggestions: [{ type: String }],
    tags: [{ type: String }],
    favorite: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("VaultItem", vaultItemSchema);
