import { useEffect, useState } from "react";
import {
  FaMoneyBillWave,
  FaShoppingCart,
  FaBoxOpen,
  FaWarehouse,
  FaExclamationTriangle,
  FaSpinner,
} from "react-icons/fa";

import api from "../../api/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

const Reports = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("all");

  const loadReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`reports/?period=${period}`);

      setReports(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [period]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[50vh] text-slate-500">
          <FaSpinner className="animate-spin text-3xl text-blue-600 mb-3" />
          <p className="text-sm font-medium">Loading reports...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 sm:p-5 text-rose-700 text-sm font-medium shadow-sm flex items-center gap-3">
            <FaExclamationTriangle className="text-rose-500 shrink-0 text-base" />
            <span>{error}</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const cards = [
    {
      title: "Total Revenue",
      value: `₦${Number(reports.total_revenue).toLocaleString()}`,
      icon: <FaMoneyBillWave />,
    },
    {
      title: "Total Sales",
      value: reports.total_sales,
      icon: <FaShoppingCart />,
    },
    {
      title: "Total Products",
      value: reports.total_products,
      icon: <FaBoxOpen />,
    },
    {
      title: "Inventory Units",
      value: reports.total_inventory_units,
      icon: <FaWarehouse />,
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Reports & Analytics
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Monitor your business performance.
            </p>
          </div>

          <div className="shrink-0">
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
        </div>

        
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
          {cards.map((card) => (
            <div
              key={card.title}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm hover:border-slate-300 transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-slate-500">
                    {card.title}
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2 tracking-tight">
                    {card.value}
                  </p>
                </div>

                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center text-xl shrink-0">
                  {card.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        
        <div>
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center text-lg shrink-0">
                <FaExclamationTriangle />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base sm:text-lg">
                  Low Stock
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Products at or below their minimum stock level.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-3xl sm:text-4xl font-extrabold text-amber-600 tracking-tight">
                {reports.low_stock_count}
              </p>
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                products need attention
              </p>
            </div>
          </div>
        </div>

        
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Top Selling Products
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Your best-performing products.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 sm:px-6 py-3.5">Product</th>
                  <th className="px-5 sm:px-6 py-3.5">Units Sold</th>
                  <th className="px-5 sm:px-6 py-3.5">Revenue</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {reports.top_products.map((product) => (
                  <tr
                    key={product.product_id}
                    className="hover:bg-slate-50/60 transition-colors duration-150"
                  >
                    <td className="px-5 sm:px-6 py-4 font-medium text-slate-900">
                      {product.product__name}
                    </td>
                    <td className="px-5 sm:px-6 py-4 text-slate-600">
                      {product.units_sold}
                    </td>
                    <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">
                      ₦{Number(product.revenue).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Recent Sales
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Latest completed transactions.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 sm:px-6 py-3.5">Sale</th>
                  <th className="px-5 sm:px-6 py-3.5">Customer</th>
                  <th className="px-5 sm:px-6 py-3.5">Payment</th>
                  <th className="px-5 sm:px-6 py-3.5">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {reports.recent_sales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-slate-50/60 transition-colors duration-150"
                  >
                    <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">
                      #{sale.id}
                    </td>
                    <td className="px-5 sm:px-6 py-4 text-slate-600">
                      {sale.customer__first_name
                        ? `${sale.customer__first_name} ${sale.customer__last_name || ""}`
                        : "Walk-in Customer"}
                    </td>
                    <td className="px-5 sm:px-6 py-4 text-slate-600 capitalize">
                      {sale.payment_method}
                    </td>
                    <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">
                      ₦{Number(sale.total_amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
