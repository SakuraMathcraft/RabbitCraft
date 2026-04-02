import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Package, Share2, Truck } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { getOrderHistory, type LastOrder } from '../lib/orderStorage';
import { getLogisticsTimeline, LOGISTICS_STEP_SECONDS } from '../lib/logisticsTimeline';
import { shareOrderTracking } from '../lib/shareNative';
import { LogisticsRouteMap } from './LogisticsRouteMap';
import { Toast } from './Toast';

interface OrderHistoryPageProps {
  isOpen: boolean;
  onClose: () => void;
  refreshKey: number;
}

function fmtOrderTime(ts: number): string {
  return new Date(ts).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OrderHistoryPage({ isOpen, onClose, refreshKey }: OrderHistoryPageProps) {
  const [view, setView] = useState<'list' | 'track'>('list');
  const [selected, setSelected] = useState<LastOrder | null>(null);
  const [tick, setTick] = useState(0);
  const [shareToast, setShareToast] = useState<'ok' | 'copy' | ''>('');

  const orders = useMemo(() => (isOpen ? getOrderHistory() : []), [isOpen, refreshKey]);

  const timeline = useMemo(() => {
    if (!selected || view !== 'track') return null;
    return getLogisticsTimeline(selected, Date.now());
  }, [selected, view, tick]);

  useEffect(() => {
    if (isOpen) {
      setView('list');
      setSelected(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || view !== 'track' || !selected) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 8000);
    return () => clearInterval(id);
  }, [isOpen, view, selected?.orderId]);

  const openTrack = (o: LastOrder) => {
    setSelected(o);
    setView('track');
    setTick((t) => t + 1);
  };

  const handleShareOrder = async () => {
    if (!selected) return;
    const r = await shareOrderTracking(selected.orderId, selected.flavor, selected.portion);
    if (r === 'shared') setShareToast('ok');
    else if (r === 'copied') setShareToast('copy');
    if (r === 'shared' || r === 'copied') {
      window.setTimeout(() => setShareToast(''), 2200);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="order-history-root"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[105] max-w-[393px] mx-auto"
          style={{ background: 'linear-gradient(180deg, #1A100B 0%, #2D1B16 100%)' }}
        >
      <div
        className="absolute top-0 left-0 right-0 z-50 px-4 flex items-center gap-3"
        style={{ paddingTop: '52px' }}
      >
        <motion.button
          type="button"
          onClick={() => (view === 'track' ? setView('list') : onClose())}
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
            {view === 'list' ? '订单历史' : '物流详情'}
          </h1>
          <p className="text-[11px] truncate" style={{ color: 'rgba(248,242,235,0.5)' }}>
            {view === 'list'
              ? '结合调研：物流时效与包装同为体验敏感点'
              : `运单节奏演示 · 每 ${LOGISTICS_STEP_SECONDS}s 推进一步`}
          </p>
        </div>
        {view === 'track' && selected && (
          <motion.button
            type="button"
            onClick={handleShareOrder}
            className="w-10 h-10 flex items-center justify-center rounded-full flex-shrink-0"
            style={{
              backdropFilter: 'blur(20px)',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
            }}
            whileTap={{ scale: 0.9 }}
          >
            <Share2 className="w-4 h-4" style={{ color: '#F8F2EB' }} />
          </motion.button>
        )}
      </div>

      <div className="pt-[118px] pb-10 px-5 h-full overflow-y-auto">
        <AnimatePresence mode="wait">
          {view === 'list' && (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {orders.length === 0 ? (
                <div
                  className="rounded-[24px] p-8 text-center text-sm"
                  style={{ color: 'rgba(248,242,235,0.5)', backgroundColor: 'rgba(255,255,255,0.06)' }}
                >
                  暂无订单。下单成功后会出现在此处，并可查看物流进度。
                </div>
              ) : (
                orders.map((o) => (
                  <motion.button
                    key={`${o.orderId}-${o.orderedAt}`}
                    type="button"
                    onClick={() => openTrack(o)}
                    className="w-full text-left rounded-[22px] p-4 flex items-center gap-3"
                    style={{
                      backdropFilter: 'blur(12px)',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255,255,255,0.1)',
                    }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: 'rgba(230, 74, 25, 0.2)' }}
                    >
                      <Package className="w-6 h-6" style={{ color: '#E64A19' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono truncate mb-1" style={{ color: '#E8A090' }}>
                        {o.orderId}
                      </p>
                      <p className="text-sm font-medium" style={{ color: '#F8F2EB' }}>
                        {o.flavor} · {o.portion} × {o.quantity}
                      </p>
                      <p className="text-[11px] mt-1" style={{ color: 'rgba(248,242,235,0.45)' }}>
                        {fmtOrderTime(o.orderedAt)} · ¥{o.total.toFixed(1)}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 flex-shrink-0" style={{ color: 'rgba(248,242,235,0.35)' }} />
                  </motion.button>
                ))
              )}
            </motion.div>
          )}

          {view === 'track' && selected && timeline && (
            <motion.div
              key="track"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="mb-4">
                <LogisticsRouteMap progress={timeline.progress} />
              </div>

              <div
                className="rounded-[22px] p-4 mb-5"
                style={{
                  backdropFilter: 'blur(12px)',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Truck className="w-5 h-5" style={{ color: '#E64A19' }} />
                  <span className="text-sm font-semibold" style={{ color: '#F8F2EB' }}>
                    物流进度
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden mb-2" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    initial={false}
                    animate={{ width: `${Math.round(timeline.progress * 100)}%` }}
                    transition={{ duration: 0.4 }}
                    style={{ background: 'linear-gradient(90deg, #E64A19, #D35400)' }}
                  />
                </div>
                <p className="text-[12px]" style={{ color: 'rgba(248,242,235,0.65)' }}>
                  {timeline.etaText}
                </p>
              </div>

              <div className="relative pl-2">
                {timeline.nodes.map((node, i) => (
                  <div key={node.title} className="flex gap-3 pb-6 last:pb-0">
                    <div className="flex flex-col items-center w-4 flex-shrink-0">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                        style={{
                          backgroundColor: node.done
                            ? '#4CD964'
                            : node.active
                              ? '#E64A19'
                              : 'rgba(255,255,255,0.2)',
                          boxShadow: node.active ? '0 0 0 4px rgba(230,74,25,0.25)' : 'none',
                        }}
                      />
                      {i < timeline.nodes.length - 1 ? (
                        <div
                          className="w-px flex-1 min-h-[28px] mt-1"
                          style={{
                            backgroundColor: node.done ? 'rgba(76,217,100,0.35)' : 'rgba(255,255,255,0.12)',
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="flex-1 pt-0">
                      <p className="text-sm font-semibold" style={{ color: '#F8F2EB' }}>
                        {node.title}
                      </p>
                      <p className="text-[12px] mt-0.5" style={{ color: 'rgba(248,242,235,0.5)' }}>
                        {node.detail}
                      </p>
                      <p className="text-[11px] mt-1 font-mono" style={{ color: 'rgba(248,242,235,0.4)' }}>
                        {node.timeLabel}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <motion.button
                type="button"
                onClick={handleShareOrder}
                className="w-full mt-6 h-11 rounded-[22px] font-medium text-sm flex items-center justify-center gap-2"
                style={{
                  backdropFilter: 'blur(12px)',
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#F8F2EB',
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Share2 className="w-4 h-4" />
                分享物流给好友（微信 / QQ）
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Toast
        type="success"
        message={
          shareToast === 'copy' ? '已复制物流信息，可粘贴到微信或 QQ' : '已调起系统分享'
        }
        isVisible={shareToast === 'ok' || shareToast === 'copy'}
        zIndex={220}
      />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
