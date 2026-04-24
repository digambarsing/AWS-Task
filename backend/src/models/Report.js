
import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: String,
    cost: Number,
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    clientName: String,
    contactPerson: String,
    email: String,
    accountId: String,
    status: String,
    budgetEnabled: String,
    month: String,

    total: Number,
    previousTotal: Number,

    services: [serviceSchema],

    dailyCosts: [Number],
  },
  {
    timestamps: true,
    collection: "reports",
  }
);

const Report = mongoose.model("Report", reportSchema);

export default Report;