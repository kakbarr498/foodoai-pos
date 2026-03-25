import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// suppress deprecation warning about strictQuery default change
mongoose.set('strictQuery', false);

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodoai';

mongoose.connect(MONGODB_URI).then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('MongoDB connection error', err);
  process.exit(1);
});

export default mongoose;
