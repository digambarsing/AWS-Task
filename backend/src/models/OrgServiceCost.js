import mongoose from "mongoose";

const OrgServiceCostSchema = new mongoose.Schema({
  month: String,
  startDate: Date,
  endDate: Date,
  serviceCosts: [
    {
      serviceName: String,
      cost: Number
    }
  ],
  totalCost: Number
}, { timestamps: true });

export default mongoose.model("OrgServiceCost", OrgServiceCostSchema);