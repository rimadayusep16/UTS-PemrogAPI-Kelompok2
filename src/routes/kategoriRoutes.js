const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/kategoriController");
const parseId = require("../middlewares/parseId");
const validateKategori = require("../middlewares/validateKategori");

router.get("/", ctrl.getAll);
router.get("/:id", parseId, ctrl.getById);
router.post("/", validateKategori, ctrl.create);
router.delete("/:id", parseId, ctrl.remove);

module.exports = router;