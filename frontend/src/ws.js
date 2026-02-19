import { io } from "socket.io-client";

export function connectionWS(accessToken) {
  return io("http://localhost:3000", {
    auth: {
      token: accessToken,
    },
    transports: ["websocket"],
  });
}
