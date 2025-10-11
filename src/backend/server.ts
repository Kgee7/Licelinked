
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

let connectionStatus = 'disconnected';
let qrCodeCache = '';

// This endpoint simulates fetching the QR code from the mock server and caches it.
const refreshQrCode = async () => {
    try {
        const response = await axios.get(`${WA_API_URL}/qr`);
        qrCodeCache = response.data.qrcode;
        connectionStatus = 'disconnected'; // When a new QR is fetched, status resets
        console.log("Fetched new QR code.");
    } catch (err) {
        console.error("Error fetching QR from mock server:", err);
        qrCodeCache = ''; // Clear cache on error
    }
};

// This simulates the user scanning the QR code and the connection status changing.
const simulateConnection = async () => {
    try {
        const response = await axios.get(`${WA_API_URL}/qr-status`);
        if (response.data.status === 'connected') {
            connectionStatus = 'connected';
            console.log("Simulated connection successful.");
        }
    } catch(err) {
        console.error("Error fetching QR status from mock server:", err);
    }
}


app.get("/qr", async (req, res) => {
    // If status is connected, don't return a QR code
    if (connectionStatus === 'connected') {
        return res.json({ qrCode: '' });
    }
    // If cache is empty, try to fetch a new one
    if (!qrCodeCache) {
        await refreshQrCode();
    }
    // Return what's in the cache (it might be empty if the fetch failed)
    return res.json({ qrCode: qrCodeCache });
});

// ✅ Check On-Premise Connection Status
app.get("/qr-status", async (req, res) => {
    // This logic simulates the user "scanning" the QR and the backend confirming.
    // In a real scenario, this endpoint would genuinely check with the WhatsApp service.
    if (connectionStatus !== 'connected') {
        await simulateConnection();
    }
    return res.json({ status: connectionStatus });
});

// Periodically try to get a new QR code in the background if one isn't available
// This helps recover if the mock service was temporarily down.
setInterval(() => {
    if (!qrCodeCache && connectionStatus !== 'connected') {
        refreshQrCode();
    }
}, 10000); // every 10 seconds


app.listen(3001, () => {
    console.log("Backend running on 3001");
    // Fetch the initial QR code when the server starts.
    refreshQrCode();
});
