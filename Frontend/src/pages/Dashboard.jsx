/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useContext } from "react";
import {
  FaArrowDown,
  FaArrowUp,
  FaExchangeAlt,
  FaUniversity,
  FaWallet,
} from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import BalanceCard from "../components/BalanceCard";
import TransactionTable from "../components/TransactionTable";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";
import TransferForm from "../components/TransferForm";
import DepositForm from "../components/DepositForm";
import WithdrawalForm from "../components/WithdrawalForm";
import AnalyticsChart from "../components/AnalyticsChart";
import StatsCard from "../components/StatsCard";


export default function Dashboard() {

  const { token } = useContext(AuthContext);

  const [accounts, setAccounts] = useState([]);

  const [transactions, setTransactions] = useState([]);

  async function fetchAccounts() {

    try {

      const response = await api.get(
        "/accounts/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAccounts(response.data);

    } catch (error) {

      console.log(error);
    }
  }

  async function fetchTransactions() {

    try {

      const response = await api.get(
        "/transactions/history/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTransactions(response.data.results || response.data);

    } catch (error) {

      console.log(error);
    }
  }

  useEffect(() => {
    fetchAccounts();
    fetchTransactions();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTransfer = async (formData) => {

        try {

          const response = await api.post(
            "/transactions/transfer/",
            formData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          fetchAccounts();

          fetchTransactions();

          return {
            success: true,
            transactionId: response.data.transaction_id,
          };

        } catch (error) {

          console.log(error);

          return {
            success: false,
            error:
              error.response?.data?.error ||
              error.response?.data?.amount?.[0] ||
              error.response?.data?.confirmation_password?.[0] ||
              error.response?.data?.non_field_errors?.[0] ||
              "Transfer failed"
          };
        }
      };

  const handleDeposit = async (formData) => {
    try {
      await api.post(
        "/transactions/deposit/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchAccounts();
      fetchTransactions();

      return { success: true };
    } catch (error) {
      console.log(error);

      return {
        success: false,
        error:
          error.response?.data?.error ||
          error.response?.data?.amount?.[0] ||
          "Deposit failed"
      };
    }
  };

  const handleWithdraw = async (formData) => {
    try {
      await api.post(
        "/transactions/withdraw/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchAccounts();
      fetchTransactions();

      return { success: true };
    } catch (error) {
      console.log(error);

      return {
        success: false,
        error:
          error.response?.data?.error ||
          error.response?.data?.amount?.[0] ||
          "Withdrawal failed"
      };
    }
  };

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  const successfulTransactions = transactions.filter(
    (transaction) => transaction.status === "SUCCESS"
  ).length;

  const moneyIn = transactions
    .filter((transaction) => transaction.transaction_type !== "WITHDRAW")
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

  const moneyOut = transactions
    .filter((transaction) => transaction.transaction_type === "WITHDRAW")
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

  return (
    <div className="min-h-screen bg-[#eef4fb] text-slate-950 dark:bg-slate-950 dark:text-white md:flex">
      <Sidebar />

      <div className="min-w-0 flex-1 p-4 md:p-6 xl:p-8">
        <Topbar />

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            title="Total Balance"
            value={totalBalance}
            subtitle={`${accounts.length} linked account${accounts.length === 1 ? "" : "s"}`}
            icon={FaWallet}
            tone="blue"
            format="currency"
          />

          <StatsCard
            title="Transactions"
            value={transactions.length}
            subtitle={`${successfulTransactions} successful`}
            icon={FaExchangeAlt}
            tone="indigo"
          />

          <StatsCard
            title="Money In"
            value={moneyIn}
            subtitle="Deposits and received funds"
            icon={FaArrowDown}
            tone="emerald"
            format="currency"
          />

          <StatsCard
            title="Money Out"
            value={moneyOut}
            subtitle="Withdrawals and outgoing funds"
            icon={FaArrowUp}
            tone="rose"
            format="currency"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.55fr)]">
          <div className="space-y-6">
            <BalanceCard accounts={accounts} />

            <AnalyticsChart
            transactions={transactions}
          />

            <TransactionTable transactions={transactions} />
          </div>

          <aside className="space-y-6">
            <TransferForm
              onTransfer={handleTransfer}
              account={accounts[0]}
            />

            <DepositForm
              onDeposit={handleDeposit}
              account={accounts[0]}
            />

            <WithdrawalForm
              onWithdraw={handleWithdraw}
              account={accounts[0]}
            />

            <div className="rounded-xl border border-white/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                  <FaUniversity />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                    Account Snapshot
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Quick view of your primary account.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Type</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {accounts[0]?.account_type || "No account"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Account No.</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {accounts[0]?.account_number || "Pending"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Status</span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    Active
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

      </div>

    </div>
  );
}
