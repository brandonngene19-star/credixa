/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useContext } from "react";
import { FaDownload, FaFilter } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import TransactionTable from "../components/TransactionTable";
import TransferForm from "../components/TransferForm";
import DepositForm from "../components/DepositForm";
import StatsCard from "../components/StatsCard";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function Transactions() {
  const { token } = useContext(AuthContext);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [historyMeta, setHistoryMeta] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    status: "",
    start_date: "",
    end_date: "",
  });
  const [statementLoading, setStatementLoading] = useState(false);

  async function fetchAccounts() {
    try {
      const response = await api.get("/accounts/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAccounts(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  async function fetchTransactions() {
    try {
      const response = await api.get("/transactions/history/", {
        params: {
          ...filters,
          page,
        },
      });
      setTransactions(response.data.results || response.data);
      setHistoryMeta({
        count: response.data.count ?? response.data.length,
        next: response.data.next ?? null,
        previous: response.data.previous ?? null,
      });
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    fetchAccounts();
    fetchTransactions();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters]);

  const updateFilter = (event) => {
    setPage(1);
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const downloadStatement = async () => {
    setStatementLoading(true);

    try {
      const response = await api.get("/transactions/statement/", {
        params: filters,
        responseType: "blob",
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `credixa-statement-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setStatementLoading(false);
    }
  };

  const handleTransfer = async (formData) => {
    try {
      const response = await api.post("/transactions/transfer/", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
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
          "Transfer failed",
      };
    }
  };

  const handleDeposit = async (formData) => {
    try {
      await api.post("/transactions/deposit/", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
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
          "Deposit failed",
      };
    }
  };

  return (
    <div className="md:flex bg-gray-100 dark:bg-gray-900 min-h-screen">
      <Sidebar />
      <div className="flex-1 p-4 md:p-8 space-y-8">
        <Topbar />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard title="Total Transactions" value={transactions.length} />
          <StatsCard title="Recent Transactions" value={transactions.slice(0, 5).length} />
          <StatsCard title="Account Balance" value={`$${accounts[0]?.balance || 0}`} />
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <TransferForm onTransfer={handleTransfer} account={accounts[0]} />
          <DepositForm onDeposit={handleDeposit} account={accounts[0]} />
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <FaFilter className="text-[#075dea]" />
              <div>
                <h2 className="font-black text-slate-950 dark:text-white">Filter activity</h2>
                <p className="text-sm text-slate-500">{historyMeta.count} matching transactions</p>
              </div>
            </div>
            <button
              type="button"
              onClick={downloadStatement}
              disabled={statementLoading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#075dea] px-4 text-sm font-bold text-white disabled:bg-slate-400"
            >
              <FaDownload />
              {statementLoading ? "Preparing..." : "Download CSV"}
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <input name="search" value={filters.search} onChange={updateFilter} placeholder="Reference, account or description" className="h-11 rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-900" />
            <select name="type" value={filters.type} onChange={updateFilter} className="h-11 rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-900">
              <option value="">All types</option>
              <option value="TRANSFER">Transfers</option>
              <option value="DEPOSIT">Deposits</option>
              <option value="WITHDRAW">Withdrawals</option>
            </select>
            <select name="status" value={filters.status} onChange={updateFilter} className="h-11 rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-900">
              <option value="">All statuses</option>
              <option value="SUCCESS">Successful</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
            <input type="date" name="start_date" value={filters.start_date} onChange={updateFilter} className="h-11 rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-900" />
            <input type="date" name="end_date" value={filters.end_date} onChange={updateFilter} className="h-11 rounded-lg border border-slate-200 px-3 dark:border-slate-700 dark:bg-slate-900" />
          </div>
        </div>
        <TransactionTable transactions={transactions} />
        <div className="flex items-center justify-between">
          <button type="button" disabled={!historyMeta.previous} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-slate-300 px-4 py-2 font-bold disabled:opacity-40 dark:border-slate-700">
            Previous
          </button>
          <span className="text-sm font-bold text-slate-500">Page {page}</span>
          <button type="button" disabled={!historyMeta.next} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-300 px-4 py-2 font-bold disabled:opacity-40 dark:border-slate-700">
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
