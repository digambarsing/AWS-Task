import express from "express";
import Account from "../models/AWSAccounts.js";

const router = express.Router();

// Save AWS account
router.post("/save-account", async (req, res) => {
  try {
    const { accountId, accountName, status } = req.body;

    const account = await Account.findOneAndUpdate(
      { accountId },
      { accountId, accountName, status },
      { upsert: true, new: true }
    );

    res.status(200).json({ message: "Account saved", account });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



router.get("/get-all", async (req, res) => {
  try {
    const accounts = await Account.find().sort({ createdAt: -1 });
    res.json({ accounts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;