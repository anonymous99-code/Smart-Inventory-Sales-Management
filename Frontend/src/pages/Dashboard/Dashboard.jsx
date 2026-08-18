import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FaSyncAlt } from "react-icons/fa";

import DashboardLayout from "../../layouts/DashboardLayout";
import StatCard from "../../components/StatCard";
import { getDashboard } from "../../api/dashboard";
import RevenueChart from "../../components/RevenueChart";
import LowStockAlert from "../../components/LowStockAlert";
import DashboardSkeleton from "../../components/DashboardSkeleton";

// Helper function declared correctly above component space
const formatCurrency = (value) => {
  return `₦${Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const Dashboard = () => {
  const titleRef = useRef(null);
  const cardsRef = useRef([]);

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDashboard = async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const response = await getDashboard();
      setDashboard(response.data);
      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard(true);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboard(false);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (loading || !dashboard) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleRef.current,
        { y: -30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }
      );

      gsap.fromTo(
        cardsRef.current.filter(Boolean),
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, delay: 0.2, ease: "power2.out" }
      );
    });

    return () => ctx.revert();
  }, [loading, dashboard]);

  if (loading && !dashboard) {
    return (
      <DashboardLayout>
        <DashboardSkeleton />
      </DashboardLayout>
    );
  }

  if (error && !dashboard) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[50vh] p-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 text-center max-w-md w-full">
            <div className="text-4xl mb-3">⚠️</div>
            <h2 className="text-lg font-bold text-slate-900">Unable to load dashboard</h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              We couldn't retrieve your dashboard data. Please try again.
            </p>
            <button
              onClick={() => fetchDashboard(true)}
              className="mt-6 w-full sm:w-auto px-5 py-2.5 bg-slate-900 text-white font-medium text-sm rounded-xl hover:bg-slate-800 transition-colors shadow-sm"
            >
              Try Again
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const cards = [
    { title: "Products", value: dashboard.total_products, color: "bg-blue-600" },
    { title: "Customers", value: dashboard.total_customers, color: "bg-orange-500" },
    { title: "Total Sales", value: dashboard.total_sales, color: "bg-purple-600" },
    { title: "Low Stock", value: dashboard.low_stock, color: "bg-red-600" },
    { title: "Total Profit", value: dashboard.total_profit, color: "bg-green-600" },
  ];

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
        <div
          ref={titleRef}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Dashboard
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Welcome back! Here's an overview of your inventory.
            </p>
            {lastUpdated && (
              <p className="text-[11px] sm:text-xs font-medium text-slate-400 mt-1">
                Last updated{" "}
                {lastUpdated.toLocaleTimeString("en-NG", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            )}
          </div>

          <button
            onClick={() => fetchDashboard(true)}
            disabled={loading}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs sm:text-sm font-medium hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <FaSyncAlt className={`text-xs ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
          {cards.map((card, index) => (
            <div
              key={card.title}
              ref={(el) => (cardsRef.current[index] = el)}
              className="h-full"
            >
              <StatCard {...card} />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm hover:border-slate-300 transition-all duration-200">
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Monthly Revenue
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 tracking-tight">
              {formatCurrency(dashboard?.monthly_revenue)}
            </p>
            <p className="text-xs text-slate-400 mt-1.5 font-medium">
              Revenue from the last 30 days
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm hover:border-slate-300 transition-all duration-200">
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Total Profit
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 tracking-tight">
              {formatCurrency(dashboard?.total_profit)}
            </p>
            <p className="text-xs text-slate-400 mt-1.5 font-medium">
              Profit from all recorded sales
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6 overflow-hidden">
          <RevenueChart data={dashboard?.revenue_data} />
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6 overflow-hidden">
          <LowStockAlert products={dashboard?.low_stock_products} />
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Recent Sales
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Your latest transactions
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 sm:px-6 py-3.5">Customer</th>
                  <th className="px-5 sm:px-6 py-3.5">Amount</th>
                  <th className="px-5 sm:px-6 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dashboard?.recent_sales?.length > 0 ? (
                  dashboard.recent_sales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="hover:bg-slate-50/60 transition-colors duration-150"
                    >
                      <td className="px-5 sm:px-6 py-4 font-medium text-slate-900">
                        {sale.customer}
                      </td>
                      <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">
                        {formatCurrency(sale.amount)}
                      </td>
                      <td className="px-5 sm:px-6 py-4 text-slate-500">
                        {new Date(sale.date).toLocaleDateString("en-NG")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="3"
                      className="px-5 sm:px-6 py-8 text-center text-slate-500 font-medium"
                    >
                      No sales recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;