import { Link } from "react-router-dom";
import {
  FaUsers,
  FaBoxOpen,
  FaTags,
  FaTruck,
  FaUserFriends,
  FaWarehouse,
  FaCashRegister,
  FaChartBar,
} from "react-icons/fa";

import DashboardLayout from "../../layouts/DashboardLayout";

const AdminPanel = () => {
  const managementItems = [
    {
      title: "Users",
      description: "Manage staff and owner accounts.",
      icon: <FaUsers />,
      path: "/admin/users",
    },
    {
      title: "Products",
      description: "Manage products and pricing.",
      icon: <FaBoxOpen />,
      path: "/products",
    },
    {
      title: "Categories",
      description: "Manage product categories.",
      icon: <FaTags />,
      path: "/categories",
    },
    {
      title: "Suppliers",
      description: "Manage your suppliers.",
      icon: <FaTruck />,
      path: "/suppliers",
    },
    {
      title: "Customers",
      description: "Manage customer records.",
      icon: <FaUserFriends />,
      path: "/customers",
    },
    {
      title: "Inventory",
      description: "Monitor and manage stock.",
      icon: <FaWarehouse />,
      path: "/inventory",
    },
    {
      title: "Sales",
      description: "View completed sales.",
      icon: <FaCashRegister />,
      path: "/sales",
    },
    {
      title: "Reports",
      description: "View business performance.",
      icon: <FaChartBar />,
      path: "/reports",
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Admin Panel
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-500">
            Manage and monitor your entire business.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {managementItems.map((item) => (
            <Link
              key={item.title}
              to={item.path}
              className="group flex flex-col justify-between bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center text-xl mb-4 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors duration-200 shrink-0">
                  {item.icon}
                </div>

                <h2 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-200">
                  {item.title}
                </h2>

                <p className="mt-1.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-5 text-xs sm:text-sm font-semibold text-blue-600 flex items-center gap-1 group-hover:gap-2 transition-all duration-200">
                <span>Manage</span>
                <span className="text-base leading-none">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminPanel;