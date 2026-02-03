import mongoose from "mongoose";
import { DB_NAME } from "../utils/constant.js";
const connectDb = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_NAME}`,
    );
    console.log(`\n MongoDb Connected`);
  } catch (error) {
    console.log("MongoDb connection Failed", error);
    process.exit(1);
  }
};
export default connectDb;
