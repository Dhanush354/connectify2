// src/pages/VideoCallPage.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import api from "../api/axios";
import toast from "react-hot-toast";
import { socket } from "../socket";

import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallControls,
  SpeakerLayout,
  StreamTheme,
  CallingState,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";

import "@stream-io/video-react-sdk/dist/css/styles.css";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const VideoCallPage = () => {
  const { id: callId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const { getToken, userId } = useAuth();
  const navigate = useNavigate();

  // -------------------------
  // 1️⃣  Setup Stream Call
  // -------------------------
  useEffect(() => {
    const setupCall = async () => {
      try {
        const token = await getToken();
        const { data } = await api.get("/api/video/token", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const user = { id: userId, name: "User", image: "" };
        const videoClient = new StreamVideoClient({
          apiKey: STREAM_API_KEY,
          user,
          token: data.token,
        });

        const callInstance = videoClient.call("default", callId);
        await callInstance.join({ create: true });

        setClient(videoClient);
        setCall(callInstance);
      } catch (err) {
        console.error("❌ Video call error:", err);
        toast.error("Failed to start video call");
        navigate("/messages");
      } finally {
        setIsConnecting(false);
      }
    };

    setupCall();

    return () => {
      socket.emit("leave-call", { callId });
    };
  }, [getToken, userId, callId, navigate]);

  // -------------------------
  // 2️⃣  Listen for socket events
  // -------------------------
  useEffect(() => {
    socket.on("call-ended", () => {
      toast("📞 Call ended");
      navigate("/messages");
    });

    socket.on("call-rejected", () => {
      toast.error("❌ The user rejected your call");
      navigate("/messages");
    });

    return () => {
      socket.off("call-ended");
      socket.off("call-rejected");
    };
  }, [navigate]);

  if (isConnecting)
    return <p className="text-center mt-10 text-gray-300">Connecting to call...</p>;

  if (!client || !call)
    return <p className="text-center mt-10 text-red-400">Could not initialize video call</p>;

  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <CallContent />
      </StreamCall>
    </StreamVideo>
  );
};

// -------------------------
// 3️⃣  UI: Stream Call Layout + Controls
// -------------------------
const CallContent = () => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const navigate = useNavigate();

  useEffect(() => {
    if (callingState === CallingState.LEFT) {
      navigate("/messages");
    }
  }, [callingState, navigate]);

  return (
    <StreamTheme className="h-screen w-full flex flex-col bg-gray-900 text-white">
      <div className="flex-1">
        <SpeakerLayout />
      </div>
      <div className="p-4 border-t border-gray-700 bg-gray-800">
        <CallControls />
      </div>
    </StreamTheme>
  );
};

export default VideoCallPage;
