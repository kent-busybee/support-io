import { useState } from "react";
import axios from "axios";

const LOGIN_API_ENDPOINT = "http://127.0.0.1:8000/api/login";

const extractApiToken = (responseData) => {
  const candidates = [
    responseData?.token,
    responseData?.access_token,
    responseData?.authorisation?.token,
    responseData?.authorization?.token,
    responseData?.data?.token,
    responseData?.data?.access_token,
    responseData?.data?.authorisation?.token,
    responseData?.data?.authorization?.token,
  ];

  return (
    candidates.find(
      (candidate) => typeof candidate === "string" && candidate.trim(),
    ) || ""
  );
};

const hasAdminRole = (value) => {
  if (typeof value !== "string") return false;

  const normalized = value.trim().toLowerCase();
  return ["admin", "administrator", "superadmin", "super_admin"].includes(normalized);
};

const extractIsAdmin = (responseData) => {
  const booleanCandidates = [
    responseData?.is_admin,
    responseData?.admin,
    responseData?.user?.is_admin,
    responseData?.data?.is_admin,
    responseData?.data?.admin,
    responseData?.data?.user?.is_admin,
  ];

  if (booleanCandidates.some((value) => value === true || value === 1 || value === "1")) {
    return true;
  }

  const roleCandidates = [
    responseData?.role,
    responseData?.user?.role,
    responseData?.data?.role,
    responseData?.data?.user?.role,
  ];

  return roleCandidates.some(hasAdminRole);
};

const ChatbotLoginForm = ({ onLoginSuccess, onSwitchToRegister }) => {
  const [referenceNo, setReferenceNo] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!referenceNo.trim()) {
      setError("Please enter your reference number.");
      return;
    }

    setError("");

    try {
      const response = await axios.post(LOGIN_API_ENDPOINT, {
        reference_no: referenceNo,
      });

      const apiToken = extractApiToken(response?.data);

      if (!apiToken || apiToken === referenceNo) {
        setError("Login succeeded, but no API token was returned.");
        return;
      }

      const isAdminCredential = referenceNo.trim().toLowerCase() === "admin";
      const isAdminUser = isAdminCredential || extractIsAdmin(response?.data);

      localStorage.setItem("token", apiToken);
      localStorage.setItem("isAdmin", isAdminUser ? "true" : "false");
      onLoginSuccess({ isAdmin: isAdminUser });
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          "Login failed. Please verify your reference number.",
      );
    }
  };

  return (
    <div className="auth-form-shell">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-form-row">
          <h2 className="auth-form-register-title">Login</h2>
          <label className="auth-form-label" htmlFor="chatbot-login-reference">
            Reference Number
          </label>
          <input
            id="chatbot-login-reference"
            className="auth-form-input"
            value={referenceNo}
            onChange={(event) => setReferenceNo(event.target.value)}
            placeholder="Paste your reference number"
            autoComplete="off"
          />
        </div>

        {error && <p className="auth-error-text">{error}</p>}

        <button type="submit" className="auth-form-button">
          Unlock Chatbot
        </button>
      </form>

      <p className="auth-form-switch">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          className="auth-inline-button"
          onClick={onSwitchToRegister}
        >
          Register
        </button>
      </p>
    </div>
  );
};

export default ChatbotLoginForm;
