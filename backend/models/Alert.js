const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    vaultItem: { type: mongoose.Schema.Types.ObjectId, ref: "VaultItem" },
    type: { type: String, enum: ["weak-password", "reused-password", "updated-strength"], required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);
