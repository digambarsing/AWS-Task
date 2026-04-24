import mongoose from "mongoose";

const accountInfoSchema = new mongoose.Schema({
  accountId: { type: String, required: true, unique: true },
  accountName: { type: String, required: true },
  email: { type: String, required: true },
  status: { type: String, required: true },
  joinedMethod: { type: String, required: true },
  joinedTimestamp: { type: Date, required: true }
}, { timestamps: true });

export default mongoose.model("AccountInfo", accountInfoSchema);