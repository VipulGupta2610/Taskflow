import { motion } from "framer-motion";

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "indigo",
  progress,
  index = 0,
}) {
  const accentStyles = {
    indigo: {
      iconBg: "bg-indigo-500/12 text-indigo-400 ring-1 ring-indigo-500/20",
      glow: "from-indigo-500/10 via-transparent to-transparent",
    },
    sky: {
      iconBg: "bg-sky-500/12 text-sky-400 ring-1 ring-sky-500/20",
      glow: "from-sky-500/10 via-transparent to-transparent",
    },
    amber: {
      iconBg: "bg-amber-500/12 text-amber-400 ring-1 ring-amber-500/20",
      glow: "from-amber-500/10 via-transparent to-transparent",
    },
    violet: {
      iconBg: "bg-violet-500/12 text-violet-400 ring-1 ring-violet-500/20",
      glow: "from-violet-500/10 via-transparent to-transparent",
    },
  }[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.05, ease: "easeOut" }}
      className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111218]/90 p-5 shadow-lg shadow-black/20 transition-colors hover:border-white/[0.14]"
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentStyles.glow} opacity-60 transition-opacity group-hover:opacity-100`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">
            {title}
          </p>
          <p className="mt-2.5 text-3xl font-semibold tracking-tight text-zinc-50 tabular-nums">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentStyles.iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {typeof progress === "number" ? (
        <div className="relative mt-4">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400"
            />
          </div>
          {subtitle && (
            <p className="mt-2 text-xs text-zinc-400">{subtitle}</p>
          )}
        </div>
      ) : (
        subtitle && (
          <p className="relative mt-3 text-xs text-zinc-400">{subtitle}</p>
        )
      )}
    </motion.div>
  );
}

