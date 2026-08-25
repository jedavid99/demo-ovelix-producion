import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';

export function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-muted p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Header skeleton */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10 animate-pulse"><ShoppingCart size={16} className="text-primary/30" /></div>
          <div className="space-y-1.5">
            <div className="h-4 bg-muted-foreground/10 rounded w-40 animate-pulse" />
            <div className="h-3 bg-muted-foreground/10 rounded w-56 animate-pulse" />
          </div>
        </div>

        {/* Card skeletons */}
        {[1, 2, 3].map(i => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card border border-border/60 rounded-xl p-5 space-y-4"
          >
            <div className="h-4 bg-muted-foreground/10 rounded w-32 animate-pulse" />
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="space-y-1.5">
                  <div className="h-3 bg-muted-foreground/10 rounded w-20 animate-pulse" />
                  <div className="h-8 bg-muted-foreground/10 rounded animate-pulse" />
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
