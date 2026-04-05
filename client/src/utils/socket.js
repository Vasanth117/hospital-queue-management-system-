// Using window.io from CDN in index.html to ensure reliability
const SOCKET_URL = 'http://localhost:5011';

const getSocket = () => {
    if (typeof window !== 'undefined' && window.io) {
        return window.io(SOCKET_URL, { autoConnect: false });
    }
    // Fallback or Mock if not ready (Vite build time or very early load)
    return {
        connected: false,
        on: () => {},
        off: () => {},
        emit: () => {},
        connect: () => {},
        disconnect: () => {}
    };
};

export const socket = getSocket();

export const connectSocket = (department) => {
  if (!socket.connected) {
    socket.connect();
  }
  if (department) {
    socket.emit('joinQueue', department);
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};
