import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/aws-billing';
    
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('[v0] MongoDB connected successfully');
    return true;
  } catch (error) {
    console.error('[v0] MongoDB connection error:', error);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('[v0] MongoDB disconnected');
  } catch (error) {
    console.error('[v0] MongoDB disconnection error:', error);
  }
};
