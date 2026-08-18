const DashboardSkeleton = () => {
  return (
    <div className="animate-pulse space-y-6 sm:space-y-8">
      <div>
        <div className="h-8 sm:h-10 w-40 sm:w-48 bg-slate-200/70 rounded-xl" />
        <div className="h-3.5 sm:h-4 w-60 sm:w-80 bg-slate-200/60 rounded-lg mt-2.5 sm:mt-3" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 sm:p-6"
          >
            <div className="h-3.5 w-24 bg-slate-200/70 rounded-md" />
            <div className="h-8 sm:h-9 w-28 bg-slate-200/80 rounded-lg mt-3 sm:mt-4" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 sm:p-6"
          >
            <div className="h-4 w-32 bg-slate-200/70 rounded-md" />
            <div className="h-8 sm:h-9 w-40 bg-slate-200/80 rounded-lg mt-3 sm:mt-4" />
            <div className="h-3 w-48 bg-slate-200/60 rounded-md mt-2.5" />
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 sm:p-6">
        <div className="h-5 sm:h-6 w-44 sm:w-48 bg-slate-200/70 rounded-md" />
        <div className="h-3.5 w-60 bg-slate-200/50 rounded-md mt-2" />

        <div className="h-75 sm:h-87.5 w-full bg-slate-100/80 rounded-xl mt-6 border border-slate-200/50" />
      </div>
    </div>
  );
};

export default DashboardSkeleton;