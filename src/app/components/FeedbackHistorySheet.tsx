import { motion, AnimatePresence } from 'motion/react';
import { X, ClipboardList } from 'lucide-react';
import { useMemo } from 'react';
import { getPackagingFeedbacks, type PackagingFeedback } from '../lib/orderStorage';

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

interface FeedbackHistorySheetProps {
  isOpen: boolean;
  onClose: () => void;
  refreshKey: number;
}

export function FeedbackHistorySheet({ isOpen, onClose, refreshKey }: FeedbackHistorySheetProps) {
  const list = useMemo(() => getPackagingFeedbacks(), [isOpen, refreshKey]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="fb-backdrop"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/50"
            onClick={onClose}
          />
          <motion.div
            key="fb-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed bottom-0 left-0 right-0 z-[121] max-w-[393px] mx-auto rounded-t-[32px] overflow-hidden flex flex-col max-h-[78vh]"
            style={{
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              backgroundColor: 'rgba(45, 27, 22, 0.92)',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: '0 -8px 40px rgba(0,0,0,0.35)',
            }}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5" style={{ color: '#E64A19' }} />
                <h2 className="text-lg font-bold" style={{ color: '#F8F2EB' }}>
                  我的包装反馈
                </h2>
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                whileTap={{ scale: 0.92 }}
              >
                <X className="w-5 h-5" style={{ color: '#F8F2EB' }} />
              </motion.button>
            </div>
            <p className="px-5 text-[11px] pb-3" style={{ color: 'rgba(248,242,235,0.45)' }}>
              数据保存在本机，用于演示售后闭环；正式环境可同步至服务端工单。
            </p>

            <div className="flex-1 overflow-y-auto px-5 pb-8 space-y-3">
              {list.length === 0 ? (
                <div
                  className="rounded-[20px] p-8 text-center text-sm"
                  style={{ color: 'rgba(248,242,235,0.5)', backgroundColor: 'rgba(255,255,255,0.06)' }}
                >
                  暂无记录。下单后在成功页进入「包装与物流反馈」即可提交。
                </div>
              ) : (
                list.map((item: PackagingFeedback) => (
                  <div
                    key={item.id}
                    className="rounded-[20px] p-4"
                    style={{
                      backdropFilter: 'blur(10px)',
                      backgroundColor: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-xs font-mono font-medium" style={{ color: '#E8A090' }}>
                        {item.id}
                      </span>
                      <span className="text-[11px] flex-shrink-0" style={{ color: 'rgba(248,242,235,0.45)' }}>
                        {formatTime(item.submittedAt)}
                      </span>
                    </div>
                    <p className="text-[11px] mb-2" style={{ color: 'rgba(248,242,235,0.45)' }}>
                      订单 {item.orderId}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.issues.map((issue) => (
                        <span
                          key={issue}
                          className="text-[11px] px-2 py-0.5 rounded-lg"
                          style={{
                            backgroundColor: 'rgba(230, 74, 25, 0.2)',
                            color: '#F0C4B8',
                          }}
                        >
                          {issue}
                        </span>
                      ))}
                    </div>
                    {item.note ? (
                      <p className="text-[12px] mt-3 leading-relaxed" style={{ color: 'rgba(248,242,235,0.75)' }}>
                        {item.note}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
