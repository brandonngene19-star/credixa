import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Topbar() {
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());

  const { token, logout } = useContext(AuthContext);
  const [username, setUsername] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    async function loadProfile() {
      if (!token) {
        setUsername(null);
        return;
      }

      try {
        const res = await api.get("/users/profile/");
        if (mounted) setUsername(res.data?.username || res.data?.name || null);
      } catch (err) {
        console.debug("Failed to load profile in Topbar:", err);
      }
    }

    loadProfile();
    window.addEventListener("profile:updated", loadProfile);

    return () => {
      mounted = false;
      window.removeEventListener("profile:updated", loadProfile);
    };
  }, [token]);

  function handleSignOut() {
    logout();
    navigate("/");
  }

  const initial = username ? username.charAt(0).toUpperCase() : "C";

  return (
    <header className="flex flex-col gap-4 rounded-xl border border-white/80 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-bold text-[#075dea] dark:text-blue-300">{today}</p>

        <h1 className="mt-1 text-3xl font-black tracking-normal text-slate-950 dark:text-white">
          Dashboard
        </h1>

        <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
          Track balances, transfers, and activity from one secure place.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <NotificationBell />
        <ThemeToggle />

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {username ? `Hi, ${username}` : "Welcome"}
            </p>
            <button
              onClick={handleSignOut}
              className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400"
            >
              Sign out
            </button>
          </div>

          <div className="grid h-11 w-11 place-items-center rounded-lg bg-[#075dea] text-sm font-black text-white shadow-lg shadow-blue-200 dark:shadow-none">
            {initial}
          </div>
        </div>
      </div>
    </header>
  );
}
