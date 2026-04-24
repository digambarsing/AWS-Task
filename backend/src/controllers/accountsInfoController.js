import AccountInfo from "../models/AccountInfo.js";

export const saveAccountsInfo = async (req, res) => {
  try {
    let data = req.body;

    // Supporting both single object or array
    if (!Array.isArray(data)) {
      data = [data];
    }

    // Insert Many (upsert prevents duplicates)
    const bulkOps = data.map(acc => ({
      updateOne: {
        filter: { accountId: acc.accountId },
        update: { $set: acc },
        upsert: true
      }
    }));

    await AccountInfo.bulkWrite(bulkOps);

    res.status(200).json({
      success: true,
      message: "Accounts info saved successfully",
    });

  } catch (error) {
    console.error("Save Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save account info",
      error: error.message
    });
  }
};



