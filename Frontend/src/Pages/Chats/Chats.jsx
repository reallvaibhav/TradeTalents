import React, { useEffect, useState, useRef } from "react";
import Button from "react-bootstrap/Button";
import ListGroup from "react-bootstrap/ListGroup";
import Form from "react-bootstrap/Form";
import axios from "axios";
import { toast } from "react-toastify";
import { useUser } from "../../util/UserContext";
import Spinner from "react-bootstrap/Spinner";
import { Link, useNavigate, useLocation } from "react-router-dom";
import io from "socket.io-client";
import ScrollableFeed from "react-scrollable-feed";
import RequestCard from "./RequestCard";
import "./Chats.css";
import Modal from "react-bootstrap/Modal";
import { FaPaperPlane, FaPaperclip, FaComments, FaVideo, FaCalendarPlus } from "react-icons/fa";

var socket;
const Chats = () => {
  const [showChatHistory, setShowChatHistory] = useState(true);
  const [showRequests, setShowRequests] = useState(null);
  const [requests, setRequests] = useState([]);
  const [requestLoading, setRequestLoading] = useState(false);
  const [acceptRequestLoading, setAcceptRequestLoading] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [scheduleModalShow, setScheduleModalShow] = useState(false);
  const [requestModalShow, setRequestModalShow] = useState(false);

  // to store selected chat
  const [selectedChat, setSelectedChat] = useState(null);
  // to store chat messages
  const [chatMessages, setChatMessages] = useState([]);
  // to store chats
  const [chats, setChats] = useState([]);
  const [chatLoading, setChatLoading] = useState(true);
  const [chatMessageLoading, setChatMessageLoading] = useState(false);
  // to store message
  const [message, setMessage] = useState("");
  const [allowSendMore, setAllowSendMore] = useState(true);
  const [freshChat, setFreshChat] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const fileInputRef = useRef(null);

  const [selectedRequest, setSelectedRequest] = useState(null);

  const { user, setUser, isDemo } = useUser();

  const navigate = useNavigate();
  const location = useLocation();

  const [scheduleForm, setScheduleForm] = useState({
    date: "",
    time: "",
  });

  useEffect(() => {
    // Gate removed to allow free browsing
    fetchChats();
    // if a chatId is passed in URL open it after fetch
  }, []);

  useEffect(() => {
    // If URL contains chatId param or navigation state contains chatId, open it
    // Auto-open the chat immediately when navigating with chatId
    try {
      const params = new URLSearchParams(window.location.search);
      const chatIdFromUrl = params.get("chatId");
      const stateChatId = location?.state?.chatId;
      const other = location?.state?.other;
      const chatToOpen = chatIdFromUrl || stateChatId;
      
      if (chatToOpen) {
        // Auto-open the chat - don't wait for chat list to load
        handleChatClick(chatToOpen, other);
      } else if (other) {
        // fallback: attempt to create/access chat using server and then open
        (async () => {
          try {
            if (isDemo) {
              // demo: create a fake id and open immediately
              handleChatClick(other.userId || "demo_chat_" + other.userId, other);
            } else {
              const res = await axios.post(`/chat/access`, { userId: other.userId });
              const d = res?.data || res;
              const createdId = d?.data?._id || d?._id || d?.chat?._id || null;
              if (createdId) {
                handleChatClick(createdId, other);
              } else {
                // API returned but no id — set up chat directly from other data
                const fallbackChat = { id: "temp_" + other.userId, userId: other.userId, name: other.name, username: other.username, picture: other.picture };
                setSelectedChat(fallbackChat);
                setChatMessages([]);
                setFreshChat(true);
                setAllowSendMore(true);
                setChats((prev) => [fallbackChat, ...prev]);
              }
            }
          } catch (e) {
            console.log("Could not auto-create chat from navigation state:", e);
            // Last resort: set up selectedChat directly from navigation state
            // so the UI isn't blank
            if (other) {
              const fallbackChat = { id: "temp_" + other.userId, userId: other.userId, name: other.name, username: other.username, picture: other.picture };
              setSelectedChat(fallbackChat);
              setChatMessages([]);
              setFreshChat(true);
              setAllowSendMore(true);
              setChats((prev) => [fallbackChat, ...prev]);
            }
          }
        })();
      }
    } catch (e) {}
  }, [location]);

  useEffect(() => {
    // Only connect socket if it doesn't exist or isn't connected
    if (!socket || !socket.connected) {
      socket = io(axios.defaults.baseURL);
      if (user) {
        socket.emit("setup", user);
      }
    }
    
    // Define the event handlers
    const handleMessageReceived = (newMessageRecieved) => {
      console.log("New Message Recieved: ", newMessageRecieved);
      if (selectedChat && selectedChat.id === newMessageRecieved.chatId._id) {
        setChatMessages((prevState) => [...prevState, newMessageRecieved]);
      }
    };
    
    const handleRequestAccepted = (payload) => {
      try {
        const otherId = payload?.otherId || payload?.userId || payload?.receiverId || payload?.receiverID || payload?.senderId;
        if (selectedChat && selectedChat.userId && otherId && selectedChat.userId === otherId) {
          setAllowSendMore(true);
          setFreshChat(false);
          toast.info("Your connection request was accepted — messaging unlocked.");
        }
      } catch (e) {}
    };

    // Attach listeners
    socket.on("message recieved", handleMessageReceived);
    socket.on("requestAccepted", handleRequestAccepted);

    // Cleanup listeners when selectedChat changes or component unmounts
    return () => {
      socket.off("message recieved", handleMessageReceived);
      socket.off("requestAccepted", handleRequestAccepted);
    };
  }, [selectedChat, user]);



  const fetchChats = async () => {
    try {
      setChatLoading(true);
      if (isDemo) {
        setChats([
          { id: "chat1", name: "Jessica Smith", username: "jess_smith", picture: "https://ui-avatars.com/api/?name=Jessica+Smith&background=random" },
          { id: "chat2", name: "Rahul Gupta", username: "rahul_g", picture: "https://ui-avatars.com/api/?name=Rahul+Gupta&background=random" },
          { id: "chat3", name: "Emily Chen", username: "emily_c", picture: "https://ui-avatars.com/api/?name=Emily+Chen&background=random" }
        ]);
        setChatLoading(false);
        return;
      }
      const tempUser = JSON.parse(localStorage.getItem("userInfo"));
      const { data } = await axios.get("http://localhost:8000/chat");
      if (tempUser?._id) {
        const temp = data.data.map((chat) => {
            const other = chat?.users.find((u) => u?._id !== tempUser?._id) || {};
            return {
              id: chat._id,
              name: other.name,
              picture: other.picture,
              username: other.username,
              userId: other._id,
            };
          });
        setChats(temp);
      }
      // console.log(temp);
    } catch (err) {
      console.log(err);
      if (err?.response?.data?.message) {
        toast.error(err.response.data.message);
        if (err.response.data.message === "Please Login") {
          localStorage.removeItem("userInfo");
          setUser(null);
          await axios.get("/auth/logout");
          navigate("/login");
        }
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setChatLoading(false);
    }
  };

  const handleSearchChange = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      if (isDemo) {
        setSearchResults([{ _id: "demo1", name: "Demo User", username: val.replace('@',''), picture: "https://ui-avatars.com/api/?name=Demo&background=random" }]);
        setIsSearching(false);
        return;
      }
      const { data } = await axios.get(`/user/search?q=${val.replace('@','')}`);
      setSearchResults(data.data || []);
    } catch (err) {
      console.error("Search failed:", err);
    }
    setIsSearching(false);
  };

  const startNewChat = (otherUser) => {
    const existingChat = chats.find(c => c.username === otherUser.username);
    if (existingChat) {
      handleChatClick(existingChat.id);
    } else {
      const fallbackChat = { id: "temp_" + otherUser._id, userId: otherUser._id, name: otherUser.name, username: otherUser.username, picture: otherUser.picture };
      setSelectedChat(fallbackChat);
      setChatMessages([]);
      setFreshChat(true);
      setAllowSendMore(true);
      setChats((prev) => [fallbackChat, ...prev]);
    }
    setSearchQuery("");
  };

  const handleScheduleClick = () => {
    setScheduleModalShow(true);
  };

  const handleInstantCallClick = async () => {
    try {
      const meetLink = `https://meet.jit.si/TradeTalents-${user.username}-${selectedChat.username}-${Date.now()}`;
      const callMessage = `📞 I'm starting a video call now! Join here: ${meetLink}`;
      
      if (!isDemo && selectedChat?.id) {
        const msgRes = await axios.post("/message/sendMessage", {
          content: callMessage,
          chatId: selectedChat.id,
        });
        socket.emit("new message", msgRes.data.data);
        setChatMessages((prevState) => [...prevState, msgRes.data.data]);
      } else if (isDemo) {
        setChatMessages((prevState) => [...prevState, { content: callMessage, sender: { _id: user._id || "demo_id" } }]);
      }
      
      // Open the link for the caller immediately
      window.open(meetLink, "_blank");
    } catch (error) {
      console.log(error);
      toast.error("Could not start call");
    }
  };

  // chatId: id of the chat to open
  // other (optional) will be provided when navigation passes recipient info
  const handleChatClick = async (chatId, other) => {
    try {
      setChatMessageLoading(true);
      if (isDemo) {
        const chatDetails = chats.find((chat) => chat.id === chatId) || other;
        setSelectedChat(chatDetails);
        setChatMessages([
          { content: "Hey! Loved your profile on TradeTalents.", sender: { _id: "other", name: chatDetails.name } },
          { content: "Would love to connect and share some JS tips!", sender: { _id: "other", name: chatDetails.name } }
        ]);
        setMessage("");
        setChatMessageLoading(false);
        return;
      }
      const { data } = await axios.get(`http://localhost:8000/message/getMessages/${chatId}`);
      setChatMessages(data.data);
      // console.log("Chat Messages:", data.data);
      setMessage("");
      // console.log("Chats: ", chats);
      let chatDetails = chats.find((chat) => chat.id === chatId);
      // if chat not yet in our chat list (newly created), fallback to navigation state 'other'
      if (!chatDetails && other) {
        chatDetails = { id: chatId, userId: other.userId, name: other.name, username: other.username, picture: other.picture };
        // add to chats list so it appears in chat history
        setChats((prev) => [chatDetails, ...prev]);
      }
      setSelectedChat(chatDetails);
      // determine if this is a fresh chat with no messages
      if (data.data && data.data.length === 0) {
        setFreshChat(true);
        setAllowSendMore(true);
      } else {
        setFreshChat(false);
        setAllowSendMore(true);
      }
      // console.log("selectedChat", chatDetails);
      // console.log("Data", data.message);
      socket.emit("join chat", chatId);
    } catch (err) {
      console.log(err);
      if (err?.response?.data?.message) {
        toast.error(err.response.data.message);
        if (err.response.data.message === "Please Login") {
          localStorage.removeItem("userInfo");
          setUser(null);
          await axios.get("/auth/logout");
          navigate("/login");
        }
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setChatMessageLoading(false);
    }
  };

  const sendMessage = async (e) => {
    try {
      if (isDemo) {
        if (message === "") return;
        setChatMessages((prevState) => [...prevState, { content: message, sender: { _id: user._id || "demo_id" } }]);
        setMessage("");
        return;
      }
      socket.emit("stop typing", selectedChat.id);
      if (message === "") {
        toast.error("Message is empty");
        return;
      }
      // If this is a fresh chat, only allow a single initial message
      if (freshChat && !allowSendMore) {
        toast.info("You've sent your initial message. Send a connection request to continue messaging.");
        return;
      }
      let data;
      // If attachments exist, send multipart form data
      if (attachments && attachments.length > 0) {
        const form = new FormData();
        form.append("chatId", selectedChat.id);
        form.append("content", message || "");
        attachments.forEach((file, idx) => form.append("files", file));
        const res = await axios.post("/message/sendMessage", form, { headers: { "Content-Type": "multipart/form-data" } });
        data = res;
      } else {
        const res = await axios.post("/message/sendMessage", { chatId: selectedChat.id, content: message });
        data = res;
      }
      // console.log("after sending message", data);
      socket.emit("new message", data.data.data);
      // attach attachments info locally if backend doesn't echo
      const newMsg = data.data.data;
      if ((attachments && attachments.length > 0) && !newMsg.attachments) {
        newMsg.attachments = attachments.map((f) => ({ name: f.name, url: "" }));
      }
      setChatMessages((prevState) => [...prevState, newMsg]);
      setMessage("");
      setAttachments([]);
      if (freshChat) {
        // after the first message in a fresh chat, create a connection request containing the initial message
        try {
          const payload = { receiverID: selectedChat.userId || selectedChat?.userId, message: data.data.content || message };
          await axios.post("/request/create", payload);
          // prevent further messages until the request is accepted
          setAllowSendMore(false);
          toast.info("Initial message sent and connection request created.");
        } catch (errReq) {
          console.log("Request creation failed:", errReq);
          // still block further messages to be safe
          setAllowSendMore(false);
        }
      }
    } catch (err) {
      console.log(err);
      if (err?.response?.data?.message) {
        toast.error(err.response.data.message);
        if (err.response.data.message === "Please Login") {
          await axios.get("/auth/logout");
          setUser(null);
          localStorage.removeItem("userInfo");
          navigate("/login");
        }
      } else {
        toast.error("Something went wrong");
      }
    }
  };

  const getRequests = async () => {
    try {
      setRequestLoading(true);
      if (isDemo) {
        setRequests([
          { _id: "req1", id: "req1", name: "David Johnson", username: "david_j", picture: "https://ui-avatars.com/api/?name=David+Johnson&background=random", skillsProficientAt: ["Next.js"], skillsToLearn: ["React"] },
          { _id: "req2", id: "req2", name: "Sarah Williams", username: "sarah_w", picture: "https://ui-avatars.com/api/?name=Sarah+Williams&background=random", skillsProficientAt: ["UI Design"], skillsToLearn: ["Web Development"] },
          { _id: "req3", id: "req3", name: "Mark Thompson", username: "mark_t", picture: "https://ui-avatars.com/api/?name=Mark+Thompson&background=random", skillsProficientAt: ["Python"], skillsToLearn: ["Machine Learning"] }
        ]);
        setRequestLoading(false);
        return;
      }
      const { data } = await axios.get("/request/getRequests");
      setRequests(data.data);
      console.log(data.data);
    } catch (err) {
      console.log(err);
      if (err?.response?.data?.message) {
        toast.error(err.response.data.message);
        if (err.response.data.message === "Please Login") {
          await axios.get("/auth/logout");
          setUser(null);
          localStorage.removeItem("userInfo");
          navigate("/login");
        }
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setRequestLoading(false);
    }
  };

  const handleTabClick = async (tab) => {
    if (tab === "chat") {
      setShowChatHistory(true);
      setShowRequests(false);
      await fetchChats();
    } else if (tab === "requests") {
      setShowChatHistory(false);
      setShowRequests(true);
      await getRequests();
    }
  };

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setRequestModalShow(true);
  };

  const handleRequestAccept = async (e) => {
    console.log("Request accepted");

    try {
      setAcceptRequestLoading(true);
      const { data } = await axios.post("/request/acceptRequest", { requestId: selectedRequest._id });
      console.log(data);
      toast.success(data.message);
      // remove this request from the requests list
      setRequests((prevState) => prevState.filter((request) => request._id !== selectedRequest._id));
      // If the accepted request corresponds to the currently open chat partner, unblock messaging
      try {
        const accepted = data.data || {};
        const otherId = accepted.receiverID || accepted.receiverId || accepted.receiver || accepted.senderID || accepted.senderId || accepted.requesterId || accepted.requester || accepted.userId;
        if (selectedChat && selectedChat.userId && otherId) {
          if (selectedChat.userId === otherId || selectedChat.userId === accepted.sender || selectedChat.userId === accepted.receiver) {
            setAllowSendMore(true);
            setFreshChat(false);
            toast.info("Connection accepted — you can now continue messaging.");
          }
        }
      } catch (e) {
        // ignore parsing errors
      }
      // refresh chats so UI reflects updated state
      await fetchChats();
    } catch (err) {
      console.log(err);
      if (err?.response?.data?.message) {
        toast.error(err.response.data.message);
        if (err.response.data.message === "Please Login") {
          await axios.get("/auth/logout");
          setUser(null);
          localStorage.removeItem("userInfo");
          navigate("/login");
        }
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setAcceptRequestLoading(false);
      setRequestModalShow(false);
    }
  };

  const handleRequestReject = async () => {
    console.log("Request rejected");
    try {
      setAcceptRequestLoading(true);
      const { data } = axios.post("/request/rejectRequest", { requestId: selectedRequest._id });
      console.log(data);
      toast.success(data.message);
      setRequests((prevState) => prevState.filter((request) => request._id !== selectedRequest._id));
    } catch (err) {
      console.log(err);
      if (err?.response?.data?.message) {
        toast.error(err.response.data.message);
        if (err.response.data.message === "Please Login") {
          await axios.get("/auth/logout");
          setUser(null);
          localStorage.removeItem("userInfo");
          navigate("/login");
        }
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setAcceptRequestLoading(false);
      setRequestModalShow(false);
    }
  };

  const handleAttachClick = () => {
    if (fileInputRef && fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setAttachments(files);
  };

  return (
    <div className="container-overall">
      <div className="container-right">
        {/* Chat History */}
        <div className="container-left">
          {/* Search Bar */}
          <div style={{ padding: "16px", paddingBottom: "4px" }}>
            <input 
              type="text" 
              placeholder="Search @username to chat..."
              value={searchQuery}
              onChange={handleSearchChange}
              style={{
                width: "100%",
                padding: "10px 16px",
                borderRadius: "20px",
                background: "rgba(30, 41, 59, 0.6)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                color: "#e2e8f0",
                outline: "none"
              }}
            />
          </div>

          {searchQuery ? (
            <div className="chat-list" style={{ flex: 1, padding: "12px", overflowY: "auto" }}>
              {isSearching ? (
                <div className="row m-auto mt-5"><Spinner animation="border" variant="info" /></div>
              ) : searchResults.length > 0 ? (
                searchResults.map(u => (
                  <div key={u._id} className="chat-list-item" onClick={() => startNewChat(u)}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%" }}>
                      <img src={u.picture || "https://via.placeholder.com/150"} alt={u.name} style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }} />
                      <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
                        <span style={{ fontWeight: "500", color: "#f8fafc", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>{u.name || u.username}</span>
                        <span style={{ fontSize: "0.8rem", color: "#64748b" }}>@{u.username}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: "#64748b", textAlign: "center", marginTop: "20px" }}>No users found.</div>
              )}
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="tabs">
                <Button
                  className="chatButton"
                  variant="secondary"
              style={{
                borderTop: showChatHistory ? "1px solid var(--glass-border)" : "1px solid var(--glass-border)",
                borderRight: showChatHistory ? "1px solid var(--glass-border)" : "1px solid var(--glass-border)",
                borderLeft: showChatHistory ? "1px solid var(--glass-border)" : "1px solid var(--glass-border)",
                borderBottom: "none",
                backgroundColor: showChatHistory ? "var(--primary)" : "rgba(255,255,255,0.05)",
                color: showChatHistory ? "black" : "white",
                cursor: "pointer",
                minWidth: "150px",
                padding: "10px",
                borderRadius: "5px 5px 0 0",
              }}
              onClick={() => handleTabClick("chat")}
            >
              Chat History
            </Button>
            <Button
              className="requestButton"
              variant="secondary"
              style={{
                borderTop: showRequests ? "1px solid var(--glass-border)" : "1px solid var(--glass-border)",
                borderRight: showRequests ? "1px solid var(--glass-border)" : "1px solid var(--glass-border)",
                borderLeft: showRequests ? "1px solid var(--glass-border)" : "1px solid var(--glass-border)",
                borderBottom: "none",
                backgroundColor: showChatHistory ? "rgba(255,255,255,0.05)" : "var(--primary)",
                color: showChatHistory ? "white" : "black",
                cursor: "pointer",
                minWidth: "150px",
                padding: "10px",
                borderRadius: "5px 5px 0 0",
              }}
              onClick={() => handleTabClick("requests")}
            >
              Requests
            </Button>
          </div>

          {/* Chat History or Requests List */}
          {showChatHistory && (
            <div className="chat-list" style={{ flex: 1, padding: "12px", overflowY: "auto" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {chatLoading ? (
                  <div className="row m-auto mt-5">
                    <Spinner animation="border" variant="info" />
                  </div>
                ) : (
                  <>
                    {chats.map((chat) => (
                      <div
                        key={chat.id}
                        className={`chat-list-item ${selectedChat?.id === chat?.id ? "active" : ""}`}
                        onClick={() => handleChatClick(chat.id)}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%" }}>
                          <img 
                            src={chat.picture || "https://via.placeholder.com/150"} 
                            alt={chat.name} 
                            style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
                          />
                          <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
                            <span style={{ fontWeight: selectedChat?.id === chat?.id ? "600" : "500", color: "#f8fafc", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
                              {chat.name || chat.username || "Unknown User"}
                            </span>
                            <span style={{ fontSize: "0.8rem", color: selectedChat?.id === chat?.id ? "#bae6fd" : "#64748b" }}>
                              @{chat.username}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
          {showRequests && (
            <div className="chat-list" style={{ flex: 1, padding: "12px", overflowY: "auto" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {requestLoading ? (
                  <div className="row m-auto mt-5">
                    <Spinner animation="border" variant="info" />
                  </div>
                ) : (
                  <>
                    {requests.map((request) => (
                      <div
                        key={request.id}
                        className={`chat-list-item ${selectedRequest && selectedRequest.id === request.id ? "active" : ""}`}
                        onClick={() => handleRequestClick(request)}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%" }}>
                          <img 
                            src={request.picture || "https://via.placeholder.com/150"} 
                            alt={request.name} 
                            style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
                          />
                          <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
                            <span style={{ fontWeight: selectedRequest?.id === request?.id ? "600" : "500", color: "#f8fafc", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
                              {request.name || request.username || "Unknown User"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
          {requestModalShow && (
            <div className="modalBG" onClick={() => setRequestModalShow(false)}>
              <div className="modalContent">
                <h2 style={{ textAlign: "center" }}>Confirm your choice?</h2>
                {selectedRequest && (
                  <RequestCard
                    name={selectedRequest?.name}
                    skills={selectedRequest?.skillsProficientAt}
                    rating="4"
                    picture={selectedRequest?.picture}
                    username={selectedRequest?.username}
                    onClose={() => setSelectedRequest(null)} // Close modal when clicked outside or close button
                  />
                )}
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <button className="connect-button" style={{ marginLeft: "0" }} onClick={handleRequestAccept}>
                    {acceptRequestLoading ? (
                      <div className="row m-auto ">
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : (
                      "Accept!"
                    )}
                  </button>
                  <button className="report-button" onClick={handleRequestReject}>
                    {acceptRequestLoading ? (
                      <div className="row m-auto ">
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : (
                      "Reject"
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
          </>
          )}
        </div>
        {/* Right Section */}
        <div className="container-chat">
          {/* Chat Header */}
          <div className="chat-header">
            {/* Profile Info */}
            {selectedChat && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <img
                    src={selectedChat?.picture ? selectedChat.picture : "https://via.placeholder.com/150"}
                    alt="Profile"
                    style={{ width: "52px", height: "52px", borderRadius: "50%", border: "2px solid rgba(14, 165, 233, 0.3)" }}
                  />
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontSize: "1.1rem", color: "#f8fafc", fontWeight: 600 }}>{selectedChat?.name || selectedChat?.username}</span>
                    <span style={{ fontSize: "0.85rem", color: "#0ea5e9" }}>@{(selectedChat?.username || "").toLowerCase()}</span>
                  </div>
                  <div style={{ marginLeft: "12px", display: "flex", gap: "8px" }}>
                    <Link to={`/profile/${selectedChat?.username}`} style={{ color: "#94a3b8", fontSize: "0.9rem", textDecoration: "none" }}>View Profile</Link>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button 
                    className="action-btn-icon" 
                    title="Call Now" 
                    onClick={handleInstantCallClick}
                    style={{ border: "1px solid rgba(14, 165, 233, 0.4)", color: "#0ea5e9", width: "45px", height: "45px" }}
                  >
                    <FaVideo size={20} />
                  </button>
                  <button 
                    className="action-btn-icon" 
                    title="Schedule Video Call" 
                    onClick={handleScheduleClick}
                    style={{ border: "1px solid rgba(14, 165, 233, 0.4)", color: "#0ea5e9", width: "45px", height: "45px" }}
                  >
                    <FaCalendarPlus size={20} />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Chat Interface */}
          <div style={{ flex: "1", position: "relative", display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Chat Messages */}
            <div className="messages-container">
              {selectedChat ? (
                <ScrollableFeed forceScroll={true}>
                  {chatMessages.map((message, index) => {
                    const isSender = message.sender._id === user._id;
                    return (
                      <div key={index} className={`message-bubble-wrapper ${isSender ? "message-sender" : "message-receiver"}`}>
                        <div className={`message-bubble ${isSender ? "sender" : "receiver"}`}>
                          {message.content}
                          {message.attachments && message.attachments.length > 0 && (
                            <div style={{ marginTop: "12px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                              {message.attachments.map((att, i) => (
                                <div key={i}>
                                  {att.url ? (
                                    att.url.match(/\.(jpeg|jpg|png|gif)$/i) ? (
                                      <img src={att.url} alt={att.name || "attachment"} style={{ maxHeight: "150px", borderRadius: "8px" }} />
                                    ) : (
                                      <a href={att.url} target="_blank" rel="noreferrer" style={{ color: isSender ? "#e0f2fe" : "#0ea5e9", textDecoration: "underline" }}>{att.name || "file"}</a>
                                    )
                                  ) : (
                                    <span style={{ color: isSender ? "#e0f2fe" : "#94a3b8" }}>{att.name}</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <span className="message-time">
                          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })}
                </ScrollableFeed>
              ) : (
                <div className="empty-state">
                  {chatMessageLoading ? (
                    <Spinner animation="grow" variant="info" />
                  ) : (
                    <>
                      <FaComments size={64} opacity={0.5} />
                      <h3 style={{ marginTop: "16px", color: "#e2e8f0", fontWeight: "600" }}>Start a conversation</h3>
                      <p style={{ color: "#94a3b8", marginTop: "8px" }}>Select a user from the sidebar to begin messaging.</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Chat Input */}
            {selectedChat && (
              <div className="chat-input-wrapper">
                {freshChat && !allowSendMore ? (
                  <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(15, 23, 42, 0.8)", padding: "16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ color: "#94a3b8", fontSize: "0.95rem" }}>
                      You've sent your initial message. Wait for acceptance or send a connection request to continue.
                    </div>
                    <button
                      className="connect-button"
                      onClick={async () => {
                        try {
                          if (!selectedChat?.userId) {
                            toast.error("Unable to find recipient id.");
                            return;
                          }
                          const payload = { receiverId: selectedChat.userId, message: chatMessages[chatMessages.length - 1]?.content || "" };
                          await axios.post("/request/create", payload);
                          toast.success("Connection request sent.");
                        } catch (err) {
                          console.log(err);
                          toast.error("Could not send request");
                        }
                      }}
                      style={{ background: "#0ea5e9", color: "white", border: "none", padding: "8px 16px", borderRadius: "8px", fontWeight: "500" }}
                    >
                      Send Request
                    </button>
                  </div>
                ) : (
                  <>
                    <input ref={fileInputRef} type="file" style={{ display: "none" }} multiple onChange={handleFileChange} />
                    <div className="chat-input-container">
                      <button className="action-btn-icon" onClick={handleAttachClick} title="Attach file">
                        <FaPaperclip size={18} />
                      </button>
                      <input
                        type="text"
                        className="chat-input"
                        placeholder="Type your message..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(e); }}
                      />
                      <button className="send-btn" onClick={sendMessage} title="Send">
                        <FaPaperPlane size={16} style={{ marginLeft: "-2px", marginTop: "2px" }} />
                      </button>
                    </div>
                    {attachments && attachments.length > 0 && (
                      <div style={{ display: "flex", gap: "8px", marginTop: "12px", overflowX: "auto" }}>
                        {attachments.map((f, idx) => (
                          <div key={idx} style={{ padding: "6px 12px", background: "rgba(15, 23, 42, 0.8)", borderRadius: "8px", border: "1px solid rgba(14, 165, 233, 0.2)", display: "flex", alignItems: "center" }}>
                            {f.type.startsWith("image/") ? (
                              <img src={URL.createObjectURL(f)} alt={f.name} style={{ height: "32px", borderRadius: "4px", marginRight: "8px" }} />
                            ) : null}
                            <span style={{ color: "#e2e8f0", fontSize: "0.85rem" }}>{f.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Schedule Video Call Modal */}
      {scheduleModalShow && (
        <div
          style={{
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            zIndex: "500",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              backgroundColor: "var(--surface-color)",
              color: "var(--primary)",
              padding: "50px",
              borderRadius: "10px",
              zIndex: "1001",
            }}
          >
            <h3>Request a Meeting</h3>
            <Form>
              <Form.Group controlId="formDate" style={{ marginBottom: "20px", zIndex: "1001" }}>
                <Form.Label>Preferred Date</Form.Label>
                <Form.Control
                  type="date"
                  value={scheduleForm.date}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                />
              </Form.Group>

              <Form.Group controlId="formTime" style={{ marginBottom: "20px", zIndex: "1001" }}>
                <Form.Label>Preferred Time</Form.Label>
                <Form.Control
                  type="time"
                  value={scheduleForm.time}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                />
              </Form.Group>

              <Button
                variant="success"
                type="submit"
                onClick={async (e) => {
                  e.preventDefault();
                  if (scheduleForm.date === "" || scheduleForm.time === "") {
                    toast.error("Please fill all the fields");
                    return;
                  }

                  scheduleForm.username = selectedChat.username;
                  try {
                    const { data } = await axios.post("/user/sendScheduleMeet", scheduleForm);
                    
                    const meetLink = data?.data?.meetLink;
                    const callMessage = `Let's have a video call on ${scheduleForm.date} at ${scheduleForm.time}. Join here: ${meetLink}`;
                    
                    toast.success("Video Call Scheduled! Link sent to email and chat.");
                    
                    // Automatically send a chat message with the link
                    if (!isDemo && selectedChat?.id) {
                      const msgRes = await axios.post("/message/sendMessage", {
                        content: callMessage,
                        chatId: selectedChat.id,
                      });
                      socket.emit("new message", msgRes.data.data);
                      setChatMessages((prevState) => [...prevState, msgRes.data.data]);
                    } else if (isDemo) {
                      setChatMessages((prevState) => [...prevState, { content: callMessage, sender: { _id: user._id || "demo_id" } }]);
                    }
                    
                    setScheduleForm({
                      date: "",
                      time: "",
                    });
                  } catch (error) {
                    console.log(error);
                    if (error?.response?.data?.message) {
                      toast.error(error.response.data.message);
                      if (error.response.data.message === "Please Login") {
                        localStorage.removeItem("userInfo");
                        setUser(null);
                        await axios.get("/auth/logout");
                        navigate("/login");
                      }
                    } else {
                      toast.error("Something went wrong");
                    }
                  }
                  setScheduleModalShow(false);
                }}
              >
                Submit
              </Button>
              <Button variant="danger" onClick={() => setScheduleModalShow(false)} style={{ marginLeft: "10px" }}>
                Cancel
              </Button>
            </Form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chats;
