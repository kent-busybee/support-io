import React from 'react';

const ChatbotHeader = ({ isLoggedIn, onLogout }) => {
  return (
    <header className="chatbot-toolbar">
      <div>
        <p className="chatbot-label">Chat with Us</p>
        <h2 className="chatbot-heading">MBB AI Chatbot</h2>
      </div>

      {isLoggedIn ? (
        <button type="button" className="logout-button" onClick={onLogout}>
          Logout
        </button>
      ) : null}
    </header>
  );
};

export default ChatbotHeader;
