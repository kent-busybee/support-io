import ChatbotAuthControls from "./ChatbotAuthControls";

const ChatbotFooter = ({
  chatInput,
  isLoggedIn,
  isSending,
  authView,
  onChatInputChange,
  onSendMessage,
  onStartLogin,
  onStartRegister,
  onLoginSuccess,
  onRegisterSuccess,
}) => {
  // Disable fields only when the user is not logged in or a message is being sent
  const isInputDisabled = !isLoggedIn || isSending;

  return (
    <footer className="chatbot-footer">
      <div className="chatbot-input-row">
        <input
          type="text"
          value={chatInput}
          onChange={(event) => onChatInputChange(event.target.value)}
          placeholder={
            isInputDisabled
              ? isSending
                ? "Sending..."
                : "Please login to send a message..."
              : "Send a message..."
          }
          className="chat-input"
          disabled={isInputDisabled}
        />
        <button
          type="button"
          className="send-button"
          onClick={onSendMessage}
          disabled={isInputDisabled || !chatInput.trim()}
        >
          {isSending ? "Sending..." : "Send"}
        </button>
      </div>

      {/* Render authentication controls only if the user is logged out and no auth view is active */}
      {!isLoggedIn && !authView && (
        <ChatbotAuthControls
          onLogin={onStartLogin}
          onRegister={onStartRegister}
        />
      )}
    </footer>
  );
};

export default ChatbotFooter;
