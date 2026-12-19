import { motion } from "framer-motion";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09090b] px-4 py-12 text-zinc-100">
      {/* Subtle ambient radial glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-indigo-600/[0.12] blur-[140px]" />
        <div className="absolute right-1/4 bottom-0 h-[340px] w-[340px] rounded-full bg-violet-600/[0.08] blur-[130px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[420px]"
      >
        {/* Brand Logo */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 shadow-xl shadow-indigo-500/25">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6 text-white"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12l4.5 4.5L19 7" />
              <path d="M5 6h7" opacity="0.7" />
            </svg>
          </div>
          <span className="mt-3 text-sm font-semibold tracking-tight text-zinc-200">
            Taskflow
          </span>
        </div>

        {/* Glass Card */}
        <div className="rounded-2xl border border-white/[0.09] bg-[#111218]/90 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>
      </motion.div>
    </div>
  );
}

