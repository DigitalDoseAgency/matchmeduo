import { BASE_URL } from "@utils/config";
import { io } from "socket.io-client";

export function connectionWS(accessToken) {
  return io(BASE_URL, {
    auth: {
      token: accessToken,
    },
    transports: ["websocket"],
  });
}
