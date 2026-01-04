const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

let counter = 0;

wss.on('connection', (ws) => {
  console.log('Client connected');

  const interval = setInterval(() => {
    counter++;
    ws.send(JSON.stringify({ count: counter }));
  }, 1000);

  ws.on('close', () => {
    clearInterval(interval);
    console.log('Client disconnected');
  });
});

console.log('WS running on ws://localhost:8080');


