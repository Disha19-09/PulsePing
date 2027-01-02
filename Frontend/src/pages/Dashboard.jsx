import { useEffect, useState } from "react";
import AddMonitorForm from "./AddMonitorForm.jsx";
import apiClient from "../api/axios.js";

function StatusPill({ monitor }) {
  if (!monitor.tobeMonitored) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-900/40 text-amber-400 border border-amber-700/50">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Paused
      </span>
    );
  }
  const status = monitor.currentStatus;
  if (status === "up") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-green-900/40 text-green-400 border border-green-700/50">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
        Up
      </span>
    );
  }
  if (status === "down") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-red-900/40 text-red-400 border border-red-700/50">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        Down
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
      Unchecked
    </span>
  );
}

export default function Dashboard({ handleSessionExpired }) {
  const [monitors, setMonitors] = useState([]);
  const [loadingMonitors, setLoadingMonitors] = useState(true);
  const [monitorsError, setMonitorsError] = useState(null);
  const [toggleError, setToggleError] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const handleMonitorAdded = (newMonitor) => {
    setDeleteError("");
    setToggleError("");
    setMonitors((prev) => [...prev, newMonitor]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this monitor?")) {
      return;
    }
    setDeleteError("");
    setDeletingId(id);
    try {
      await apiClient.delete(`/monitors/${id}`);
      setMonitors((prev) => prev.filter((monitor) => monitor._id !== id));
    } catch (error) {
      const status = error.response?.status;
      if (status === 401) {
        handleSessionExpired();
        return;
      }
      if (!status || status >= 500) {
        setDeleteError("Unable to delete the monitor right now. Please try again later.");
      } else {
        setDeleteError(error.response?.data?.message || "Failed to delete monitor. Please try again.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggle = async (id) => {
    setToggleError("");
    setTogglingId(id);
    try {
      const response = await apiClient.patch(`/monitors/${id}/toggle`);
      setMonitors((prev) =>
        prev.map((m) => (m._id === id ? response.data.monitor : m))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleSessionExpired();
      } else if (!err.response || err.response.status >= 500) {
        setToggleError("Unable to update monitor status right now. Please try again.");
      } else {
        setToggleError(err.response.data?.message || "Failed to toggle monitor.");
      }
    } finally {
      setTogglingId(null);
    }
  };

  const fetchMonitors = async () => {
    setLoadingMonitors(true);
    setMonitorsError(null);
    try {
      const response = await apiClient.get("/monitors");
      setMonitors(response.data.monitors);
    } catch (err) {
      console.error("Failed to fetch monitors:", err);
      if (err.response?.status === 401) {
        handleSessionExpired();
        return;
      }
      setMonitorsError("Could not load your monitors. Please try again.");
    } finally {
      setLoadingMonitors(false);
    }
  };

  useEffect(() => {
    fetchMonitors();
  }, []);

  if (loadingMonitors) {
    return (
      <div className="flex items-center justify-center h-48">
        <p className="text-slate-400 text-sm">Loading monitors...</p>
      </div>
    );
  }

  if (monitorsError) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-3">
        <p className="text-slate-400 text-sm">{monitorsError}</p>
        <button
          type="button"
          onClick={fetchMonitors}
          className="min-h-[40px] px-4 text-sm font-medium text-slate-200 rounded border border-slate-600 hover:border-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Monitors</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track website uptime and current check status across your endpoints.
        </p>
      </div>

      <AddMonitorForm onMonitorAdded={handleMonitorAdded} />

      {deleteError && (
        <p className="mb-3 text-sm text-red-400">{deleteError}</p>
      )}
      {toggleError && (
        <p className="mb-3 text-sm text-red-400">{toggleError}</p>
      )}

      <div
        className="rounded-lg border overflow-hidden"
        style={{ backgroundColor: "#11121C", borderColor: "#23253A" }}
      >
        {/* Card header */}
        <div
          className="flex items-center justify-between px-5 py-3 border-b"
          style={{ borderColor: "#23253A" }}
        >
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            Endpoints
          </span>
          <span className="text-xs text-slate-500">
            {monitors.length} {monitors.length === 1 ? "monitor" : "monitors"}
          </span>
        </div>

        {monitors.length === 0 ? (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            No monitors yet. Add one above.
          </p>
        ) : (
          <ul>
            {monitors.map((monitor, index) => {
              const isRowBusy =
                togglingId === monitor._id || deletingId === monitor._id;
              const isLast = index === monitors.length - 1;

              return (
                <li
                  key={monitor._id}
                  className={`flex items-center gap-4 px-5 py-3 ${!isLast ? "border-b" : ""}`}
                  style={{ borderColor: "#23253A" }}
                >
                  {/* Status pill */}
                  <div className="w-24 shrink-0">
                    <StatusPill monitor={monitor} />
                  </div>

                  {/* Name + URL */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {monitor.name}
                    </p>
                    <p className="text-xs text-slate-500 font-mono truncate mt-0.5">
                      {monitor.url}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggle(monitor._id)}
                      disabled={isRowBusy}
                      className="min-h-[40px] px-3 text-sm text-slate-400 hover:text-slate-100 disabled:opacity-40 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 rounded"
                    >
                      {togglingId === monitor._id
                        ? monitor.tobeMonitored
                          ? "Pausing..."
                          : "Resuming..."
                        : monitor.tobeMonitored
                        ? "Pause"
                        : "Resume"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(monitor._id)}
                      disabled={isRowBusy}
                      className="min-h-[40px] px-3 text-sm text-red-500 hover:text-red-400 disabled:opacity-40 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 rounded"
                    >
                      {deletingId === monitor._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
