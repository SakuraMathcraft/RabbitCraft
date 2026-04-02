import { motion } from 'motion/react';
import { X, RotateCcw } from 'lucide-react';
import { dismissRepurchaseReminder, getLastOrder } from '../lib/orderStorage';

interface RepurchaseBannerProps {
  visible: boolean;
  onReorder: () => void;
  onDismiss: () => void;
}

export function RepurchaseBanner({ visible, onReorder, onDismiss }: RepurchaseBannerProps) {
  const last = getLastOrder();

  if (!visible || !last) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
      className="mx-5 mb-4 rounded-[20px] overflow-hidden"
      style={{
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        backgroundColor: 'rgba(230, 74, 25, 0.18)',
        border: '1px solid rgba(230, 74, 25, 0.35)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.25)',
      }}
    >
      <div className="px-4 py-3 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
        >
          <RotateCcw className="w-5 h-5" style={{ color: '#F8F2EB' }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold" style={{ color: '#F8F2EB' }}>
            该补货啦
          </p>
          <p className="text-[11px] truncate" style={{ color: 'rgba(248,242,235,0.65)' }}>
            上次：{last.flavor} · {last.portion} — 一键再来一单
          </p>
        </div>
        <motion.button
          type="button"
          onClick={onReorder}
          className="px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0"
          style={{
            background: 'linear-gradient(90deg, #E64A19 0%, #D35400 100%)',
            color: '#F8F2EB',
          }}
          whileTap={{ scale: 0.94 }}
        >
          再来一单
        </motion.button>
        <motion.button
          type="button"
          aria-label="关闭提醒"
          onClick={() => {
            dismissRepurchaseReminder(7);
            onDismiss();
          }}
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}
          whileTap={{ scale: 0.9 }}
        >
          <X className="w-4 h-4" style={{ color: 'rgba(248,242,235,0.7)' }} />
        </motion.button>
      </div>
    </motion.div>
  );
}
