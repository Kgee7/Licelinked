
"use client";
import { useState, useEffect } from "react";
import axios from "axios";

export default function WhatsAppQR() {
  const [qr, setQr] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("pending");

  useEffect(() => {
    // Fetch QR on mount
    const fetchQR = async () => {
      try {
        const res = await axios.get("/qr");
        setQr(`data:image/png;base64,${res.data.qr_code}`);
      } catch (err) {
        console.error("Failed to fetch QR:", err);
      }
    };
    fetchQR();
  }, []);

  useEffect(() => {
    // Poll connection status every 5s
    const interval = setInterval(async () => {
      try {
        const res = await axios.get("/qr-status");
        setStatus(res.data.status);
      } catch (err) {
        console.error("Status check failed:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">WhatsApp QR Login</h1>

      {qr && status !== "connected" && (
        <div>
          <p className="mt-2 text-gray-600">Scan this QR in WhatsApp:</p>
          <img src={qr} alt="WhatsApp QR" className="mt-4 border rounded-xl" />
        </div>
      )}

      {status === "connected" ? (
        <p className="mt-4 text-green-600 font-semibold">
          ✅ WhatsApp Connected!
        </p>
      ) : (
        <p className="mt-4 text-yellow-600">Waiting for scan...</p>
      )}
    </div>
  );
}
