import { useContext, useState } from "react";
import { FaPlusCircle } from "react-icons/fa";

import { NotificationContext } from "../context/NotificationContext";
import { showToast } from "../services/toast";

export default function DepositForm({ account, onDeposit }) {
  const { fetchNotifications, fetchUnreadCount } = useContext(NotificationContext);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!account?.account_number) {
      showToast("No account is available for deposit.", "error");
      return;
    }

    setLoading(true);

    try {
      const result = await onDeposit({
        account_number: account.account_number,
        amount,
      });

      if (result?.success) {
        showToast(`$${amount} has been added to your account.`, "success");
        setAmount("");
        fetchUnreadCount();
        fetchNotifications();
      } else {
        showToast(result?.error || "Deposit failed. Please try again.", "error");
      }
    } catch {
      showToast("An error occurred. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-white/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <FaPlusCircle />
        </div>
        <div>
          <p className="text-sm font-bold text-emerald-600 dark:text-emerald-300">
            Quick action
          </p>
          <h2 className="text-2xl font-black tracking-normal text-slate-950 dark:text-white">
            Deposit
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={account?.account_number || ""}
          placeholder="Account Number"
          readOnly
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={amount}
          min="0"
          step="0.01"
          onChange={(event) => setAmount(event.target.value)}
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
        />

        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-lg bg-emerald-600 font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700 disabled:bg-slate-400 disabled:shadow-none dark:shadow-none"
        >
          {loading ? "Processing..." : "Add Deposit"}
        </button>
      </form>
    </div>
  );
}
