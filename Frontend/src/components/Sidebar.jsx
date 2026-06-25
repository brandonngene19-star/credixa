import {
  FaHome,
  FaExchangeAlt,
  FaWallet,
  FaCog,
  FaBell
} from "react-icons/fa";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const links = [
    { to: "/dashboard", icon: FaHome, label: "Dashboard" },
    { to: "/transactions", icon: FaExchangeAlt, label: "Transactions" },
    { to: "/accounts", icon: FaWallet, label: "Accounts" },
    { to: "/notifications", icon: FaBell, label: "Notifications" },
    { to: "/settings", icon: FaCog, label: "Settings" },
  ];

  return (
    <aside className="sticky top-0 hidden h-screen w-72 shrink-0 bg-slate-950 p-5 text-white md:block">
      <div className="flex h-full flex-col rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <div className="mb-10 flex items-center gap-3 px-2 pt-2">
          <div className="relative h-11 w-11">
            <div className="absolute inset-0 rounded-full border-[10px] border-[#1976ff]" />
            <div className="absolute right-0 top-1/2 h-6 w-6 -translate-y-1/2 rounded-l-full bg-slate-950" />
            <div className="absolute bottom-0 left-1.5 h-3.5 w-3.5 rounded-full bg-cyan-300" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-normal">Credixa</h1>
            <p className="text-xs font-semibold text-slate-400">Secure banking</p>
          </div>
        </div>

        <nav className="space-y-2">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex h-12 items-center gap-3 rounded-lg px-4 text-sm font-bold transition ${
                  isActive
                    ? "bg-[#075dea] text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-400 hover:bg-white/8 hover:text-white"
                }`
              }
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
      </nav>

        <div className="mt-auto rounded-xl bg-[#075dea] p-4">
          <p className="text-sm font-black">Need help?</p>
          <p className="mt-2 text-xs font-medium leading-5 text-blue-100">
            Review your transactions and account activity before sending funds.
          </p>
        </div>
      </div>
    </aside>
  );
}
