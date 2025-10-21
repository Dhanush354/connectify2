import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useUser, useAuth } from "@clerk/clerk-react";
import toast, { Toaster } from "react-hot-toast";

import Layout from "./pages/Layout";
import Login from "./pages/Login";
import Feed from "./pages/Feed";
import Messages from "./pages/Messages";
import ChatBox from "./pages/ChatBox";
import CreatePost from "./pages/CreatePost";
import Connections from "./pages/Connections";
import Discover from "./pages/Discover";
import Profile from "./pages/Profile";
import VideoCallPage from "./pages/VideoCallPage.jsx";

import { fetchUser } from "./features/user/userSlice";
import { fetchConnections } from "./features/connections/connectionsSlice";
import { addMessage } from "./features/messages/messagesSlice";
import { socket, useSocketJoin } from "./socket";
import IncomingCallModal from "./components/IncomingCallModal"; // ✅ Handles calls internally

const App = () => {
  const { user } = useUser();
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  // ✅ Automatically join socket when user logs in
  useSocketJoin();

  // 🔹 Handle incoming chat messages
  useEffect(() => {
    if (!user) return;

    const handleNewMessage = (message) => {
      dispatch(addMessage(message));
    };

    socket.on("new-message", handleNewMessage);

    return () => {
      socket.off("new-message", handleNewMessage);
    };
  }, [user, dispatch]);

  // 🔹 Fetch user and connection data
  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        const token = await getToken();
        dispatch(fetchUser(token));
        dispatch(fetchConnections(token));
      }
    };
    fetchData();
  }, [user, getToken, dispatch]);

  return (
    <div>
      <Toaster />
      {/* ✅ Global Incoming Call Listener */}
      <IncomingCallModal />

      <Routes>
        <Route path="/" element={!user ? <Login /> : <Layout />}>
          <Route index element={<Feed />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:userId" element={<ChatBox />} />
          <Route path="create-post" element={<CreatePost />} />
          <Route path="connections" element={<Connections />} />
          <Route path="discover" element={<Discover />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/:profileId" element={<Profile />} />
          <Route path="/call/:id" element={<VideoCallPage />} />
        </Route>
      </Routes>
    </div>
  );
};

export default App;
