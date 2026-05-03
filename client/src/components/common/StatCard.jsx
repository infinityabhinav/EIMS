const StatCard = ({ label, value, tone = "default" }) => {
  const map = {
    default: "border-slate-200 bg-white",
    success: "border-emerald-300 bg-emerald-50/50",
    danger: "border-rose-300 bg-rose-50/50",
    info: "border-sky-300 bg-sky-50/50"
  };
  return (
    <div className={`card border ${map[tone]}`}>
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-3xl font-extrabold mt-2">{value}</p>
    </div>
  );
};

export default StatCard;
