import { config } from "dotenv";
import connectDb from "./db/index.js";
import { app } from "./app.js";
import { connectSocket } from "./socket.js";

config();

const port = process.env.PORT || 8000;

const httpServer = app.listen(port, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }

  console.log(`Server started at http://0.0.0.0:${port}`);
});
connectSocket(httpServer);
connectDb()
  .then(
    app.listen(port, () => {
      console.log(`Server at http://localhost:${port}`);
      // Start the message cleanup cron job
    }),
  )
  .catch((err) => {
    console.log("MongoDB connection failed", err);
  });
