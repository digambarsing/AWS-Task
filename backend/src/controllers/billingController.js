import OrgServiceCost from "../models/OrgServiceCost.js";
import OrgBilling from "../models/OrgBilling.js";

// ===============================
// Store the AWS Billing Data
// ===============================
export const saveserviceBilling = async (req, res) => {
  try {
    const { month, startDate, endDate, rows } = req.body;

    // Updated validation for new schema
    if (!month || !startDate || !endDate || !rows || rows.length === 0) {
      return res.status(400).json({
        error: "Missing required fields",
      });
    }

    // Save using the new schema field
    const saved = await OrgBilling.create({
      month,
      startDate,
      endDate,
      rows,
    });

    return res.status(201).json({
      message: "AWS billing stored successfully",
      data: saved,
    });

  } catch (error) {
    console.error("Error saving billing:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
};

// ===============================
// Fetch All Billing Records
// ===============================
// export const getAllBilling = async (req, res) => {
//   try {
//     const data = await OrgBilling.find().sort({ createdAt: -1 });
//     return res.json(data);
//   } catch (error) {
//     console.error("Error fetching billing:", error);
//     return res.status(500).json({
//       error: "Internal Server Error",
//     });
//   }
// };
export const getAllBilling = async (req, res) => {
  try {
    const { start, end } = req.query;

    let filter = {};

    // If date filter is provided
    if (start && end) {
      filter = {
        startDate: { $gte: start },
        endDate: { $lte: end }
      };
    }

    const data = await OrgBilling.find(filter).sort({ createdAt: -1 });

    // flatten all rows into one big array
    let allRows = [];
    data.forEach(doc => {
      allRows = [...allRows, ...doc.rows];
    });

    return res.json(allRows);  // frontend expects rows directly
  } catch (error) {
    console.error("Error fetching billing:", error);
    return res.status(500).json({
      error: "Internal Server Error",
    });
  }
};

export const saveOrgBilling = async (req, res) => {
  try {
    const { month, startDate, endDate, serviceCosts } = req.body;

    const totalCost = serviceCosts.reduce(
      (sum, item) => sum + item.cost,
      0
    );

    const data = await OrgServiceCost.findOneAndUpdate(
      { month },
      {
        month,
        startDate,
        endDate,
        serviceCosts,
        totalCost
      },
      { new: true, upsert: true }
    );

    res.json({
      message: "AWS org billing saved successfully",
      data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getOrgBilling = async (req, res) => {
  try {
    const data = await OrgServiceCost.find().sort({ createdAt: -1 }); // latest first

    res.json({
      message: "AWS org billing fetched successfully",
      data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


export const getAccountBillingDetails = async (req, res) => {
  try {
    const { account, start, end } = req.query;

    if (!account || !start || !end) {
      return res.status(400).json({ error: "Missing query parameters" });
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    const docs = await OrgBilling.find({});

    let rows = [];

    docs.forEach(doc => {
      if (!doc.rows) return;

      const filtered = doc.rows.filter(r => {
        return (
          String(r.AccountId) === String(account) &&
          new Date(r.StartDate) >= startDate &&
          new Date(r.EndDate) <= endDate
        );
      });

      rows.push(...filtered);
    });

    return res.json({ rows });
  } catch (e) {
    console.error("Error fetching account billing", e);
    return res.status(500).json({ error: "Internal server error" });
  }
};