import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

const emptyForm = {
  title: "",
  version: "",
  description: "",
  status: "planned",
  releaseDate: "",
};

function Dashboard({ token, user, onLogout }) {
  const [releases, setReleases] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const isAdmin = user.role === "admin";

  const loadReleases = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await api.getReleases(token, { search, status });
      setReleases(result.releases || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, search, status]);

  useEffect(() => {
    loadReleases();
  }, [loadReleases]);

  function openCreateForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setNotice("");
  }

  function openEditForm(release) {
    setForm({
      title: release.title,
      version: release.version,
      description: release.description,
      status: release.status,
      releaseDate: new Date(release.releaseDate).toISOString().slice(0, 10),
    });
    setEditingId(release._id);
    setShowForm(true);
    setNotice("");
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      if (editingId) {
        await api.updateRelease(token, editingId, form);
        setNotice("Release updated successfully.");
      } else {
        await api.createRelease(token, form);
        setNotice("Release created successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadReleases();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(release) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${release.title}"?`,
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      await api.deleteRelease(token, release._id);
      setNotice("Release deleted successfully.");
      await loadReleases();
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const counts = {
    total: releases.length,
    planned: releases.filter((item) => item.status === "planned").length,
    progress: releases.filter((item) => item.status === "in-progress").length,
    released: releases.filter((item) => item.status === "released").length,
  };

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <a className="brand" href="/">
          <span className="brand-mark">R</span>
          ReleaseRadar
        </a>

        <div className="account-area">
          <div className="account-info">
            <span className="account-email">{user.email}</span>
            <span className={`role-badge ${user.role}`}>{user.role}</span>
          </div>
          <button className="logout-button" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">RELEASE INTELLIGENCE</p>
            <h1>Your releases, in focus.</h1>
            <p className="page-description">
              Track upcoming launches and follow every release in one place.
            </p>
          </div>

          {isAdmin && (
            <button className="primary-button create-button" onClick={openCreateForm}>
              + New release
            </button>
          )}
        </div>

        <section className="stats-grid" aria-label="Release summary">
          <article className="stat-card">
            <span>Total releases</span>
            <strong>{counts.total}</strong>
          </article>
          <article className="stat-card">
            <span>Planned</span>
            <strong>{counts.planned}</strong>
          </article>
          <article className="stat-card">
            <span>In progress</span>
            <strong>{counts.progress}</strong>
          </article>
          <article className="stat-card">
            <span>Released</span>
            <strong>{counts.released}</strong>
          </article>
        </section>

        {notice && <p className="success-message" role="status">{notice}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}

        <section className="release-section">
          <div className="section-heading">
            <div>
              <h2>Release overview</h2>
              <p>Browse and track your product releases.</p>
            </div>
            <button className="refresh-button" onClick={loadReleases}>
              Refresh
            </button>
          </div>

          <div className="filters">
            <input
              type="search"
              placeholder="Search by title or version..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search releases"
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="planned">Planned</option>
              <option value="in-progress">In progress</option>
              <option value="released">Released</option>
            </select>
          </div>

          {loading ? (
            <div className="empty-state">Loading releases...</div>
          ) : releases.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">◷</span>
              <h3>No releases found</h3>
              <p>
                {search || status
                  ? "Try changing your search or filter."
                  : "Your releases will appear here once they are created."}
              </p>
              {isAdmin && !search && !status && (
                <button className="primary-button" onClick={openCreateForm}>
                  Create your first release
                </button>
              )}
            </div>
          ) : (
            <div className="release-list">
              {releases.map((release) => (
                <article className="release-card" key={release._id}>
                  <div className="release-main">
                    <div className="release-title-row">
                      <h3>{release.title}</h3>
                      <span className="version-tag">v{release.version}</span>
                    </div>
                    <p className="release-description">{release.description}</p>
                    <div className="release-meta">
                      <span>Release date: {formatDate(release.releaseDate)}</span>
                      <span className={`status-badge ${release.status}`}>
                        {release.status.replace("-", " ")}
                      </span>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="release-actions">
                      <button
                        className="edit-button"
                        onClick={() => openEditForm(release)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-button"
                        onClick={() => handleDelete(release)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      {showForm && (
        <div className="modal-backdrop">
          <section
            className="release-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="release-form-title"
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">RELEASE MANAGEMENT</p>
                <h2 id="release-form-title">
                  {editingId ? "Edit release" : "Create release"}
                </h2>
              </div>
              <button
                className="close-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="release-form">
              <label htmlFor="release-title">Release title</label>
              <input
                id="release-title"
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                minLength={3}
                maxLength={120}
                required
              />

              <label htmlFor="release-version">Version</label>
              <input
                id="release-version"
                placeholder="e.g. 1.0.0"
                value={form.version}
                onChange={(event) =>
                  setForm({ ...form, version: event.target.value })
                }
                maxLength={30}
                required
              />

              <label htmlFor="release-description">Description</label>
              <textarea
                id="release-description"
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                maxLength={2000}
                rows={4}
                required
              />

              <div className="form-row">
                <div>
                  <label htmlFor="release-status">Status</label>
                  <select
                    id="release-status"
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value })
                    }
                  >
                    <option value="planned">Planned</option>
                    <option value="in-progress">In progress</option>
                    <option value="released">Released</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="release-date">Release date</label>
                  <input
                    id="release-date"
                    type="date"
                    value={form.releaseDate}
                    onChange={(event) =>
                      setForm({ ...form, releaseDate: event.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Create release"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default Dashboard;