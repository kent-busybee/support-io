import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

const AI_PROVIDERS_API_ENDPOINT = "http://127.0.0.1:8000/api/ai-providers";

const INITIAL_FORM_STATE = {
  id: null,
  name: "",
  provider: "",
  api_key: "",
  model: "",
  base_url: "",
};

const toBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return ["1", "true", "active", "yes"].includes(normalized);
  }

  return false;
};

const normalizeProvidersPayload = (payload) => {
  const candidates = [
    payload?.providers,
    payload?.data?.providers,
    payload?.data,
    payload,
  ];

  const rawList = candidates.find(Array.isArray);
  return Array.isArray(rawList) ? rawList : [];
};

const AdminProvidersList = ({ token }) => {
  const [providers, setProviders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);

  const authHeaders = useMemo(() => {
    return {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };
  }, [token]);

  const fetchProviders = useCallback(async () => {
    if (!token) {
      setProviders([]);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await axios.get(AI_PROVIDERS_API_ENDPOINT, {
        headers: authHeaders,
      });

      setProviders(normalizeProvidersPayload(response?.data));
    } catch (requestError) {
      setProviders([]);
      setError(requestError.response?.data?.message || "Could not load AI providers.");
    } finally {
      setIsLoading(false);
    }
  }, [authHeaders, token]);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const setSuccessState = (message) => {
    setStatusMessage(message);
    setError("");
  };

  const setErrorState = (requestError, fallbackMessage) => {
    setStatusMessage("");
    setError(requestError.response?.data?.message || fallbackMessage);
  };

  const resetForm = () => {
    setFormState(INITIAL_FORM_STATE);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((previousState) => ({
      ...previousState,
      [name]: value,
    }));
  };

  const handleEdit = (provider) => {
    setFormState({
      id: provider?.id || null,
      name: provider?.name || "",
      provider: provider?.provider || "",
      api_key: provider?.api_key || "",
      model: provider?.model || "",
      base_url: provider?.base_url || provider?.baseUrl || "",
    });
    setStatusMessage("");
    setError("");
  };

  const handleActivate = async (providerId) => {
    if (!providerId || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await axios.post(`${AI_PROVIDERS_API_ENDPOINT}/${providerId}/activate`, {}, {
        headers: authHeaders,
      });
      setSuccessState("Provider activated successfully.");
      await fetchProviders();
    } catch (requestError) {
      setErrorState(requestError, "Unable to activate provider.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (providerId) => {
    if (!providerId || isSubmitting) return;

    const shouldDelete = window.confirm("Delete this provider permanently?");
    if (!shouldDelete) return;

    setIsSubmitting(true);
    try {
      await axios.delete(`${AI_PROVIDERS_API_ENDPOINT}/${providerId}`, {
        headers: authHeaders,
      });
      setSuccessState("Provider deleted.");
      if (Number(formState.id) === Number(providerId)) {
        resetForm();
      }
      await fetchProviders();
    } catch (requestError) {
      setErrorState(requestError, "Unable to delete provider.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const payload = {
      name: formState.name.trim(),
      provider: formState.provider.trim(),
      api_key: formState.api_key.trim(),
      model: formState.model.trim(),
      base_url: formState.base_url.trim(),
    };

    if (!payload.name || !payload.provider || !payload.api_key || !payload.model) {
      setError("Please fill out Name, Provider, API Key, and Model.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (formState.id) {
        await axios.put(`${AI_PROVIDERS_API_ENDPOINT}/${formState.id}`, payload, {
          headers: authHeaders,
        });
        setSuccessState("Provider updated.");
      } else {
        await axios.post(AI_PROVIDERS_API_ENDPOINT, payload, {
          headers: authHeaders,
        });
        setSuccessState("Provider created.");
      }

      resetForm();
      await fetchProviders();
    } catch (requestError) {
      setErrorState(requestError, "Unable to save provider.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="admin-providers-view">
      <header className="admin-view-header">
        <h2 className="admin-view-title">AI Providers</h2>
        <p className="admin-view-subtitle">Manage model providers and switch active runtime instantly.</p>
      </header>

      <form className="admin-provider-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          value={formState.name}
          onChange={handleChange}
          placeholder="Name"
        />
        <input
          type="text"
          name="provider"
          value={formState.provider}
          onChange={handleChange}
          placeholder="Provider"
        />
        <input
          type="text"
          name="api_key"
          value={formState.api_key}
          onChange={handleChange}
          placeholder="API Key"
        />
        <input
          type="text"
          name="model"
          value={formState.model}
          onChange={handleChange}
          placeholder="Model"
        />
        <input
          type="text"
          name="base_url"
          value={formState.base_url}
          onChange={handleChange}
          placeholder="Base URL"
        />
        <div className="admin-provider-form-actions">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : formState.id ? "Update Provider" : "Add Provider"}
          </button>
          {formState.id && (
            <button
              type="button"
              className="ghost"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {error && <p className="admin-feedback error">{error}</p>}
      {statusMessage && <p className="admin-feedback success">{statusMessage}</p>}

      <div className="admin-table-shell">
        {isLoading ? (
          <p className="admin-loading-text">Loading providers...</p>
        ) : (
          <table className="admin-providers-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Provider</th>
                <th>Model</th>
                <th>Base URL</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {providers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="admin-empty-state">
                    No providers found.
                  </td>
                </tr>
              ) : (
                providers.map((provider, index) => {
                  const providerId = provider?.id || provider?.provider_id || index;
                  const isActive = toBoolean(provider?.is_active ?? provider?.active);

                  return (
                    <tr key={providerId}>
                      <td>{provider?.name || "-"}</td>
                      <td>{provider?.provider || "-"}</td>
                      <td>{provider?.model || "-"}</td>
                      <td>{provider?.base_url || provider?.baseUrl || "-"}</td>
                      <td>
                        <span className={`status-pill ${isActive ? "active" : "inactive"}`}>
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            onClick={() => handleActivate(provider?.id)}
                            disabled={isSubmitting || isActive}
                          >
                            Activate
                          </button>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => handleEdit(provider)}
                            disabled={isSubmitting}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => handleDelete(provider?.id)}
                            disabled={isSubmitting}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};

export default AdminProvidersList;
