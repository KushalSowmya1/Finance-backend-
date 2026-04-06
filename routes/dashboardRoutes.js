const express = require("express");
const router = express.Router();
const {
  getSummary,
  getCategoryTotals,
  getMonthlyTrends,
  getRecentActivity,
} = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

// Viewers: basic summary and recent activity
router.get("/summary", authorize("viewer", "analyst", "admin"), getSummary);
router.get("/recent", authorize("viewer", "analyst", "admin"), getRecentActivity);

// Analysts and admins: deeper insights
router.get("/category-totals", authorize("analyst", "admin"), getCategoryTotals);
router.get("/monthly-trends", authorize("analyst", "admin"), getMonthlyTrends);

module.exports = router;