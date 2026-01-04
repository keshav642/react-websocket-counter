import { useEffect, useState } from 'react';
function App() {
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState('Connecting...');
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080');
    ws.onopen = () => {
      setStatus('Connected');
    };
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setCount(data.count);
    };
    ws.onclose = () => {
      setStatus('Disconnected');
    };
    return () => {
      ws.close();
    };
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>React WebSocket Basic</h1>
      <h2>Status: {status}</h2>
      <h1>{count}</h1>
    </div>
  );
}
export default App;import React, { useState, useEffect, useRef } from 'react';
