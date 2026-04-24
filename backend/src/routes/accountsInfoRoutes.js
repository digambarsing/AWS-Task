import express from "express";
import AccountInfo from "../models/AccountInfo.js";   // ✅ FIXED

import { saveAccountsInfo } from "../controllers/accountsInfoController.js";

const router = express.Router();

router.post("/accountsinfo", saveAccountsInfo);



router.get("/accountsinfo", async (req, res) => {
  try {
    const accounts = await AccountInfo.find().sort({ accountName: 1 });
    res.status(200).json({ success: true, accounts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;