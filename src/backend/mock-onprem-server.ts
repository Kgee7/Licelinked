import express from 'express';

const app = express();
const port = 9090;

// Simulate connection status
let connectionStatus = 'disconnected';

// A real base64-encoded QR code image (a simple 1x1 pixel PNG)
const qrCode = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

app.use(express.json());

// Endpoint to get the QR code
app.get('/qr', (req, res) => {
  console.log('Mock Server: QR code requested');
  // After QR is requested, simulate that it's waiting to be scanned
  connectionStatus = 'disconnected'; 
  // Corrected the key from 'qrcode' to 'qrCode' to match frontend expectation
  res.json({ qrCode: qrCode });
});

// Endpoint to check the connection status
app.get('/qr-status', (req, res) => {
  console.log(`Mock Server: Status check, currently: ${connectionStatus}`);
  res.json({ status: connectionStatus });
});

// Simulate a user "scanning" the QR code after a delay
setTimeout(() => {
    connectionStatus = 'connected';
    console.log('Mock Server: Simulating successful QR scan. Status is now connected.');
}, 20000); // 20 seconds after server start


app.listen(port, () => {
  console.log(`Mock On-Premise Server running at http://localhost:${port}`);
});
