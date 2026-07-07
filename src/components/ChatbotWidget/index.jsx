import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import ChatbotHeader from "./ChatbotHeader";
import ChatbotMessages from "./ChatbotMessages";
import ChatbotFooter from "./ChatbotFooter";
import TicketForm from "./TicketForm";
import ChatbotLoginForm from "./ChatbotLoginForm";
import ChatbotRegisterForm from "./ChatbotRegisterForm";
import AdminDashboard from "../Admin/AdminDashboard";
import "./ChatbotWidget.css";

const CHAT_API_ENDPOINT = "http://127.0.0.1:8000/api/chat";
const CONVERSATIONS_API_ENDPOINT = "http://127.0.0.1:8000/api/conversations";
const LIVE_SUPPORT_MESSAGES_API_ENDPOINT = "http://127.0.0.1:8000/api/live-support/messages";
const CHAT_PROJECT_NAME = "dummy project";
const STARTER_SUGGESTIONS = [
  "What is the BeePay API base URL?",
  "How do I authenticate with the API?",
  "What headers are required after login?",
  "How do I logout?",
];

const ChatbotWidget = () => {
  const [isOnlineMode, setIsOnlineMode] = useState(true);
  const [isDemoPanelOpen, setIsDemoPanelOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authView, setAuthView] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const conversationIdRef = useRef(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingRecents, setIsLoadingRecents] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [recents, setRecents] = useState([]);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };
  }, []);

  const mapApiMessage = useCallback((message, index) => {
    const senderValue = String(
      message?.sender ||
        message?.role ||
        message?.type ||
        "assistant",
    ).toLowerCase();

    const sender =
      senderValue === "user" || senderValue === "client"
        ? "user"
        : "assistant";

    return {
      id: message?.id || `message-${index}-${Date.now()}`,
      sender,
      text:
        message?.text ||
        message?.message ||
        message?.content ||
        "",
    };
  }, []);

  const extractMessagesFromPayload = useCallback((payload, targetConversationId) => {
    const directCandidates = [
      payload?.messages,
      payload?.logs,
      payload?.data?.messages,
      payload?.data?.logs,
      payload?.conversation?.messages,
      payload?.conversation?.logs,
      payload?.data?.conversation?.messages,
      payload?.data?.conversation?.logs,
    ];

    const firstDirectMatch = directCandidates.find(Array.isArray);
    if (firstDirectMatch) {
      return firstDirectMatch;
    }

    const listCandidates = [
      payload?.conversations,
      payload?.data?.conversations,
      payload?.data,
      payload,
    ];

    const toConversationId = (item) => String(item?.id || item?.conversation_id || "");
    const conversationMatch = listCandidates
      .find(Array.isArray)
      ?.find((item) => toConversationId(item) === String(targetConversationId));

    if (!conversationMatch) {
      return [];
    }

    return conversationMatch?.messages || conversationMatch?.logs || [];
  }, []);

  const fetchRecents = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setRecents([]);
      return;
    }

    setIsLoadingRecents(true);

    try {
      const response = await axios.get(CONVERSATIONS_API_ENDPOINT, {
        headers: getAuthHeaders(),
      });

      const rawConversations =
        response?.data?.conversations ||
        response?.data?.data ||
        response?.data ||
        [];

      const list = Array.isArray(rawConversations)
        ? rawConversations
        : [];

      setRecents(list);
    } catch (error) {
      setRecents([]);
    } finally {
      setIsLoadingRecents(false);
    }
  }, [getAuthHeaders]);

 const fetchConversationMessages = useCallback(
   async (nextConversationId) => {
     if (!nextConversationId) return;

     setIsLoadingConversation(true);

     try {
       // FIX: Inayos ang endpoints base sa Laravel standard pattern at sa 'Get conversation' route mo.
       // Dito natin tinanggal yung loop na nanghuhula ng query params at maling support routes.
       const requestOptions = [
         {
           url: `http://127.0.0.1:8000/api/conversations/${nextConversationId}`,
         },
         {
           url: `http://127.0.0.1:8000/api/conversation/${nextConversationId}`,
         },
       ];

       let rawMessages = [];

       for (const request of requestOptions) {
         try {
           const response = await axios.get(request.url, {
             headers: getAuthHeaders(),
           });

           const extracted = extractMessagesFromPayload(
             response?.data,
             nextConversationId,
           );

           if (Array.isArray(extracted) && extracted.length > 0) {
             rawMessages = extracted;
             break;
           }
         } catch (requestError) {
           // Itutuloy sa pangalawang URL variant kapag nag-404 yung una
         }
       }

       const mappedMessages = Array.isArray(rawMessages)
         ? rawMessages.map(mapApiMessage).filter((message) => message.text)
         : [];

       setMessages(mappedMessages);
     } catch (error) {
       setMessages([]);
     } finally {
       setIsLoadingConversation(false);
     }
   },
   [extractMessagesFromPayload, getAuthHeaders, mapApiMessage],
 );

  // Fixed the auto-login check
  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdminSession = localStorage.getItem("isAdmin") === "true";

    if (token) {
      setIsLoggedIn(true);
      setIsAdmin(isAdminSession);
      setAuthView(null); // Directly navigate to the chat room if a token is present

      if (!isAdminSession) {
        fetchRecents();
      }
    } else {
      setIsLoggedIn(false);
      setIsAdmin(false);
      setAuthView("login"); // Automatically redirect to the login view if no token is found
    }
  }, [fetchRecents]);

  const handleToggleMode = useCallback(() => {
    setIsOnlineMode((current) => !current);
  }, []);

  const handleToggleDemoPanel = useCallback(() => {
    setIsDemoPanelOpen((current) => !current);
  }, []);

  const handleStartLogin = useCallback(() => {
    setAuthView("login");
  }, []);

  const handleStartRegister = useCallback(() => {
    setAuthView("register");
  }, []);

  const handleLoginSuccess = useCallback((session = {}) => {
    const nextIsAdmin = Boolean(session?.isAdmin);

    setIsLoggedIn(true);
    setIsAdmin(nextIsAdmin);
    setAuthView(null);

    if (!nextIsAdmin) {
      fetchRecents();
    }
  }, [fetchRecents]);

  const handleRegisterSuccess = useCallback(() => {
    setIsLoggedIn(true);
    setIsAdmin(false);
    localStorage.setItem("isAdmin", "false");
    setAuthView(null);
    fetchRecents();
  }, [fetchRecents]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("isAdmin");
    setIsLoggedIn(false);
    setIsAdmin(false);
    setAuthView("login"); // Return to the login form upon logout
    setConversationId(null);
    conversationIdRef.current = null;
    setChatInput("");
    setMessages([]);
    setRecents([]);
  }, []);

  const handleNewChat = useCallback(() => {
    setConversationId(null);
    conversationIdRef.current = null;
    setMessages([]);
    setChatInput("");
  }, []);

  const handleSelectConversation = useCallback(
    async (selectedConversation) => {
      const selectedId =
        selectedConversation?.id || selectedConversation?.conversation_id || null;

      if (!selectedId || isLoadingConversation) {
        return;
      }

      setConversationId(selectedId);
      conversationIdRef.current = selectedId;
      await fetchConversationMessages(selectedId);
    },
    [fetchConversationMessages, isLoadingConversation],
  );

  const handleSendMessage = useCallback(async (overrideMessage = null) => {
    const sourceMessage =
      typeof overrideMessage === "string" ? overrideMessage : chatInput;
    const trimmed = sourceMessage.trim();

    if (!trimmed || isSending) return;

    setIsSending(true);
    setMessages((previousMessages) => [
      ...previousMessages,
      { id: Date.now(), sender: "user", text: trimmed },
    ]);
    setChatInput("");

    try {
      const token = localStorage.getItem("token");
      const currentConversationId = conversationIdRef.current;
      const payload = {
        message: trimmed,
        project: CHAT_PROJECT_NAME,
        conversation_id: currentConversationId ?? null,
      };

      console.log("Payload sent:", payload);

      const response = await axios.post(CHAT_API_ENDPOINT, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });

      const assistantReply =
        response?.data?.reply || "Sorry, the assistant did not return a reply.";
      const nextConversationId = response?.data?.conversation_id || null;

      if (nextConversationId) {
        conversationIdRef.current = nextConversationId;
        setConversationId(nextConversationId);
        fetchRecents();
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          id: Date.now() + 1,
          sender: "assistant",
          text: assistantReply,
        },
      ]);
    } catch (error) {
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          id: Date.now() + 1,
          sender: "assistant",
          text:
            error.response?.data?.message ||
            "Sorry, I could not reach the support service right now.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }, [chatInput, fetchRecents, isSending]);

  const showChatSession = conversationId !== null || messages.length > 0;
  const showLanding = isLoggedIn && !authView && !showChatSession;
  const shouldShowSidebar = isOnlineMode && isLoggedIn && !authView;

  if (isLoggedIn && isAdmin) {
    return (
      <AdminDashboard
        token={localStorage.getItem("token") || ""}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="chatbot-floating-shell" aria-live="polite">
      <div className={`chatbot-container ${shouldShowSidebar ? "has-sidebar" : "no-sidebar"}`}>
        <ChatbotHeader
          isDemoPanelOpen={isDemoPanelOpen}
          isOnlineMode={isOnlineMode}
          isLoggedIn={isLoggedIn}
          onToggleDemoPanel={handleToggleDemoPanel}
          onToggleMode={handleToggleMode}
          onLogout={handleLogout}
        />

        {shouldShowSidebar && (
          <aside className="chatbot-recents-sidebar">
            <button
              type="button"
              className="new-chat-button"
              onClick={handleNewChat}
            >
              New Chat
            </button>

            <div className="recents-list-shell">
              {isLoadingRecents ? (
                <p className="recents-empty-state">Loading recents...</p>
              ) : recents.length === 0 ? (
                <p className="recents-empty-state">No recent conversations yet.</p>
              ) : (
                <ul className="recents-list" role="list">
                  {recents.map((conversation, index) => {
                    const itemId =
                      conversation?.id || conversation?.conversation_id || index;
                    const itemTitle =
                      conversation?.title ||
                      conversation?.name ||
                      conversation?.subject ||
                      `Conversation ${index + 1}`;
                    const isActive =
                      Number(itemId) === Number(conversationId);

                    return (
                      <li key={itemId} className="recents-item">
                        <button
                          type="button"
                          className={`recents-button ${isActive ? "is-active" : ""}`}
                          onClick={() => handleSelectConversation(conversation)}
                        >
                          {itemTitle}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        )}

        <div className="chatbot-content-panel">
          <main className="chatbot-body">
            {!isOnlineMode ? (
              <div className="ticket-form-shell">
                <TicketForm />
              </div>
            ) : authView === "login" ? (
              <ChatbotLoginForm
                onLoginSuccess={handleLoginSuccess}
                onSwitchToRegister={handleStartRegister}
              />
            ) : authView === "register" ? (
              <ChatbotRegisterForm
                onRegisterSuccess={handleRegisterSuccess}
                onSwitchToLogin={handleStartLogin}
              />
            ) : isLoadingConversation ? (
              <p className="chat-loading-state">Loading conversation...</p>
            ) : showLanding ? (
              <section className="chatbot-empty-state">
                <h3 className="empty-state-heading">Where should we start?</h3>

                <div className="empty-state-input-row">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    className="chat-input"
                    placeholder="Ask anything..."
                    disabled={isSending}
                  />
                  <button
                    type="button"
                    className="send-button"
                    onClick={() => handleSendMessage()}
                    disabled={isSending || !chatInput.trim()}
                  >
                    {isSending ? "Sending..." : "Send"}
                  </button>
                </div>

                <div className="suggestions-list" role="list">
                  {STARTER_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="suggestion-item"
                      onClick={() => handleSendMessage(suggestion)}
                      disabled={isSending}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              <ChatbotMessages messages={messages} />
            )}
          </main>
        </div>

        {/* Only display the footer when in online mode AND the user has finished logging in */}
        {isOnlineMode && isLoggedIn && !authView && showChatSession && (
          <ChatbotFooter
            chatInput={chatInput}
            isLoggedIn={isLoggedIn}
            isSending={isSending}
            authView={authView}
            onChatInputChange={(value) => setChatInput(value)}
            onSendMessage={handleSendMessage}
            onStartLogin={handleStartLogin}
            onStartRegister={handleStartRegister}
          />
        )}
      </div>
    </div>
  );
};

export default ChatbotWidget;
