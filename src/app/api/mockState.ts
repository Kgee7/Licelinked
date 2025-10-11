export const state = {
  connectionStatus: 'disconnected' as 'disconnected' | 'connected',
};

// Simulate the connection happening in the background 20 seconds after the server starts.
setTimeout(() => {
  console.log('Mock API: Simulating successful QR scan. Status will be connected.');
  state.connectionStatus = 'connected';
}, 20000);
