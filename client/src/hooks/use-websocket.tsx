import { useState, useEffect, useRef, useCallback } from "react";

export interface WebSocketMessage {
  type: string;
  command?: string;
  timestamp?: string;
  [key: string]: any;
}

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const [recentCommands, setRecentCommands] = useState<Array<{ command: string; timestamp: string }>>([]);
  const [connectionStatus, setConnectionStatus] = useState<string>("Disconnected");
  
  const wsRef = useRef<WebSocket | null>(null);
  const sessionToken = useRef<string | null>(null);

  const connect = useCallback((url?: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = url || `${protocol}//${window.location.host}/ws`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      
      ws.onopen = () => {
        setIsConnected(true);
        setConnectionStatus("Connected");
        
        // Get session token from cookie and authenticate
        const cookies = document.cookie.split(';');
        const sessionCookie = cookies.find(cookie => cookie.trim().startsWith('session_token='));
        if (sessionCookie) {
          const token = sessionCookie.split('=')[1];
          sessionToken.current = token;
          ws.send(JSON.stringify({ type: 'auth', token }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          setLastMessage(message);
          
          if (message.type === 'remote_command' && message.command) {
            setRecentCommands(prev => [
              { command: message.command!, timestamp: message.timestamp || new Date().toISOString() },
              ...prev.slice(0, 9) // Keep last 10 commands
            ]);
          }
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        setConnectionStatus("Disconnected");
      };

      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setConnectionStatus("Connection Error");
      };
    } catch (error) {
      console.error("Failed to connect to WebSocket:", error);
      setConnectionStatus("Connection Failed");
    }
  }, []);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setConnectionStatus("Disconnected");
  }, []);

  const sendCommand = useCallback((command: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ 
        type: 'remote_command', 
        command 
      }));
    }
  }, []);

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return {
    isConnected,
    lastMessage,
    recentCommands,
    connectionStatus,
    connect,
    disconnect,
    sendCommand
  };
}
