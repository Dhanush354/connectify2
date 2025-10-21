import { useEffect, useState } from "react";
import { socket } from "../socket";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { PhoneIncoming, PhoneOff } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";

const CallHandler = () => {
  const [incomingCall, setIncomingCall] = useState(null);
  const navigate = useNavigate();
  const { userId } = useAuth();

  useEffect(() => {
    if (!userId) return;

    // 🔔 When someone calls you
    socket.on("call-made", ({ callId, fromUserId, callerName }) => {
      setIncomingCall({ callId, fromUserId, callerName });
    });

    // 🚫 When caller cancels or call rejected
    socket.on("call-rejected", () => {
      setIncomingCall(null);
    });

    // ✅ When your call is accepted (you are the caller)
    socket.on("call-accepted", ({ callId }) => {
      navigate(`/call/${callId}`);
    });

    return () => {
      socket.off("call-made");
      socket.off("call-rejected");
      socket.off("call-accepted");
    };
  }, [userId, navigate]);

  const handleAccept = () => {
    if (!incomingCall) return;
    socket.emit("accept-call", {
      callId: incomingCall.callId,
      toUserId: incomingCall.fromUserId,
    });
    setIncomingCall(null);
    navigate(`/call/${incomingCall.callId}`);
  };

  const handleReject = () => {
    if (!incomingCall) return;
    socket.emit("reject-call", { toUserId: incomingCall.fromUserId });
    setIncomingCall(null);
  };

  return (
    <AnimatePresence>
      {incomingCall && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Card className="w-[320px] bg-white shadow-2xl rounded-2xl overflow-hidden">
            <CardContent className="p-6 text-center space-y-4">
              <PhoneIncoming className="mx-auto text-green-600 size-10" />
              <h2 className="text-lg font-semibold text-gray-800">
                Incoming Call from
              </h2>
              <p className="text-purple-600 font-bold text-xl">
                {incomingCall.callerName || "Unknown User"}
              </p>

              <div className="flex justify-center gap-4 pt-4">
                <Button
                  onClick={handleAccept}
                  className="bg-green-500 hover:bg-green-600 text-white rounded-full"
                >
                  <PhoneIncoming className="size-5 mr-1" /> Accept
                </Button>
                <Button
                  onClick={handleReject}
                  className="bg-red-500 hover:bg-red-600 text-white rounded-full"
                >
                  <PhoneOff className="size-5 mr-1" /> Reject
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CallHandler;
