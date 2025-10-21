// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { socket } from "../socket";
// import { v4 as uuidv4 } from "uuid";
// import { useUser } from "@clerk/clerk-react";
// import toast from "react-hot-toast";
// import { Phone, PhoneOff } from "lucide-react";

// const CallButton = ({ toUserId }) => {
//   const navigate = useNavigate();
//   const { user } = useUser();
//   const [isCalling, setIsCalling] = useState(false);

//   const handleCall = () => {
//     if (!user || !toUserId) return;

//     const callId = uuidv4();
//     const fromUserId = user.id;
//     const callerName = user.fullName || "Unknown";

//     setIsCalling(true);
//     toast.loading("Calling user...", { id: "calling" });

//     // ✅ Send exactly what server expects
//     console.log("📞 Calling user:", { toUserId, callId, fromUserId, callerName });

//     socket.emit("call-user", { toUserId, callId, fromUserId, callerName });
//     socket.onAny((event, data) => {
//       console.log("🛰️ Socket event received:", event, data);
//     });

//     // ✅ Listen for response
//     socket.once("call-accepted", ({ callId: acceptedId }) => {
//       if (acceptedId === callId) {
//         toast.dismiss("calling");
//         toast.success("Call accepted");
//         setIsCalling(false);
//         navigate(`/call/${callId}`);
//       }
//     });

//     socket.once("call-rejected", () => {
//       toast.dismiss("calling");
//       toast.error("Call rejected");
//       setIsCalling(false);
//     });
//   };

//   const handleCancel = () => {
//     setIsCalling(false);
//     toast.dismiss("calling");
//     toast("Call canceled");
//   };

//   return (
//     <div>
//       {!isCalling ? (
//         <button
//           onClick={handleCall}
//           className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full"
//         >
//           <Phone className="w-5 h-5" />
//           Call
//         </button>
//       ) : (
//         <button
//           onClick={handleCancel}
//           className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full"
//         >
//           <PhoneOff className="w-5 h-5" />
//           Cancel
//         </button>
//       )}
//     </div>
//   );
// };

// export default CallButton;


import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../socket";
import { v4 as uuidv4 } from "uuid";
import { useUser } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { Phone, PhoneOff } from "lucide-react";

const CallButton = ({ toUserId }) => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [isCalling, setIsCalling] = useState(false);
  const [currentCallId, setCurrentCallId] = useState(null);

  useEffect(() => {
    const handleAccepted = ({ callId }) => {
      toast.dismiss("calling");
      toast.success("Call accepted");
      setIsCalling(false);
      navigate(`/call/${callId}`);
    };

    const handleRejected = ({ callId, reason }) => {
      toast.dismiss("calling");
      toast.error(
        reason === "user-offline"
          ? "User is offline"
          : "Call rejected by receiver"
      );
      setIsCalling(false);
      setCurrentCallId(null);
    };

    const handleEnded = ({ callId }) => {
      toast.dismiss("calling");
      toast("Call ended");
      setIsCalling(false);
      setCurrentCallId(null);
    };

    socket.on("call-accepted", handleAccepted);
    socket.on("call-rejected", handleRejected);
    socket.on("call-ended", handleEnded);

    return () => {
      socket.off("call-accepted", handleAccepted);
      socket.off("call-rejected", handleRejected);
      socket.off("call-ended", handleEnded);
    };
  }, [navigate]);


  const handleCall = () => {
    if (!user || !toUserId) return;

    const callId = uuidv4();
    const fromUserId = user.id;
    const callerName = user.fullName || "Unknown";

    setIsCalling(true);
    setCurrentCallId(callId);
    toast.loading("Calling user...", { id: "calling" });

    socket.emit("call-user", { toUserId, callId, fromUserId, callerName });
  };

  const handleCancel = () => {
    if (currentCallId) {
      socket.emit("end-call", { callId: currentCallId });
      toast.dismiss("calling");
      toast("Call canceled");
    }
    setIsCalling(false);
    setCurrentCallId(null);
  };

  return (
    <div>
      {!isCalling ? (
        <button
          onClick={handleCall}
          className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full"
        >
          <Phone className="w-5 h-5" />
          Call
        </button>
      ) : (
        <button
          onClick={handleCancel}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full"
        >
          <PhoneOff className="w-5 h-5" />
          Cancel
        </button>
      )}
    </div>
  );
};

export default CallButton;
