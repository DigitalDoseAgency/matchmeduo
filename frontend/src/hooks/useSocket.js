import { useEffect, useRef } from "react";
import { connectionWS } from "../ws";
import useUserStore from "@stores/user-store";

let socketInstance = null;
let currentToken = null;

function getOrCreateSocket(accessToken) {
  if (!accessToken) return null;
  if (socketInstance && currentToken === accessToken && socketInstance.connected) {
    return socketInstance;
  }
  if (socketInstance) {
    socketInstance.disconnect();
  }
  socketInstance = connectionWS(accessToken);
  currentToken = accessToken;
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
    currentToken = null;
  }
}

export function useSocket() {
  const { accessToken } = useUserStore();
  const initialized = useRef(false);

  useEffect(() => {
    if (!accessToken) return;
    getOrCreateSocket(accessToken);
    initialized.current = true;
    // Singleton stays alive — only cleaned up via disconnectSocket() on logout
  }, [accessToken]);

  return getOrCreateSocket(accessToken);
}
