const StatCard = ({ title, value, color }) => {
  return (
    <div
      className={`
        ${color}
        relative
        overflow-hidden
        rounded-2xl
        p-5 sm:p-6
        text-white
        shadow-md
        hover:shadow-xl
        ring-1
        ring-white/10
        cursor-pointer
        transition-all
        duration-200
        ease-out
        hover:-translate-y-1.5
        active:translate-y-0
      `}
    >
      <h3 className="text-xs sm:text-sm font-semibold tracking-wide text-white/80 uppercase">
        {title}
      </h3>

      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mt-2 sm:mt-3 text-white truncate">
        {value}
      </h1>
    </div>
  );
};

export default StatCard;