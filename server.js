// packages import
const express = require("express");
const app = express();
const cors = require("cors");
const axios = require("axios");

// enable CORS so frontend can talk to this proxy
app.use(cors());
app.use(express.json());

// port set
const port = process.env.PORT || 8080;

// your actual backend base URL
const BACKEND_URL = "https://bkd.zubipos.com/backoffice"; // <-- change this to your backend domain

// basic test route
app.get("/", (req, res) => {
  res.send("Proxy server is running!");
});

// proxy route - forwards all requests to backend
app.use("/", async (req, res) => {
  try {
    const url = `${BACKEND_URL}${req.originalUrl}`;

    const response = await axios({
      method: req.method,
      url,
      data: req.body,
      headers: {
    ...req.headers,
    origin: undefined, // remove origin to bypass backend CORS check
    referer: undefined,
    host: undefined,
  },
    });

    res.status(response.status).json(response.data);
  } catch (error) {
    console.error("Proxy Error:", error.message);
    res
      .status(error.response?.status || 500)
      .json(error.response?.data || { message: "Proxy request failed" });
  }
});

// start server
app.listen(port, () => {
  console.log(`Proxy running on http://localhost:${port}`);
});
