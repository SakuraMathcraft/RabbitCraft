import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Check, CheckCircle2, ListOrdered } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Toast } from './Toast';
import { appendPackagingFeedback, type LastOrder, type PackagingFeedback } from '../lib/orderStorage';

function feedbackRecordId(): string {
  return `FB${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
}

const ISSUE_OPTIONS = [
  { id: 'leak', label: '漏油 / 渗油' },
  { id: 'broken', label: '破损 / 压坏' },
  { id: 'seal', label: '封口不严' },
  { id: 'stain', label: '污渍 / 脏污' },
  { id: 'mismatch', label: '与描述不符' },
  { id: 'logistics', label: '物流时效' },
  { id: 'other', label: '其他' },
] as const;

interface PackagingFeedbackPageProps {
  onClose: () => void;
  order: LastOrder;
  onOpenHistory?: () => void;
}

function formatSubmittedAt(ts: number): string {
  try {
    return new Date(ts).toLocaleString('zh-CN');
  } catch {
    return '';
  }
}

export function PackagingFeedbackPage({ onClose, order, onOpenHistory }: PackagingFeedbackPageProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<PackagingFeedback | null>(null);
  const [showIssueToast, setShowIssueToast] = useState(false);
  const issueToastTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setSelected([]);
    setNote('');
    setSubmittedRecord(null);
  }, [order.orderId]);

  useEffect(() => {
    return () => clearTimeout(issueToastTimer.current);
  }, []);

  const toggle = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const trySubmit = () => {
    if (selected.length === 0) {
      clearTimeout(issueToastTimer.current);
      setShowIssueToast(true);
      issueToastTimer.current = setTimeout(() => setShowIssueToast(false), 2200);
      return;
    }
    handleSubmit();
  };

  const handleSubmit = () => {
    if (!order) return;
    const entry: PackagingFeedback = {
      id: feedbackRecordId(),
      orderId: order.orderId,
      orderedAt: order.orderedAt,
      issues: selected.map((id) => ISSUE_OPTIONS.find((o) => o.id === id)?.label ?? id),
      note: note.trim(),
      submittedAt: Date.now(),
    };
    appendPackagingFeedback(entry);
    setSubmittedRecord(entry);
  };

  const handleClose = () => {
    setSelected([]);
    setNote('');
    setSubmittedRecord(null);
    onClose();
  };

  return (
    <div className="h-full w-full relative">
      <div
        className="absolute top-0 left-0 right-0 z-50 px-4 flex items-center gap-3"
        style={{ paddingTop: '52px' }}
      >
        <motion.button
          type="button"
          onClick={handleClose}
          className="w-10 h-10 flex items-center justify-center rounded-full flex-shrink-0"
          style={{
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
          }}
          whileTap={{ scale: 0.88 }}
        >
          <ChevronLeft className="w-5 h-5" style={{ color: '#F8F2EB' }} />
        </motion.button>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold truncate" style={{ color: '#F8F2EB' }}>
            包装与物流反馈
          </h1>
          <p className="text-[11px] truncate" style={{ color: 'rgba(248,242,235,0.55)' }}>
            结构化反馈将用于包装防漏与物流改进（调研结论落地）
          </p>
        </div>
        {onOpenHistory && (
          <motion.button
            type="button"
            onClick={onOpenHistory}
            className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium"
            style={{
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'rgba(248,242,235,0.85)',
            }}
            whileTap={{ scale: 0.95 }}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            记录
          </motion.button>
        )}
      </div>

      <div className="pt-[120px] pb-36 px-5 h-full overflow-y-auto">
        <div
          className="rounded-[20px] p-4 mb-5"
          style={{
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <p className="text-xs mb-1" style={{ color: 'rgba(248,242,235,0.5)' }}>
            关联订单
          </p>
          <p className="text-sm font-medium" style={{ color: '#F8F2EB' }}>
            {order.orderId}
          </p>
          <p className="text-xs mt-1" style={{ color: 'rgba(248,242,235,0.65)' }}>
            {order.flavor} · {order.portion} × {order.quantity}
          </p>
        </div>

        {submittedRecord ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[24px] p-5"
            style={{
              backdropFilter: 'blur(12px)',
              backgroundColor: 'rgba(76, 217, 100, 0.08)',
              border: '1px solid rgba(76, 217, 100, 0.25)',
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'rgba(76, 217, 100, 0.2)' }}
              >
                <CheckCircle2 className="w-7 h-7" style={{ color: '#4CD964' }} />
              </div>
              <div>
                <p className="text-base font-bold" style={{ color: '#F8F2EB' }}>
                  提交成功
                </p>
                <p className="text-[11px]" style={{ color: 'rgba(248,242,235,0.5)' }}>
                  已写入本机存储，可在「我的包装反馈」中随时查看
                </p>
              </div>
            </div>
            <p className="text-xs mb-1" style={{ color: 'rgba(248,242,235,0.5)' }}>
              反馈单号
            </p>
            <p className="text-sm font-mono font-semibold mb-4" style={{ color: '#E8A090' }}>
              {submittedRecord.id}
            </p>
            <p className="text-xs mb-2" style={{ color: 'rgba(248,242,235,0.5)' }}>
              已选问题
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              {submittedRecord.issues.map((issue) => (
                <span
                  key={issue}
                  className="text-xs px-2.5 py-1 rounded-lg"
                  style={{
                    backgroundColor: 'rgba(230, 74, 25, 0.22)',
                    color: '#F0C4B8',
                  }}
                >
                  {issue}
                </span>
              ))}
            </div>
            {submittedRecord.note ? (
              <>
                <p className="text-xs mb-1" style={{ color: 'rgba(248,242,235,0.5)' }}>
                  补充说明
                </p>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(248,242,235,0.88)' }}>
                  {submittedRecord.note}
                </p>
              </>
            ) : null}
            <p className="text-[11px] mt-4 pt-4 border-t border-white/10" style={{ color: 'rgba(248,242,235,0.4)' }}>
              {formatSubmittedAt(submittedRecord.submittedAt)}
            </p>
          </motion.div>
        ) : (
          <>
            <p className="text-sm font-medium mb-3" style={{ color: '#F8F2EB' }}>
              遇到的问题（可多选）
            </p>
            <div className="flex flex-wrap gap-2 mb-5">
              {ISSUE_OPTIONS.map((opt) => {
                const on = selected.includes(opt.id);
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    onClick={() => toggle(opt.id)}
                    className="px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1.5"
                    style={{
                      backdropFilter: 'blur(10px)',
                      backgroundColor: on ? 'rgba(230, 74, 25, 0.25)' : 'rgba(255, 255, 255, 0.1)',
                      border: on ? '1px solid rgba(230, 74, 25, 0.5)' : '1px solid rgba(255,255,255,0.1)',
                      color: '#F8F2EB',
                    }}
                    whileTap={{ scale: 0.96 }}
                  >
                    {on && <Check className="w-3.5 h-3.5" style={{ color: '#E64A19' }} />}
                    {opt.label}
                  </motion.button>
                );
              })}
            </div>

            <p className="text-sm font-medium mb-2" style={{ color: '#F8F2EB' }}>
              补充说明（选填）
            </p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例如：外箱完好但内袋渗油…"
              rows={4}
              className="w-full rounded-[20px] px-4 py-3 text-sm resize-none outline-none"
              style={{
                backdropFilter: 'blur(10px)',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#F8F2EB',
              }}
            />
          </>
        )}
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 px-5 py-6"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(26, 16, 11, 0.95) 25%, rgba(26, 16, 11, 1) 100%)',
        }}
      >
        <AnimatePresence mode="wait">
          {submittedRecord ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              {onOpenHistory && (
                <motion.button
                  type="button"
                  onClick={() => {
                    onOpenHistory();
                  }}
                  className="w-full h-11 rounded-[22px] font-medium text-sm flex items-center justify-center gap-2"
                  style={{
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#F8F2EB',
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ListOrdered className="w-4 h-4" />
                  查看我的包装反馈
                </motion.button>
              )}
              <motion.button
                type="button"
                onClick={handleClose}
                className="w-full h-12 rounded-[24px] font-medium"
                style={{
                  background: 'linear-gradient(90deg, #E64A19 0%, #D35400 100%)',
                  color: '#F8F2EB',
                }}
                whileTap={{ scale: 0.95 }}
              >
                返回首页
              </motion.button>
            </motion.div>
          ) : (
            <motion.button
              key="submit"
              type="button"
              onClick={trySubmit}
              className="w-full h-12 rounded-[24px] font-medium"
              style={{
                background:
                  order && selected.length > 0
                    ? 'linear-gradient(90deg, #E64A19 0%, #D35400 100%)'
                    : 'rgba(255, 255, 255, 0.08)',
                color:
                  order && selected.length > 0 ? '#F8F2EB' : 'rgba(248, 242, 235, 0.35)',
                border: order && selected.length > 0 ? 'none' : '1px solid rgba(255,255,255,0.1)',
              }}
              whileTap={{ scale: 0.95 }}
            >
              提交反馈
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <Toast
        type="warning"
        message="请至少选择一项遇到的问题"
        isVisible={showIssueToast}
        zIndex={200}
      />
    </div>
  );
}
