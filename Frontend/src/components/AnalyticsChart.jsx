import {
  LineChart,
  Line,
  XAxis,
  YAxis,
            Tooltip,
            ResponsiveContainer,
} from "recharts";

export default function AnalyticsChart({
  transactions
}) {

  const monthlyData = {};

  transactions.forEach((trx) => {

    const date = new Date(trx.timestamp);

    const month = date.toLocaleString(
      "default",
      { month: "short" }
    );

    if (!monthlyData[month]) {

      monthlyData[month] = 0;
    }

    monthlyData[month] += parseFloat(trx.amount);
  });

  const chartData = Object.keys(monthlyData).map(
    (month) => ({
      month,
      balance: monthlyData[month],
    })
  );

  return (
    <div className="rounded-xl border border-white/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#075dea] dark:text-blue-300">
            Performance
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-normal text-slate-950 dark:text-white">
            Transaction Analytics
          </h2>
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Monthly transaction volume
        </p>
      </div>

      <div className="h-80">
        {chartData.length > 0 ? (
          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart data={chartData}>

              <XAxis dataKey="month" stroke="#94a3b8" />

              <YAxis stroke="#94a3b8" />

              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                }}
              />

              <Line
                type="monotone"
                dataKey="balance"
                stroke="#075dea"
                strokeWidth={3}
                dot={{ r: 4, fill: "#075dea" }}
              />

            </LineChart>

          </ResponsiveContainer>
        ) : (
          <div className="grid h-full place-items-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-center dark:border-slate-700 dark:bg-slate-800">
            <div>
              <p className="text-lg font-bold text-slate-700 dark:text-slate-200">
                No analytics yet
              </p>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Completed transactions will appear here.
              </p>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
