// import express from "express";
// import cors from "cors";
// import "dotenv/config";
// import connectDB from "./configs/db.js";
// import { functions, inngest } from "./inngest/index.js";
// import { serve } from "inngest/express";
// import { clerkMiddleware } from "@clerk/express";
// import userRouter from "./routes/userRoute.js";
// import postRouter from "./routes/postRoute.js";
// import storyRouter from "./routes/storyRoute.js";
// import messageRouter from "./routes/messageRoute.js";
// import videoRouter from "./routes/videoRoute.js";
// import { createServer } from "http";
// import { Server } from "socket.io";

// // ------------------------------------
// // ✅ Express + HTTP + MongoDB setup
// // ------------------------------------
// const app = express();
// const httpServer = createServer(app);
// await connectDB();

// app.use(express.json());
// app.use(cors());
// app.use(clerkMiddleware());

// // ------------------------------------
// // ✅ Basic routes
// // ------------------------------------
// app.get("/", (req, res) => res.send("✅ Server is running"));

// // Inngest functions
// app.use("/api/inngest", serve({ client: inngest, functions }));

// // API routes
// app.use("/api/user", userRouter);
// app.use("/api/post", postRouter);
// app.use("/api/story", storyRouter);
// app.use("/api/message", messageRouter);
// app.use("/api/video", videoRouter);

// // ------------------------------------
// // ⚡ SOCKET.IO — Chat + Video Calls
// // ------------------------------------
// const io = new Server(httpServer, {
//   cors: { origin: "*", methods: ["GET", "POST"] },
// });

// const connectedUsers = {}; // { userId: socketId }
// const activeCalls = {}; // { callId: { fromUserId, toUserId } }

// io.on("connection", (socket) => {
//   console.log("✅ Socket connected:", socket.id);

//   // ----------------------------
//   // User joins socket
//   // ----------------------------
//   socket.on("join", (userId) => {
//     connectedUsers[userId] = socket.id;
//     console.log("👤 User joined:", userId);
//   });

//   // ----------------------------
//   // Caller initiates a call
//   // ----------------------------
//   socket.on("call-user", ({ toUserId, callId, fromUserId, callerName }) => {
//     console.log(`📞 ${fromUserId} is calling ${toUserId} (callId: ${callId})`);

//     const receiverSocketId = connectedUsers[toUserId];

//     if (receiverSocketId) {
//       activeCalls[callId] = { fromUserId, toUserId };
//       io.to(receiverSocketId).emit("call-made", {
//         callId,
//         fromUserId,
//         callerName,
//       });
//       console.log(`➡️ Call delivered to ${toUserId}`);
//     } else {
//       const callerSocketId = connectedUsers[fromUserId];
//       if (callerSocketId) {
//         io.to(callerSocketId).emit("call-rejected", {
//           reason: "user-offline",
//         });
//       }
//       console.log(`⚠️ Receiver ${toUserId} is offline`);
//     }
//   });

//   // ----------------------------
//   // Receiver accepts the call
//   // ----------------------------
//   socket.on("accept-call", ({ callId }) => {
//     const callInfo = activeCalls[callId];
//     if (!callInfo) return;

//     const { fromUserId } = callInfo;
//     const callerSocketId = connectedUsers[fromUserId];

//     if (callerSocketId) {
//       io.to(callerSocketId).emit("call-accepted", { callId });
//       console.log(`✅ Call accepted: ${callId}`);
//     }
//   });

//   // ----------------------------
//   // Receiver rejects the call
//   // ----------------------------
//   socket.on("reject-call", ({ callId }) => {
//     const callInfo = activeCalls[callId];
//     if (!callInfo) return;

//     const { fromUserId } = callInfo;
//     const callerSocketId = connectedUsers[fromUserId];

//     if (callerSocketId) {
//       io.to(callerSocketId).emit("call-rejected");
//       console.log(`❌ Call rejected by receiver`);
//     }

//     delete activeCalls[callId];
//   });

//   // ----------------------------
//   // Either party ends the call
//   // ----------------------------
//   socket.on("end-call", ({ callId }) => {
//     const callInfo = activeCalls[callId];
//     if (!callInfo) return;

//     const { fromUserId, toUserId } = callInfo;
//     const fromSocket = connectedUsers[fromUserId];
//     const toSocket = connectedUsers[toUserId];

//     if (fromSocket) io.to(fromSocket).emit("call-ended");
//     if (toSocket) io.to(toSocket).emit("call-ended");

//     delete activeCalls[callId];
//     console.log(`📴 Call ended: ${callId}`);
//   });

//   // ----------------------------
//   // User leaves call screen
//   // ----------------------------
//   socket.on("leave-call", ({ callId }) => {
//     const callInfo = activeCalls[callId];
//     if (!callInfo) return;

//     const { fromUserId, toUserId } = callInfo;
//     const otherSocketId =
//       socket.id === connectedUsers[fromUserId]
//         ? connectedUsers[toUserId]
//         : connectedUsers[fromUserId];

//     if (otherSocketId) io.to(otherSocketId).emit("call-ended");
//     delete activeCalls[callId];

//     console.log(`🚪 User left call: ${callId}`);
//   });

//   // ----------------------------
//   // Real-time chat messages
//   // ----------------------------
//   socket.on("send-message", (message) => {
//     const receiverSocketId = connectedUsers[message.to_user_id];
//     if (receiverSocketId) {
//       io.to(receiverSocketId).emit("new-message", message);
//       console.log("💬 Message sent to:", message.to_user_id);
//     }
//   });

//   // ----------------------------
//   // Handle disconnection
//   // ----------------------------
//   socket.on("disconnect", () => {
//     for (const userId in connectedUsers) {
//       if (connectedUsers[userId] === socket.id) {
//         delete connectedUsers[userId];
//         console.log("❎ User disconnected:", userId);
//         break;
//       }
//     }
//   });
// });

// // ------------------------------------
// // 🚀 Start Server
// // ------------------------------------
// const PORT = process.env.PORT || 4000;
// httpServer.listen(PORT, () =>
//   console.log(`🚀 Server running on http://localhost:${PORT}`)
// );



import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./configs/db.js";
import { functions, inngest } from "./inngest/index.js";
import { serve } from "inngest/express";
import { clerkMiddleware } from "@clerk/express";
import userRouter from "./routes/userRoute.js";
import postRouter from "./routes/postRoute.js";
import storyRouter from "./routes/storyRoute.js";
import messageRouter from "./routes/messageRoute.js";
import videoRouter from "./routes/videoRoute.js";
import { createServer } from "http";
import { Server } from "socket.io";

// ------------------------------------
// ✅ Express + HTTP + MongoDB setup
// ------------------------------------
const app = express();
const httpServer = createServer(app);
await connectDB();

app.use(express.json());
app.use(cors());
app.use(clerkMiddleware());

// ------------------------------------
// ✅ Basic routes
// ------------------------------------
app.get("/", (req, res) => res.send("✅ Server is running"));

// Inngest functions
app.use("/api/inngest", serve({ client: inngest, functions }));

// API routes
app.use("/api/user", userRouter);
app.use("/api/post", postRouter);
app.use("/api/story", storyRouter);
app.use("/api/message", messageRouter);
app.use("/api/video", videoRouter);

// ------------------------------------
// ⚡ SOCKET.IO — Chat + Video Calls
// ------------------------------------
const io = new Server(httpServer, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

const connectedUsers = {}; // { userId: socketId }
const activeCalls = {}; // { callId: { fromUserId, toUserId } }

io.on("connection", (socket) => {
  console.log("✅ Socket connected:", socket.id);

  // ----------------------------
  // User joins socket
  // ----------------------------
  socket.on("join", (userId) => {
    connectedUsers[userId] = socket.id;
    console.log("👤 User joined:", userId);
  });

  // ----------------------------
  // Caller initiates a call
  // ----------------------------
  socket.on("call-user", ({ toUserId, callId, fromUserId, callerName }) => {
    console.log(`📞 ${fromUserId} is calling ${toUserId} (callId: ${callId})`);

    const receiverSocketId = connectedUsers[toUserId];

    if (receiverSocketId) {
      activeCalls[callId] = { fromUserId, toUserId };
      io.to(receiverSocketId).emit("call-made", {
        callId,
        fromUserId,
        callerName,
      });
      console.log(`➡️ Call delivered to ${toUserId}`);
    } else {
      const callerSocketId = connectedUsers[fromUserId];
      if (callerSocketId) {
        io.to(callerSocketId).emit("call-rejected", {
          callId,
          reason: "user-offline",
        });
      }
      console.log(`⚠️ Receiver ${toUserId} is offline`);
    }
  });

  // ----------------------------
  // Receiver accepts the call
  // ----------------------------
  socket.on("accept-call", ({ callId }) => {
    const callInfo = activeCalls[callId];
    if (!callInfo) return;

    const { fromUserId } = callInfo;
    const callerSocketId = connectedUsers[fromUserId];

    if (callerSocketId) {
      io.to(callerSocketId).emit("call-accepted", { callId });
      console.log(`✅ Call accepted: ${callId}`);
    }
  });

  // ----------------------------
  // Receiver rejects the call (instant reject)
  // ----------------------------
  socket.on("reject-call", ({ callId }) => {
    const callInfo = activeCalls[callId];
    if (!callInfo) return;

    const { fromUserId, toUserId } = callInfo;
    const callerSocketId = connectedUsers[fromUserId];
    const receiverSocketId = connectedUsers[toUserId];
    console.log("🚫 reject-call triggered:", { callId, fromUserId, callerSocketId });
    // Notify the caller that call is rejected
    if (callerSocketId) {
      io.to(callerSocketId).emit("call-rejected", {
        callId,
        reason: "rejected",
      });
      io.to(callerSocketId).emit("call-ended", { callId });
    }

    // Also update receiver to reset UI immediately
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("call-ended", { callId });
    }

    delete activeCalls[callId];
    console.log(`❌ Call rejected by receiver (callId: ${callId})`);
  });

  // ----------------------------
  // Either party ends the call (after accept)
  // ----------------------------
  socket.on("end-call", ({ callId }) => {
    const callInfo = activeCalls[callId];
    if (!callInfo) return;

    const { fromUserId, toUserId } = callInfo;
    const fromSocket = connectedUsers[fromUserId];
    const toSocket = connectedUsers[toUserId];

    if (fromSocket) io.to(fromSocket).emit("call-ended", { callId });
    if (toSocket) io.to(toSocket).emit("call-ended", { callId });

    delete activeCalls[callId];
    console.log(`📴 Call ended: ${callId}`);
  });

  // ----------------------------
  // User leaves call screen
  // ----------------------------
  socket.on("leave-call", ({ callId }) => {
    const callInfo = activeCalls[callId];
    if (!callInfo) return;

    const { fromUserId, toUserId } = callInfo;
    const otherSocketId =
      socket.id === connectedUsers[fromUserId]
        ? connectedUsers[toUserId]
        : connectedUsers[fromUserId];

    if (otherSocketId) io.to(otherSocketId).emit("call-ended", { callId });
    delete activeCalls[callId];

    console.log(`🚪 User left call: ${callId}`);
  });

  // ----------------------------
  // Real-time chat messages
  // ----------------------------
  socket.on("send-message", (message) => {
    const receiverSocketId = connectedUsers[message.to_user_id];
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("new-message", message);
      console.log("💬 Message sent to:", message.to_user_id);
    }
  });

  // ----------------------------
  // Handle disconnection
  // ----------------------------
  socket.on("disconnect", () => {
    for (const userId in connectedUsers) {
      if (connectedUsers[userId] === socket.id) {
        delete connectedUsers[userId];
        console.log("❎ User disconnected:", userId);
        break;
      }
    }
  });
});

// ------------------------------------
// 🚀 Start Server
// ------------------------------------
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
