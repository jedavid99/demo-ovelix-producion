import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

const sectionVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.05, duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  }),
};

interface FormSectionProps {
  title: string;
  index: number;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function FormSection({ title, index, children, icon, className }: FormSectionProps) {
  return (
    <motion.section
      variants={sectionVariants}
      custom={index}
      initial="hidden"
      animate="visible"
      className="rounded-xl border border-border/60 bg-card shadow-sm overflow-hidden"
    >
      <div className="px-4 py-2.5 border-b border-border/40 bg-muted/30">
        <div className="flex items-center gap-2">
          {icon ? (
            <div className="flex items-center justify-center w-4 h-4">
              {icon}
            </div>
          ) : (
            <span className="flex items-center justify-center w-4 h-4 rounded-full bg-primary/10 text-[9px] font-black text-primary">
              {index}
            </span>
          )}
          <h2 className="text-xs font-bold text-foreground tracking-tight">{title}</h2>
        </div>
      </div>
      <div className={className || 'p-3'}>{children}</div>
    </motion.section>
  );
}
