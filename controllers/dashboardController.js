const Record = require("../models/Record");

const getSummary = async (req, res) => {
  try {
    const [summary] = await Record.aggregate([
      {
        $group: {
          _id: null,
          totalIncome: { $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] } },
          totalExpenses: { $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] } },
          totalRecords: { $sum: 1 },
        },
      },
      {
        $addFields: {
          netBalance: { $subtract: ["$totalIncome", "$totalExpenses"] },
        },
      },
    ]);

    res.json({
      totalIncome: summary?.totalIncome || 0,
      totalExpenses: summary?.totalExpenses || 0,
      netBalance: summary?.netBalance || 0,
      totalRecords: summary?.totalRecords || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCategoryTotals = async (req, res) => {
  try {
    const totals = await Record.aggregate([
      {
        $group: {
          _id: { category: "$category", type: "$type" },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      {
        $project: {
          _id: 0,
          category: "$_id.category",
          type: "$_id.type",
          total: 1,
          count: 1,
        },
      },
    ]);

    res.json({ totals });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMonthlyTrends = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const trends = await Record.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { month: { $month: "$date" }, type: "$type" },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.month": 1 } },
      {
        $project: {
          _id: 0,
          month: "$_id.month",
          type: "$_id.type",
          total: 1,
        },
      },
    ]);

    res.json({ year, trends });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRecentActivity = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const records = await Record.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ records });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity };