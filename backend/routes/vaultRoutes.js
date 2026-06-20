const express = require("express");
const requireAuth = require("../middleware/auth");
const { listItems, getItem, createItem, updateItem, deleteItem } = require("../controllers/vaultController");

const router = express.Router();

router.use(requireAuth);
router.get("/", listItems);
router.post("/", createItem);
router.get("/:id", getItem);
router.put("/:id", updateItem);
router.delete("/:id", deleteItem);

module.exports = router;
