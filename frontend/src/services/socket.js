import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const socket = io(SOCKET_URL, {
  autoConnect: !import.meta.env.PROD || Boolean(import.meta.env.VITE_SOCKET_URL),
  reconnectionAttempts: 2
});

export default socket;
