import express from "express";
import { DailyCost } from "../models/DailyCost.js";

const router = express.Router();

router.post("/billing/daily", async (req, res) => {
  try {
    const { dailyCosts } = req.body;

    if (!dailyCosts || dailyCosts.length === 0) {
      return res.status(400).json({ error: "No cost data received" });
    }

    // Insert OR update each day's cost
    for (const entry of dailyCosts) {
      await DailyCost.findOneAndUpdate(
        { date: entry.date },         // match by date
        { cost: entry.cost },         // update cost
        { upsert: true, new: true }   // create if not exists
      );
    }

    return res.json({
      message: "Daily cost saved successfully",
      totalDays: dailyCosts.length,
    });

  } catch (error) {
    console.error("Error saving daily cost:", error);
    return res.status(500).json({ error: "Server error saving cost" });
  }
});



// Add in dailyRoutes.js

router.get("/billing/daily", async (req, res) => {
  try {
    const { start, end } = req.query;

    if (!start || !end) {
      return res.status(400).json({ error: "Start & End date required" });
    }

    // Fetch records between date range
    const data = await DailyCost.find({
      date: { $gte: start, $lte: end }
    }).sort({ date: 1 }); // sort by date ascending

    return res.json(data);

  } catch (error) {
    console.error("Error fetching daily cost:", error);
    return res.status(500).json({ error: "Server error fetching data" });
  }
});

export default router;