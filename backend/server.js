// const WebSocket = require('ws');

// const wss = new WebSocket.Server({ port: 8080 });

// let counter = 0;

// wss.on('connection', (ws) => {
//   console.log('Client connected');

//   const interval = setInterval(() => {
//     counter++;
//     ws.send(JSON.stringify({ count: counter }));
//   }, 1000);

//   ws.on('close', () => {
//     clearInterval(interval);
//     console.log('Client disconnected');
//   });
// });

// console.log('WS running on ws://localhost:8080');
// WebSocket Server with Express
// Install: npm install express ws

const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Notification types aur sample messages
const notificationTypes = [
  {
    type: 'success',
    messages: [
      'Order #12345 placed successfully!',
      'Payment of ₹999 received',
      'Profile updated successfully',
      'File uploaded successfully',
      'Email sent to customer'
    ]
  },
  {
    type: 'error',
    messages: [
      'Connection to database failed',
      'Invalid authentication credentials',
      'Server error occurred',
      'Payment processing failed',
      'File upload error'
    ]
  },
  {
    type: 'info',
    messages: [
      'New message from customer',
      'System update available',
      '5 new followers',
      'Reminder: Meeting at 3 PM',
      'New comment on your post'
    ]
  }
];

// Connected clients ko track karna
let clients = new Set();

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('✅ New client connected');
  clients.add(ws);
  
  // Welcome message bhejana
  ws.send(JSON.stringify({
    type: 'info',
    message: 'Connected to notification server',
    timestamp: new Date().toISOString()
  }));

  // Client disconnect hone par
  ws.on('close', () => {
    console.log('❌ Client disconnected');
    clients.delete(ws);
  });

  // Error handling
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

// Random notification generate karna
function generateRandomNotification() {
  const randomTypeIndex = Math.floor(Math.random() * notificationTypes.length);
  const typeData = notificationTypes[randomTypeIndex];
  const randomMessage = typeData.messages[Math.floor(Math.random() * typeData.messages.length)];
  
  return {
    type: typeData.type,
    message: randomMessage,
    timestamp: new Date().toISOString(),
    id: Date.now()
  };
}

// Har 3 seconds mein notification broadcast karna
setInterval(() => {
  if (clients.size > 0) {
    const notification = generateRandomNotification();
    
    // Sabhi connected clients ko notification bhejana
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(notification));
      }
    });
    
    console.log(`📢 Broadcast: [${notification.type}] ${notification.message}`);
  }
}, 3000);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'running',
    connectedClients: clients.size,
    uptime: process.uptime()
  });
});

// Server start karna
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`
🚀 WebSocket Server is running!
📡 WebSocket: ws://localhost:${PORT}
🌐 Health Check: http://localhost:${PORT}/health
👥 Connected clients: 0
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Shutting down server...');
  
  clients.forEach((client) => {
    client.close();
  });
  
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});