import { useState } from "react";
import apiClient from "../api/axios.js";

function AddMonitorForm({ onMonitorAdded }) {
  const [formData, setFormData] = useState({ name: "", url: "" });
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await apiClient.post("/monitors", formData);
      onMonitorAdded(response.data.newMonitor);
      setFormData({ name: "", url: "" });
    } catch (error) {
      if (error.response?.status === 400) {
        setErrorMsg(error.response.data?.message || "Invalid input.");
      } else {
        setErrorMsg("Something went wrong. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="rounded-lg border p-5 mb-6"
      style={{ backgroundColor: "#11121C", borderColor: "#23253A" }}
    >
      {errorMsg && (
        <p className="mb-3 text-sm text-red-400">{errorMsg}</p>
      )}
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex flex-col gap-1 flex-1">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
              Monitor name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Billing Service"
              required
              className="min-h-[40px] rounded px-3 py-2 text-sm text-slate-100 placeholder-slate-600 border focus:outline-none focus:ring-2 focus:ring-[#C8FF3D] focus:border-transparent transition"
              style={{ backgroundColor: "#07080F", borderColor: "#23253A" }}
            />
          </div>
          <div className="flex flex-col gap-1 flex-1">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">
              Website URL
            </label>
            <input
              type="text"
              name="url"
              value={formData.url}
              onChange={handleChange}
              placeholder="https://example.com"
              required
              className="min-h-[40px] rounded px-3 py-2 text-sm text-slate-100 placeholder-slate-600 border focus:outline-none focus:ring-2 focus:ring-[#C8FF3D] focus:border-transparent transition"
              style={{ backgroundColor: "#07080F", borderColor: "#23253A" }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[40px] px-5 py-2 text-sm font-semibold rounded text-black disabled:opacity-60 transition-opacity focus:outline-none focus:ring-2 focus:ring-[#C8FF3D] focus:ring-offset-2 focus:ring-offset-[#11121C]"
            style={{ backgroundColor: "#C8FF3D" }}
          >
            {loading ? "Adding..." : "Add monitor"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddMonitorForm;
