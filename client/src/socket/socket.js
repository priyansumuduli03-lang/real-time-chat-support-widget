import { io } from "socket.io-client";

const SOCKET_URL = (
  import.meta.env.VITE_SOCKET_URL || "http://localhost:5000"
).replace(/\/$/, "");

// Customer connection
export const customerSocket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: true,
  auth: {
    connectionType: "customer"
  }
});

// Dashboard connection
export const dashboardSocket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
  auth: {
    connectionType: "dashboard"
  }
});

export default customerSocket;
