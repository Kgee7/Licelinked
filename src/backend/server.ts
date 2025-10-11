
import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

/* ============================== CLOUD API CONFIG ============================== */
const CLOUD_PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const CLOUD_TOKEN = process.env.WHATSAPP_TOKEN;

/* ============================== ON-PREMISE (QR) CONFIG ============================== */
// Using a mock server for demonstration purposes
const WA_API_URL = "https://mock.matzav.com"; 
const USERNAME = process.env.WA_USERNAME || "mock-user";
const PASSWORD = process.env.WA_PASSWORD || "mock-pass";

/* ============================== CLOUD API: Send Message ============================== */
app.post("/cloud/send", async (req, res) => {
  const { to, message } = req.body;
  try {
    const response = await axios.post(
      `https://graph.facebook.com/v17.0/${CLOUD_PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to,
        text: { body: message },
      },
      {
        headers: { Authorization: `Bearer ${CLOUD_TOKEN}` },
      }
    );
    res.json({ status: "sent", data: response.data });
  } catch (err) {
    res.status(500).json({ error: (err as any).response?.data || (err as any).message });
  }
});

/* ============================== ON-PREMISE API: Auth + QR ============================== */
async function getOnPremToken() {
  // Mock token generation, as the mock server doesn't require real auth
  return "mock-auth-token";
}

app.get("/qr", async (req, res) => {
  try {
    // The mock server provides the QR code directly at this endpoint
    const response = await axios.get(`${WA_API_URL}/qr`, {
      responseType: 'json'
    });
    // The mock API returns data in a 'qrcode' field.
    res.json({ qrCode: response.data.qrcode });
  } catch (err) {
    console.error("Error fetching QR from mock server:", err);
    res.status(500).json({ error: (err as any).response?.data || (err as any).message });
  }
});

// ✅ Check On-Premise Connection Status
app.get("/qr-status", async (req, res) => {
  try {
    // The mock server provides the status directly at this endpoint
    const response = await axios.get(`${WA_API_URL}/qr-status`);
    res.json({ status: response.data.status });
  } catch (err) {
    console.error("Error fetching QR status from mock server:", err);
    res.status(500).json({ error: (err as any).response?.data || (err as any).message });
  }
});

app.listen(3001, () => console.log("Backend running on 3001"));
