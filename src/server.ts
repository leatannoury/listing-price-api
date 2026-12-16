//application startup
//import app , define port, start listening, log to console when server is running

import app from "./app";

const PORT = 3000;//define port


//start the server and listen to port 3000
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
