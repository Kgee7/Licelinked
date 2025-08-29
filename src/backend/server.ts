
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
const WA_API_URL = "https://your-onprem-server:9090";
const USERNAME = process.env.WA_USERNAME;
const PASSWORD = process.env.WA_PASSWORD;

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
  const response = await axios.post(
    `${WA_API_URL}/v1/users/login`,
    { username: USERNAME, password: PASSWORD },
    { headers: { "Content-Type": "application/json" } }
  );
  return response.data.token;
}

app.get("/qr", async (req, res) => {
  try {
    const token = await getOnPremToken();
    const response = await axios.get(`${WA_API_URL}/v1/settings/qr_code`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    res.json(response.data); // contains base64 QR code
  } catch (err) {
    res.status(500).json({ error: (err as any).response?.data || (err as any).message });
  }
});

// ✅ Check On-Premise Connection Status
app.get("/qr-status", async (req, res) => {
  try {
    const token = await getOnPremToken();
    const response = await axios.get(`${WA_API_URL}/v1/settings`, {
        headers: { Authorization: `Bearer ${token}` },
    });

    // Response contains "account_status": e.g., "connected", "disconnected"
    res.json({ status: response.data.account_status });

  } catch (err) {
    res.status(500).json({ error: (err as any).response?.data || (err as any).message });
  }
});

app.listen(3001, () => console.log("Backend running on 3001"));
