import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  let connected = false;
  let attempts = 0;

  while (!connected && attempts < 5) {
    try {
      const conn = await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      connected = true;
    } catch (error) {
      attempts++;
      console.error(`MongoDB connection attempt ${attempts} failed. Retrying in 3s...`);
      await new Promise((res) => setTimeout(res, 3000));
    }
  }

  if (!connected) {
    console.error(`Failed to connect to MongoDB after ${attempts} attempts`);
    process.exit(1);
  }
};

export default connectDB;