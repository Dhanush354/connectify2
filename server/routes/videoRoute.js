// import express from "express";
// import { getStreamToken } from "../controllers/videoController.js";
// import { protect } from "../middleware/auth.js";

// const router = express.Router();

// // GET or POST both work, but POST is slightly better for sending auth data
// router.post("/token", protect, getStreamToken);

// export default router;







// // backend/routes/videoRoute.js
// import express from "express";
// import Stream from "stream-video"; // or @stream-io/video-server
// import dotenv from "dotenv";
// dotenv.config();

// const router = express.Router();

// // GET /video/token
// router.get("/token", async (req, res) => {
//   try {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) return res.status(401).json({ message: "No token provided" });

//     const userToken = authHeader.split(" ")[1];

//     // Optional: Verify the Clerk token here if needed
//     // const decoded = await verifyClerkToken(userToken);

//     const userId = "user_" + Math.floor(Math.random() * 100000); // replace with actual user ID from auth

//     const serverClient = new Stream.ServerClient(
//       process.env.STREAM_API_KEY,
//       process.env.STREAM_API_SECRET
//     );

//     const token = serverClient.createToken(userId);

//     res.json({ token });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Failed to generate token" });
//   }
// });

// export default router;





import express from "express";
import { requireAuth } from "@clerk/express";
import { getStreamToken } from "../controllers/videoController.js";

const router = express.Router();

// Authenticated route to get Stream token
router.get("/token", requireAuth(), getStreamToken);

export default router;
