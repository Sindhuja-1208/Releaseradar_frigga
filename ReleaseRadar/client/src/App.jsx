import { useEffect, useState } from "react";
import Auth from "./Auth";
import Dashboard from "./Dashboard";
import { api } from "./api";
import "./App.css";

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("releaseradar_token"),
  );
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;

    async function loadUser() {
      try {
        const result = await api.me(token);

        if (active) {
          setUser(result.user);
        }
      } catch {
        localStorage.removeItem("releaseradar_token");

        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [token]);

  function handleAuthenticated(newToken) {
    localStorage.setItem("releaseradar_token", newToken);
    setLoading(true);
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem("releaseradar_token");
    setToken(null);
    setUser(null);
  }

  if (loading) {
    return (
      <main className="loading-screen">
        <span className="brand-mark">R</span>
        <p>Loading ReleaseRadar...</p>
      </main>
    );
  }

  if (!token || !user) {
    return <Auth onAuthenticated={handleAuthenticated} />;
  }

  return (
    <Dashboard
      token={token}
      user={user}
      onLogout={handleLogout}
    />
  );
}

export default App;