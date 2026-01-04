// import { useEffect, useState } from 'react';
// function App() {
//   const [count, setCount] = useState(0);
//   const [status, setStatus] = useState('Connecting...');
//   useEffect(() => {
//     const ws = new WebSocket('ws://localhost:8080');
//     ws.onopen = () => {
//       setStatus('Connected');
//     };
//     ws.onmessage = (event) => {
//       const data = JSON.parse(event.data);
//       setCount(data.count);
//     };
//     ws.onclose = () => {
//       setStatus('Disconnected');
//     };
//     return () => {
//       ws.close();
//     };
//   }, []);

//   return (
//     <div style={{ padding: 40 }}>
//       <h1>React WebSocket Basic</h1>
//       <h2>Status: {status}</h2>
//       <h1>{count}</h1>
//     </div>
//   );
// }
// export default App;import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle, AlertCircle, Info, X, Wifi, WifiOff } from 'lucide-react';

export default function NotificationApp() {
  const [notifications, setNotifications] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const wsRef = useRef(null);

  useEffect(() => {
    // WebSocket connection setup
    const connectWebSocket = () => {
      try {
        // Change this URL to your server URL
        const ws = new WebSocket('ws://localhost:8080');
        
        ws.onopen = () => {
          console.log('✅ Connected to WebSocket server');
          setIsConnected(true);
          setConnectionError('');
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            
            const newNotification = {
              id: data.id || Date.now(),
              type: data.type,
              message: data.message,
              timestamp: new Date(data.timestamp).toLocaleTimeString(),
              color: getNotificationColor(data.type),
              Icon: getNotificationIcon(data.type)
            };

            setNotifications(prev => [newNotification, ...prev].slice(0, 15));
          } catch (error) {
            console.error('Error parsing message:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          setConnectionError('Connection error occurred');
        };

        ws.onclose = () => {
          console.log('🔌 Disconnected from server');
          setIsConnected(false);
          setConnectionError('Disconnected from server');
          
          // Reconnect after 5 seconds
          setTimeout(() => {
            console.log('🔄 Attempting to reconnect...');
            connectWebSocket();
          }, 5000);
        };

        wsRef.current = ws;
      } catch (error) {
        console.error('Connection failed:', error);
        setConnectionError('Failed to connect to server');
        setIsConnected(false);
      }
    };

    connectWebSocket();

    // Cleanup on unmount
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const getNotificationColor = (type) => {
    switch (type) {
      case 'success':
        return 'bg-green-100 border-green-500 text-green-800';
      case 'error':
        return 'bg-red-100 border-red-500 text-red-800';
      case 'info':
        return 'bg-blue-100 border-blue-500 text-blue-800';
      default:
        return 'bg-gray-100 border-gray-500 text-gray-800';
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return CheckCircle;
      case 'error':
        return AlertCircle;
      case 'info':
        return Info;
      default:
        return Bell;
    }
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-purple-500 p-3 rounded-full">
                <Bell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Live Notifications</h1>
                <p className="text-sm text-gray-500">Real-time updates via WebSocket</p>
              </div>
            </div>
            
            {/* Connection Status */}
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                {isConnected ? (
                  <Wifi className="w-5 h-5 text-green-500" />
                ) : (
                  <WifiOff className="w-5 h-5 text-red-500" />
                )}
                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
                <span className="text-sm font-medium text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              {connectionError && (
                <p className="text-xs text-red-500">{connectionError}</p>
              )}
            </div>
          </div>
        </div>

        {/* Connection Info */}
        {!isConnected && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Unable to connect to server</p>
                <p className="text-xs text-yellow-700 mt-1">
                  Make sure the WebSocket server is running on ws://localhost:8080
                </p>
                <p className="text-xs text-yellow-600 mt-2">
                  Retrying connection automatically...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Notification Stats */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Notifications</p>
              <p className="text-3xl font-bold text-purple-600">{notifications.length}</p>
            </div>
            {notifications.length > 0 && (
              <button
                onClick={clearAll}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="bg-white rounded-lg shadow-lg p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Waiting for notifications...</p>
              <p className="text-gray-400 text-sm mt-2">
                {isConnected 
                  ? 'New notifications will appear here' 
                  : 'Connect to server to receive notifications'}
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`${notif.color} border-l-4 rounded-lg p-4 shadow-md animate-slide-in flex items-start justify-between`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <notif.Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium">{notif.message}</p>
                    <p className="text-xs opacity-70 mt-1">{notif.timestamp}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeNotification(notif.id)}
                  className="ml-2 hover:bg-black hover:bg-opacity-10 rounded p-1 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Info Footer */}
        <div className="mt-6 bg-white rounded-lg shadow-lg p-4">
          <p className="text-sm text-gray-600 text-center">
            💡 <strong>Tip:</strong> Server sends notifications every 3 seconds when connected
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
