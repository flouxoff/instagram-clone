import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import "../styles/messages.css";

const Messages = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showNewMessage, setShowNewMessage] = useState(false);
  const messagesEndRef = useRef(null);

  // Conversations de démonstration
  const demoConversations = [
    {
      id: 1,
      user: {
        username: "marie_curie",
        avatar: "https://i.pravatar.cc/150?img=5",
        isOnline: true,
      },
      lastMessage: "Super, à demain! 👋",
      lastMessageAt: "2 min",
      unreadCount: 2,
    },
    {
      id: 2,
      user: {
        username: "alexandre_durand",
        avatar: "https://i.pravatar.cc/150?img=1",
        isOnline: false,
      },
      lastMessage: "Merci pour la photo!",
      lastMessageAt: "1h",
      unreadCount: 0,
    },
    {
      id: 3,
      user: {
        username: "sophie_turner",
        avatar: "https://i.pravatar.cc/150?img=9",
        isOnline: true,
      },
      lastMessage: "😍",
      lastMessageAt: "3h",
      unreadCount: 0,
    },
  ];

  // Messages de démonstration
  const demoMessages = [
    {
      id: 1,
      sender: "marie_curie",
      text: "Salut! Comment vas-tu?",
      time: "Hier, 14:30",
      read: true,
    },
    {
      id: 2,
      sender: "user",
      text: "Salut Marie! Je vais bien, merci! Et toi?",
      time: "Hier, 14:31",
      read: true,
    },
    {
      id: 3,
      sender: "marie_curie",
      text: "Très bien! Tu veux qu'on se voie demain?",
      time: "Hier, 14:32",
      read: true,
    },
    {
      id: 4,
      sender: "user",
      text: "Avec plaisir! À quelle heure?",
      time: "Hier, 14:35",
      read: true,
    },
    {
      id: 5,
      sender: "marie_curie",
      text: "14h ça te convient?",
      time: "Hier, 14:36",
      read: true,
    },
    {
      id: 6,
      sender: "user",
      text: "Parfait! À demain alors! 👋",
      time: "Hier, 14:37",
      read: true,
    },
    {
      id: 7,
      sender: "marie_curie",
      text: "Super, à demain! 👋",
      time: "2 min",
      read: false,
    },
  ];

  useEffect(() => {
    setConversations(demoConversations);
    if (demoConversations.length > 0) {
      setSelectedConversation(demoConversations[0]);
      setMessages(demoMessages);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const newMsg = {
      id: messages.length + 1,
      sender: "user",
      text: newMessage,
      time: "Maintenant",
      read: false,
    };

    setMessages([...messages, newMsg]);
    setNewMessage("");
  };

  const formatTime = (time) => {
    return time;
  };

  return (
    <div className="messages-container">
      <Sidebar />

      <div className="messages-main">
        <div className="messages-list">
          <div className="messages-header">
            <h1>{user?.username}</h1>
            <button onClick={() => setShowNewMessage(!showNewMessage)}>
              +
            </button>
          </div>

          {showNewMessage && (
            <div className="new-message-section">
              <input type="text" placeholder="Rechercher un utilisateur..." />
            </div>
          )}

          <div className="conversations-list">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conversation-item ${selectedConversation?.id === conv.id ? "active" : ""}`}
                onClick={() => {
                  setSelectedConversation(conv);
                  setMessages(demoMessages);
                }}
              >
                <div className="conversation-avatar">
                  <img src={conv.user.avatar} alt={conv.user.username} />
                  {conv.user.isOnline && (
                    <span className="online-indicator"></span>
                  )}
                </div>
                <div className="conversation-info">
                  <div className="conversation-header">
                    <span className="conversation-username">
                      {conv.user.username}
                    </span>
                    <span className="conversation-time">
                      {conv.lastMessageAt}
                    </span>
                  </div>
                  <div className="conversation-preview">
                    <p>{conv.lastMessage}</p>
                    {conv.unreadCount > 0 && (
                      <span className="unread-badge">{conv.unreadCount}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedConversation ? (
          <div className="chat-area">
            <div className="chat-header">
              <Link
                to={`/${selectedConversation.user.username}`}
                className="chat-user-info"
              >
                <div className="chat-avatar">
                  <img src={selectedConversation.user.avatar} alt="" />
                  {selectedConversation.user.isOnline && (
                    <span className="online-indicator small"></span>
                  )}
                </div>
                <span className="chat-username">
                  {selectedConversation.user.username}
                </span>
              </Link>
              <div className="chat-actions">
                <button>📞</button>
                <button>📹</button>
                <button>⋮</button>
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`chat-message ${msg.sender === "user" ? "sent" : "received"}`}
                >
                  <div className="message-content">
                    <p>{msg.text}</p>
                    <span className="message-time">{formatTime(msg.time)}</span>
                    {msg.sender === "user" && (
                      <span className="message-status">
                        {msg.read ? "✓✓" : "✓"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form className="chat-input" onSubmit={handleSendMessage}>
              <button type="button" className="emoji-btn">
                😊
              </button>
              <input
                type="text"
                placeholder="Envoyer un message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button
                type="submit"
                className="send-btn"
                disabled={!newMessage.trim()}
              >
                ➤
              </button>
            </form>
          </div>
        ) : (
          <div className="no-chat-selected">
            <h2>Vos messages</h2>
            <p>
              Envoyez des photos et des messages privés à vos amis ou à des
              groupes.
            </p>
            <button className="btn btn-primary">Envoyer un message</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
