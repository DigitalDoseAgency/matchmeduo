import { config } from "dotenv";
import connectDb from "./db/index.js";
import { app } from "./app.js";

config();

const port = process.env.PORT || 8000;

connectDb()
  .then(
    app.listen(port, () => {
      console.log(`Server at http://localhost:${port}`);
    }),
  )
  .catch((err) => {
    console.log("MongoDB connection failed", err);
  });
