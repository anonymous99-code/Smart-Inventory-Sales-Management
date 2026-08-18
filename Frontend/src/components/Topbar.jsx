import {
  FaBell,
  FaSearch,
  FaUserCircle,
} from "react-icons/fa";

const Topbar = () => {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs h-16 sm:h-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 transition-all duration-200">

      <div className="relative w-full sm:w-72 md:w-80 lg:w-96 pr-2">
        <FaSearch className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm sm:text-base pointer-events-none" />

        <input
          type="text"
          placeholder="Search products..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 sm:py-3 pl-10 sm:pl-11 pr-4 text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-150"
        />
      </div>

      <div className="flex items-center gap-3 sm:gap-6 shrink-0">

        <button
          type="button"
          aria-label="View notifications"
          className="relative p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-slate-100/80 active:bg-slate-200/60 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 cursor-pointer"
        >
          <FaBell className="text-xl sm:text-2xl text-slate-600 hover:text-blue-600 transition-colors" />

          <span className="absolute top-1 right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[10px] sm:text-xs font-bold text-white border-2 border-white shadow-xs">
            3
          </span>
        </button>

        <div className="text-right hidden sm:block">
          <p className="font-bold text-xs sm:text-sm text-slate-900 leading-tight">
            Administrator
          </p>
          <p className="text-[11px] sm:text-xs font-medium text-slate-400 mt-0.5">
            {today}
          </p>
        </div>


        <div className="relative flex items-center justify-center">
          <FaUserCircle className="text-3xl sm:text-4xl text-blue-600 transition-transform duration-150 hover:scale-105 cursor-pointer" />
        </div>
      </div>
    </header>
  );
};

export default Topbar;