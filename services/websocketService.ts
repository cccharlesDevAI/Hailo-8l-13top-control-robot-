
export type SocketCallback = (data: any) => void;

class WebSocketService {
  private socket: WebSocket | null = null;
  private callbacks: Set<SocketCallback> = new Set();
  private statusCallbacks: Set<(status: 'connected' | 'disconnected' | 'connecting') => void> = new Set();

  connect(url: string) {
    if (this.socket) this.socket.close();

    // Gestion propre du protocole ws:// ou wss://
    const wsUrl = url.includes('://') ? url.replace('http', 'ws') : `ws://${url}`;

    this.notifyStatus('connecting');
    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        this.notifyStatus('connected');
        console.log('Robot WebSocket Connected');
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.callbacks.forEach(cb => cb(data));
        } catch (e) {
          console.error('Socket Parse Error', e);
        }
      };

      this.socket.onclose = () => {
        this.notifyStatus('disconnected');
        // Tentative de reconnexion automatique après 3 secondes
        setTimeout(() => this.connect(url), 3000);
      };

      this.socket.onerror = () => {
        this.notifyStatus('disconnected');
      };
    } catch (e) {
      console.error('WebSocket connection failed', e);
      this.notifyStatus('disconnected');
    }
  }

  onMessage(cb: SocketCallback) {
    this.callbacks.add(cb);
    return () => this.callbacks.delete(cb);
  }

  onStatusChange(cb: (status: 'connected' | 'disconnected' | 'connecting') => void) {
    this.statusCallbacks.add(cb);
    return () => this.statusCallbacks.delete(cb);
  }

  private notifyStatus(status: 'connected' | 'disconnected' | 'connecting') {
    this.statusCallbacks.forEach(cb => cb(status));
  }

  send(command: string, payload: any) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ command, payload }));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export const robotSocket = new WebSocketService();
