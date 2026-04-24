import mongoose from "mongoose";

const rowSchema = new mongoose.Schema({
  AccountId: { type: String, required: true },
  StartDate: { type: String, required: true },
  EndDate: { type: String, required: true },
  Service: { type: String, required: true },
  Region: { type: String, required: true },
  RegionCost: { type: Number, required: true },
  TotalServiceCost: { type: Number, required: true }
});

const accountBillingSchema = new mongoose.Schema({
  month: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },

  // NEW FIELD → Store rows exactly as you want
  rows: { type: [rowSchema], required: true },

  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("OrgBilling", accountBillingSchema);