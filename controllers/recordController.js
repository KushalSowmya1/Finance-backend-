const Record = require("../models/Record");

// POST /api/records  (admin only)
const createRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;

    if (!amount || !type || !category) {
      return res.status(400).json({ message: "amount, type, and category are required" });
    }

    const record = await Record.create({
      amount,
      type,
      category,
      date: date || Date.now(),
      notes,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: "Record created", record });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET /api/records  (viewer, analyst, admin)
// Supports: ?type=income|expense  ?category=X  ?startDate=Y  ?endDate=Z
//           ?page=1  ?limit=10  ?search=keyword
const getRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate, search, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = { $regex: category, $options: "i" };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (search) {
      filter.$or = [
        { category: { $regex: search, $options: "i" } },
        { notes: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Record.countDocuments(filter);
    const records = await Record.find(filter)
      .populate("createdBy", "name email")
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      records,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/records/:id  (viewer, analyst, admin)
const getRecordById = async (req, res) => {
  try {
    const record = await Record.findById(req.params.id).populate("createdBy", "name email");
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ record });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/records/:id  (admin only)
const updateRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;

    const record = await Record.findByIdAndUpdate(
      req.params.id,
      { amount, type, category, date, notes },
      { new: true, runValidators: true }
    );

    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Record updated", record });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE /api/records/:id  (admin only) — soft delete
const deleteRecord = async (req, res) => {
  try {
    const record = await Record.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Record deleted (soft)" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };