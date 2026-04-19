import { io } from "socket.io-client";

let socket = null;

const baseUrl = "http://10.93.220.66:3000";

export const connectSocket = (userid) => {
   if (socket?.connected) return socket;
 socket = io(baseUrl, {
  transports: ["websocket"],
  query: { userid },
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 2000,
});

socket.on("connect", () => {
  console.log("🟢 Connected:", socket.id);

  // 🔥 IMPORTANT: ask server again
  socket.emit("getMyOnlineMatches");
});


  socket.on("disconnect", () => {
    console.log("🔴 Disconnected");
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};