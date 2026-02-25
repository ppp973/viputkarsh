import { motion } from "motion/react";

export function Skeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0.5 }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden h-64"
        >
          <div className="w-full h-36 bg-white/10" />
          <div className="p-5 space-y-3">
            <div className="h-4 bg-white/10 rounded w-1/4" />
            <div className="h-5 bg-white/10 rounded w-3/4" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
