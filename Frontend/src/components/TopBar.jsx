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
    <header className="flex items-center justify-between px-6 py-3 bg-gray-900 text-white shadow-md">
      <span className="text-xl font-bold tracking-wide">PulsePing</span>
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-300">{user.fullName}</span>
        <button
          type="button"
          onClick={handleLogout}
          className="px-3 py-1.5 text-sm font-medium rounded bg-red-600 hover:bg-red-700 active:bg-red-800 transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
