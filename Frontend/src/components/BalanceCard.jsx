export default function BalanceCard({ accounts }) {

  const account = accounts[0];
  const balance = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(account?.balance || 0));

  return (
    <div className="relative overflow-hidden rounded-xl bg-[#075dea] p-7 text-white shadow-[0_24px_55px_rgba(7,93,234,0.24)]">
      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cyan-300/25" />
      <div className="absolute -bottom-28 right-24 h-64 w-64 rounded-full bg-blue-950/25" />

      <div className="relative grid gap-8 lg:grid-cols-[1fr_260px] lg:items-end">
        <div>
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-100">
              Primary Balance
            </p>
          </div>

          <h1 className="mt-5 text-4xl font-black tracking-normal sm:text-5xl">
            {account ? balance : "Loading..."}
          </h1>

          <p className="mt-4 max-w-xl text-sm font-medium leading-6 text-blue-100">
            Monitor your current funds, recent activity, and available transfer capacity from one secure workspace.
          </p>
        </div>

        <div className="rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur">
          <p className="text-sm font-semibold text-blue-100">Account</p>
          <p className="mt-2 font-mono text-xl font-bold">
            {account?.account_number || "Pending"}
          </p>
          <div className="mt-5 flex items-center justify-between text-sm">
            <span className="text-blue-100">Type</span>
            <span className="font-bold">{account?.account_type || "No account"}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-blue-100">Status</span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#075dea]">
              Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
