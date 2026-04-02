import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface ToastProps {
  isVisible: boolean;
  type: 'success' | 'warning';
  message: string;
  /** 覆盖层内使用时需高于父级（如全屏页 z-110） */
  zIndex?: number;
}

export function Toast({ isVisible, type, message, zIndex = 100 }: ToastProps) {
  const isSuccess = type === 'success';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -60, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -40, scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
          className="fixed top-16 left-1/2 -translate-x-1/2 max-w-[calc(100vw-2rem)]"
          style={{ zIndex }}
        >
          <div
            className="flex items-center gap-2.5 px-4 py-3 rounded-[20px]"
            style={{
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              backgroundColor: 'rgba(30, 20, 16, 0.72)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            {isSuccess ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: '#4CD964' }} />
            ) : (
              <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: '#FFD60A' }} />
            )}
            <span className="text-[13px] font-medium whitespace-nowrap" style={{ color: '#F8F2EB' }}>
              {message}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
