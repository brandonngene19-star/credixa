import { useContext, useState } from "react";
import { FaMinusCircle } from "react-icons/fa";

import { NotificationContext } from "../context/NotificationContext";
import { showToast } from "../services/toast";

export default function WithdrawalForm({ account, onWithdraw }) {
  const { fetchNotifications, fetchUnreadCount } = useContext(NotificationContext);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!account?.account_number) {
      showToast("No account is available for withdrawal.", "error");
      return;
    }

    setLoading(true);

    try {
      const result = await onWithdraw({
        account_number: account.account_number,
        amount,
      });

      if (result?.success) {
        showToast(`Withdrawal of $${amount} successful.`, "success");
        setAmount("");
        fetchUnreadCount();
        fetchNotifications();
      } else {
        showToast(result?.error || "Withdrawal failed. Please try again.", "error");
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
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          <FaMinusCircle />
        </div>
        <div>
          <p className="text-sm font-bold text-rose-600 dark:text-rose-300">Quick action</p>
          <h2 className="text-2xl font-black tracking-normal text-slate-950 dark:text-white">Withdraw</h2>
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
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-rose-500 focus:bg-white focus:ring-4 focus:ring-rose-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
        />

        <button
          type="submit"
          disabled={loading}
          className="h-12 w-full rounded-lg bg-rose-600 font-bold text-white shadow-lg shadow-rose-100 transition hover:bg-rose-700 disabled:bg-slate-400 disabled:shadow-none dark:shadow-none"
        >
          {loading ? "Processing..." : "Withdraw"}
        </button>
      </form>
    </div>
  );
}
