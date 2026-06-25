/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useContext } from "react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import BalanceCard from "../components/BalanceCard";
import StatsCard from "../components/StatsCard";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function Accounts() {
  const { token } = useContext(AuthContext);
  const [accounts, setAccounts] = useState([]);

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

  useEffect(() => {
    fetchAccounts();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="md:flex bg-gray-100 dark:bg-gray-900 min-h-screen">
      <Sidebar />
      <div className="flex-1 p-4 md:p-8 space-y-8">
        <Topbar />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard title="Total Accounts" value={accounts.length} />
          <StatsCard title="Active Accounts" value={accounts.filter(acc => acc.is_active).length} />
          <StatsCard title="Total Balance" value={`$${accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)}`} />
        </div>
        <BalanceCard accounts={accounts} />
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Account Details</h2>
          {accounts.map((account) => (
            <div key={account.id} className="mb-4 p-4 border rounded">
              <p><strong>Account Number:</strong> {account.account_number}</p>
              <p><strong>Type:</strong> {account.account_type}</p>
              <p><strong>Balance:</strong> ${account.balance}</p>
              <p><strong>Status:</strong> {account.is_active ? 'Active' : 'Inactive'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
