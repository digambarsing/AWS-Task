
import express from "express";
import Report from "../models/Report.js";

const router = express.Router();


// ===============================================
// STORE DATA FROM PYTHON SCRIPT
// POST /api/store-report
// ===============================================
router.post("/store-report", async (req, res) => {
  try {
    const data = req.body;

    const saved = await Report.findOneAndUpdate(
      {
        accountId: data.accountId,
        month: data.month,
      },
      data,
      {
        upsert: true,
        new: true,
      }
    );

    res.json({
      success: true,
      message: "Report stored successfully",
      data: saved,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ===============================================
// GET ALL CLIENTS
// ===============================================
router.get("/accountsinfo", async (req, res) => {
  try {
    const data = await Report.find().sort({ clientName: 1 });

    const accounts = data.map((item) => ({
      _id: item._id,
      accountName: item.clientName,
      accountId: item.accountId,
      status: item.status,
      email: item.email,
      joinedMethod: "INVITED",
      joinedTimestamp: item.createdAt,
    }));

    res.json({ accounts });

  } catch (error) {
    res.status(500).json(error);
  }
});


// ===============================================
// GET REPORT BY ACCOUNT ID
// ===============================================
router.get("/report/:accountId", async (req, res) => {
  try {
    const data = await Report.findOne({
      accountId: req.params.accountId,
    });

    res.json(data);

  } catch (error) {
    res.status(500).json(error);
  }
});


export default router;