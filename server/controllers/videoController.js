// import pkg from "getstream";
// const { StreamChat } = pkg;
// import 'dotenv/config';

// export const getStreamToken = async (req, res) => {
//   try {
//     const { userId } = req.auth(); // Clerk authentication middleware

//     if (!userId) {
//       return res.status(401).json({ success: false, message: "Not authenticated" });
//     }

//     // Initialize Stream server-side client
//     const serverClient = StreamChat.getInstance(
//       process.env.STREAM_API_KEY,
//       process.env.STREAM_API_SECRET
//     );

//     // Generate a token for the user
//     const token = serverClient.createToken(userId);

//     res.json({ success: true, token });
//   } catch (error) {
//     console.error("Error generating Stream token:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };



// // ✅ videoController.js
// import { StreamVideoServerClient } from "@stream-io/video-node";
// import "dotenv/config";

// export const getStreamToken = async (req, res) => {
//   try {
//     const { userId } = req.auth(); // Clerk middleware gives you Clerk user ID

//     if (!userId) {
//       return res.status(401).json({ success: false, message: "Not authenticated" });
//     }

//     // ✅ Initialize Stream Video Server client
//     const serverClient = new StreamVideoServerClient({
//       apiKey: process.env.STREAM_API_KEY,
//       apiSecret: process.env.STREAM_API_SECRET,
//     });

//     // ✅ Create a user token for video
//     const token = serverClient.createToken(userId);

//     res.json({ success: true, token });
//   } catch (error) {
//     console.error("Error generating Stream token:", error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// };








import { StreamClient } from "@stream-io/node-sdk";

export const getStreamToken = async (req, res) => {
  try {
    // Clerk provides userId after requireAuth()
    const clerkUserId = req.auth.userId;
    if (!clerkUserId) return res.status(401).json({ message: "Authentication required." });

    const apiKey = process.env.STREAM_API_KEY.trim();
    const apiSecret = process.env.STREAM_API_SECRET.trim();

    const serverClient = new StreamClient(apiKey, apiSecret);
    const token = serverClient.createToken(clerkUserId);

    res.json({ token });
  } catch (err) {
    console.error("Stream Token Generation Failed:", err);
    res.status(500).json({ message: "Failed to generate token" });
  }
};
