const express = require("express");
const router = express.Router();
const {
  createRecord,
  getRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require("../controllers/recordController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

// Read: all authenticated roles
router.get("/", authorize("viewer", "analyst", "admin"), getRecords);
router.get("/:id", authorize("viewer", "analyst", "admin"), getRecordById);

// Write: admin only
router.post("/", authorize("admin"), createRecord);
router.put("/:id", authorize("admin"), updateRecord);
router.delete("/:id", authorize("admin"), deleteRecord);

module.exports = router;