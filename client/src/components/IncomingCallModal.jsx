import { useEffect, useState } from "react";
import { socket } from "../socket";
import { useNavigate } from "react-router-dom";

export default function IncomingCallModal() {
  const [incomingCall, setIncomingCall] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Listen for incoming calls from the server
    socket.on("call-made", ({ callId, fromUserId, callerName }) => {
      setIncomingCall({ callId, fromUserId, callerName });
    });

    // Cleanup
    return () => {
      socket.off("call-made");
    };
  }, []);

  const handleAccept = () => {
    if (!incomingCall) return;
    socket.emit("accept-call", {
      callId: incomingCall.callId,
      toUserId: incomingCall.fromUserId,
    });
    navigate(`/call/${incomingCall.callId}`);
    setIncomingCall(null);
  };

  const handleReject = () => {
    if (!incomingCall) return;
    socket.emit("reject-call", {
      toUserId: incomingCall.fromUserId,
    });
    setIncomingCall(null);
  };

  if (!incomingCall) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center w-80">
        <h2 className="text-lg font-semibold mb-4">
          📞 {incomingCall.callerName || "Someone"} is calling...
        </h2>
        <div className="flex justify-center gap-4">
          <button
            onClick={handleAccept}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
          >
            Accept
          </button>
          <button
            onClick={handleReject}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
