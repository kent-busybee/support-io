import { useState } from "react";
import axios from "axios";

const REGISTER_ENDPOINT = "http://127.0.0.1:8000/api/register";

const ChatbotRegisterForm = ({ onRegisterSuccess, onSwitchToLogin }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please enter name, email, and password.");
      return;
    }

    setError("");
    setReferenceNo("");
    setIsLoading(true);

    try {
      const response = await axios.post(REGISTER_ENDPOINT, {
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
      });

      const nextReferenceNo = response?.data?.reference_no || "";

      if (!nextReferenceNo) {
        setError("Registration succeeded, but no reference number was returned.");
        return;
      }

      setReferenceNo(nextReferenceNo);
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-form-shell">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-form-row">
          <h2 className="auth-form-register-title">Register</h2>
          <label className="auth-form-label" htmlFor="chatbot-register-name">
            Name
          </label>
          <input
            id="chatbot-register-name"
            className="auth-form-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            autoComplete="name"
            disabled={isLoading}
          />
        </div>

        <div className="auth-form-row">
          <label className="auth-form-label" htmlFor="chatbot-register-email">
            Email
          </label>
          <input
            id="chatbot-register-email"
            className="auth-form-input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="user@example.com"
            autoComplete="email"
            disabled={isLoading}
          />
        </div>

        <div className="auth-form-row">
          <label
            className="auth-form-label"
            htmlFor="chatbot-register-password"
          >
            Password
          </label>
          <input
            id="chatbot-register-password"
            type="password"
            className="auth-form-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="password"
            autoComplete="new-password"
            disabled={isLoading}
          />
        </div>

        {error && <p className="auth-error-text">{error}</p>}

        {referenceNo && (
          <p className="auth-error-text">
            Your Login Code: {referenceNo}
          </p>
        )}

        <button type="submit" className="auth-form-button" disabled={isLoading}>
          {isLoading ? "Submitting..." : "Submit"}
        </button>
      </form>

      <p className="auth-form-switch">
        Already have an account?{" "}
        <button
          type="button"
          className="auth-inline-button"
          onClick={onSwitchToLogin}
        >
          Login
        </button>
      </p>
    </div>
  );
};

export default ChatbotRegisterForm;
