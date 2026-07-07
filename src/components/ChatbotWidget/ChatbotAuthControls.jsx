const ChatbotAuthControls = ({ onLogin, onRegister }) => {
  return (
    <div className="chatbot-auth-controls">
      <p className="auth-prompt">
        Don&apos;t have an account?{' '}
        <button type="button" className="auth-inline-button" onClick={onRegister}>
          Register
        </button>
      </p>
      <p className="auth-prompt">
        Already have an account?{' '}
        <button type="button" className="auth-inline-button" onClick={onLogin}>
          Login
        </button>
      </p>
    </div>
  );
};

export default ChatbotAuthControls;
