import apiClient from "../api/axios.js";

export default function TopBar({ user, onLogout }) {
  const handleLogout = async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      console.error("Logout request failed:", error.message);
    } finally {
      onLogout();
    }
  };

  return (
    <header
      className="flex items-center justify-between px-6 py-3 border-b"
      style={{ backgroundColor: "#11121C", borderColor: "#23253A" }}
    >
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold tracking-wide text-white">PulsePing</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-slate-400">{user.fullName}</span>
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[40px] px-4 text-sm font-medium text-slate-200 rounded border border-slate-500 hover:border-slate-300 hover:text-white active:opacity-75 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
