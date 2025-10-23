// src/socket.js
import { io } from "socket.io-client";
import { useEffect, useRef } from "react";
import { useUser } from "@clerk/clerk-react";

export const socket = io(import.meta.env.VITE_BASEURL, {
  transports: ["websocket"],
  autoConnect: true,
});

// --- Debug log every socket event (temporary)
socket.on("connect", () => {
  console.log("🟢 Socket connected (client):", socket.id);
});
socket.onAny((event, ...args) => {
  console.log("📡 socket.onAny ->", event, ...args);
});

// --- Hook to join once per user
export function useSocketJoin() {
  const { user } = useUser();
  const joinedRef = useRef(false);

  useEffect(() => {
    if (user?.id && !joinedRef.current) {
      socket.emit("join", user.id);
      console.log("🟢 Joined socket once as:", user.id);
      joinedRef.current = true;
    }
  }, [user]);
}
