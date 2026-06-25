import { useState, useContext } from "react";
import { NotificationContext } from "../context/NotificationContext";
import { showToast } from "../services/toast";

export default function TransferForm({
  onTransfer,
  account

}) {

  const { fetchNotifications, fetchUnreadCount } = useContext(NotificationContext);

  const [formData, setFormData] = useState({
    receiver_account: "",
    amount: "",
    description: "",
    confirmation_password: "",
  });
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleChange = (e) => {

    setFormData({
      ...formData,

      [e.target.name]: e.target.value,
    });
  };

 
  const [loading, setLoading] = useState(false);
  const senderAccount = account?.account_number || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowConfirmation(true);
  };

  const confirmTransfer = async () => {
    setLoading(true);

    try {
      const transferData = {
        ...formData,
        sender_account: senderAccount,
      };

      const result = await onTransfer(transferData);

      // If transfer was successful
      if (result && result.success) {
        // Show success toast
        showToast(
          `Transfer of $${formData.amount} sent successfully!`,
          "success"
        );

        // Refresh notifications
        setTimeout(() => {
          fetchUnreadCount();
          fetchNotifications();
        }, 500);

        // Reset form
        setFormData({
          receiver_account: "",
          amount: "",
          description: "",
          confirmation_password: "",
        });
        setShowConfirmation(false);
      } else {
        // Show error toast
        showToast(
          result?.error || "Transfer failed. Please try again.",
          "error"
        );
      }
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      showToast("An error occurred. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="rounded-xl border border-white/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <p className="text-sm font-bold text-[#075dea] dark:text-blue-300">
          Quick action
        </p>
        <h2 className="mt-1 text-2xl font-black tracking-normal text-slate-950 dark:text-white">
          Send Money
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >

        <input
          type="text"
          name="sender_account"
          placeholder="Sender Account"
          value={senderAccount}
          readOnly
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#075dea] focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
        />

        <input
          type="text"
          name="receiver_account"
          placeholder="Receiver Account"
          value={formData.receiver_account}
          onChange={handleChange}
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#075dea] focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
        />

        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={formData.amount}
          onChange={handleChange}
          min="0"
          step="0.01"
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#075dea] focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
        />

        <input
          type="text"
          name="description"
          placeholder="Description (optional)"
          value={formData.description}
          onChange={handleChange}
          maxLength={200}
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#075dea] focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
        />

        <input
          type="password"
          name="confirmation_password"
          placeholder="Confirm with your login password"
          value={formData.confirmation_password}
          onChange={handleChange}
          autoComplete="current-password"
          required
          className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#075dea] focus:bg-white focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900"
        />

        <button
            type="submit"
            disabled={loading || !senderAccount}
            className="h-12 w-full rounded-lg bg-[#075dea] font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-[#004ed0] disabled:bg-slate-400 disabled:shadow-none dark:shadow-none"
            >
            {loading ? "Processing..." : "Send Money"}
        </button>

      </form>

      {showConfirmation && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <p className="text-sm font-bold text-[#075dea]">Confirm transfer</p>
            <h3 className="mt-2 text-2xl font-black text-slate-950 dark:text-white">
              Send ${Number(formData.amount || 0).toFixed(2)}?
            </h3>
            <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800">
              <p className="flex justify-between gap-4">
                <span className="text-slate-500">From</span>
                <span className="font-mono font-bold">{senderAccount}</span>
              </p>
              <p className="flex justify-between gap-4">
                <span className="text-slate-500">To</span>
                <span className="font-mono font-bold">{formData.receiver_account}</span>
              </p>
              {formData.description && (
                <p className="flex justify-between gap-4">
                  <span className="text-slate-500">For</span>
                  <span className="text-right font-bold">{formData.description}</span>
                </p>
              )}
            </div>
            <p className="mt-4 text-sm text-slate-500">
              Check the account number carefully. Successful transfers are recorded immediately.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmation(false)}
                disabled={loading}
                className="h-12 rounded-lg border border-slate-200 font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmTransfer}
                disabled={loading}
                className="h-12 rounded-lg bg-[#075dea] font-bold text-white disabled:bg-slate-400"
              >
                {loading ? "Processing..." : "Confirm & send"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );

  
}
