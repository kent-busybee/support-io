const ChatbotMessages = ({ messages }) => {
  return (
    <div className="chatbot-messages">

      {messages.map((message) => (
        <div
          key={message.id}
          className={`message ${message.sender === 'assistant' ? 'message-assistant' : 'message-user'}`}
        >
          <span>{message.text}</span>
        </div>
      ))}
    </div>
  );
};

export default ChatbotMessages;
