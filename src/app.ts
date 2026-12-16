//application configuration
//define middleware, endpoints, and export app to use in other files

import express from "express";

const app = express();

app.use(express.json()); //middleware


//first endpoint
app.get("/", (_req, res) => { //get req to root /
  res.status(200).json({
    message: "Listing Price API is running"//send json to client
  });
});


//health check endpoint
//verify server is responding
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok"
  });
});


//export app to use in other files
export default app;
