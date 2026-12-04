import { useEffect, useState } from "react";
import { dashboardSocket } from "../socket/socket";

function useSocket(socketInstance = dashboardSocket) {
  const [isConnected, setIsConnected] = useState(
    socketInstance.connected
  );

  useEffect(() => {
    const handleConnect = () => {
      console.log("Socket connected:", socketInstance.id);
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleConnectError = (error) => {
      console.error("Socket connection error:", error.message);
      setIsConnected(false);
    };

    socketInstance.on("connect", handleConnect);
    socketInstance.on("disconnect", handleDisconnect);
    socketInstance.on("connect_error", handleConnectError);

    setIsConnected(socketInstance.connected);

    return () => {
      socketInstance.off("connect", handleConnect);
      socketInstance.off("disconnect", handleDisconnect);
      socketInstance.off("connect_error", handleConnectError);
    };
  }, [socketInstance]);

  return {
    socket: socketInstance,
    isConnected
  };
}

export default useSocket;
