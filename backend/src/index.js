import { config } from "dotenv";
import connectDb from "./db/index.js";
import { app } from "./app.js";
import { connectSocket } from "./socket.js";

import { initCronJobs } from "./utils/cron.js";

config();

const port = process.env.PORT || 8000;

connectDb()
  .then(async () => {
  
    // Initialize daily listing expiration cron job
    initCronJobs();
    
    const httpServer = app.listen(port, () => {
      console.log(`Server started at http://localhost:${port}`);
    });
    connectSocket(httpServer);
  })
  .catch((err) => {
    console.error("MongoDB connection failed", err);
    process.exit(1);
  });
