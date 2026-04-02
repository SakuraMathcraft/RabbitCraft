import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Minus, Plus, Trash2, CheckCircle, Package } from 'lucide-react';
import { useState, useEffect } from 'react';
import productImage from '../../assets/宣传展示.png';
import { appendOrderHistory, generateOrderId, saveLastOrder, type LastOrder } from '../lib/orderStorage';

interface CheckoutPageProps {
  isOpen: boolean;
  onClose: () => void;
  onCartUpdate: (qty: number) => void;
  flavor: string;
  portion: string;
  initialQuantity: number;
  onRequestPackagingFeedback?: (order: LastOrder) => void;
}

const priceMap: { [key: string]: number } = {
  '100g': 29.9,
  '200g': 39.9,
  '500g': 89.9
};

export function CheckoutPage({ isOpen, onClose, onCartUpdate, flavor, portion, initialQuantity, onRequestPackagingFeedback }: CheckoutPageProps) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<LastOrder | null>(null);

  // 每次打开时重置状态
  useEffect(() => {
    if (isOpen) {
      setQuantity(initialQuantity);
      setOrderSuccess(false);
      setCompletedOrder(null);
    }
  }, [isOpen, initialQuantity]);

  // 数量变化时同步给主页
  useEffect(() => {
    if (isOpen) {
      onCartUpdate(quantity);
    }
  }, [quantity, isOpen]);

  const unitPrice = priceMap[portion] || 39.9;
  const subtotal = unitPrice * quantity;
  const shipping = quantity > 0 && subtotal >= 59 ? 0 : quantity > 0 ? 10 : 0;
  const total = subtotal + shipping;
  const canSubmit = quantity > 0;

  const handleIncrease = () => setQuantity(prev => prev + 1);

  const handleDecrease = () => {
    setQuantity(prev => Math.max(0, prev - 1));
  };

  const handleClearCart = () => {
    setQuantity(0);
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    const order: LastOrder = {
      orderId: generateOrderId(),
      flavor,
      portion,
      quantity,
      total,
      orderedAt: Date.now(),
    };
    saveLastOrder(order);
    appendOrderHistory(order);
    setCompletedOrder(order);
    setOrderSuccess(true);
  };

  const finishCheckout = () => {
    onCartUpdate(0);
    setOrderSuccess(false);
    setCompletedOrder(null);
    onClose();
  };

  const goPackagingFeedback = () => {
    if (!completedOrder) return;
    onRequestPackagingFeedback?.(completedOrder);
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed inset-0 z-[100] max-w-[393px] mx-auto"
      style={{ background: 'linear-gradient(180deg, #1A100B 0%, #2D1B16 100%)' }}
    >
      {/* Top Navigation - Floating */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="absolute top-0 left-0 right-0 z-50 px-4 flex items-center justify-between"
        style={{ paddingTop: '52px' }}
      >
        <motion.button
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-full"
          style={{
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
          }}
          whileTap={{ scale: 0.88 }}
          transition={{ duration: 0.1 }}
        >
          <ChevronLeft className="w-5 h-5" style={{ color: '#F8F2EB' }} />
        </motion.button>

        <span className="text-base font-bold" style={{ color: '#F8F2EB' }}>
          购物车结算
        </span>

        <motion.button
          onClick={handleClearCart}
          className="h-8 px-3 rounded-full flex items-center gap-1.5 text-sm"
          style={{
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            color: '#F8F2EB',
            boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
          }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.1 }}
        >
          <Trash2 className="w-3.5 h-3.5" />
          清空
        </motion.button>
      </motion.div>

      {/* Main Content */}
      <div className="pt-[110px] pb-32 px-5 h-full overflow-y-auto">

        {/* Product Item */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="rounded-[24px] p-4 mb-6"
          style={{
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
          }}
        >
          <div className="flex gap-4">
            <div className="w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 bg-white/5">
              <img src={productImage} alt="自贡冷吃兔" className="w-full h-full object-cover" />
            </div>

            <div className="flex-1">
              <h3 className="font-bold mb-2" style={{ color: '#F8F2EB' }}>
                自贡古法冷吃兔
              </h3>
              <p className="text-sm mb-3" style={{ color: '#E0E0E0', opacity: 0.7 }}>
                {flavor} · {portion}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Decrease / Trash button */}
                  <motion.button
                    onClick={handleDecrease}
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{
                      backdropFilter: 'blur(10px)',
                      backgroundColor: quantity === 1
                        ? 'rgba(230, 74, 25, 0.15)'
                        : 'rgba(255, 255, 255, 0.1)',
                      border: quantity === 1
                        ? '1px solid rgba(230, 74, 25, 0.3)'
                        : 'none',
                    }}
                    whileTap={{ scale: 0.88 }}
                    transition={{ duration: 0.1 }}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {quantity === 1 ? (
                        <motion.span
                          key="trash"
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Trash2 className="w-3.5 h-3.5" style={{ color: '#E64A19' }} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="minus"
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Minus className="w-4 h-4" style={{ color: '#F8F2EB' }} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  <motion.span
                    key={quantity}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-8 text-center font-medium"
                    style={{
                      color: quantity === 0 ? 'rgba(248,242,235,0.3)' : '#F8F2EB',
                    }}
                  >
                    {quantity}
                  </motion.span>

                  <motion.button
                    onClick={handleIncrease}
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{
                      backdropFilter: 'blur(10px)',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ duration: 0.1 }}
                  >
                    <Plus className="w-4 h-4" style={{ color: '#F8F2EB' }} />
                  </motion.button>
                </div>

                <motion.div
                  key={subtotal}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-bold text-lg"
                  style={{ color: quantity === 0 ? 'rgba(248,242,235,0.3)' : '#E64A19' }}
                >
                  ¥{subtotal.toFixed(1)}
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Settlement Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="rounded-[24px] p-5"
          style={{
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(255, 255, 255, 0.12)',
            opacity: canSubmit ? 1 : 0.4,
            transition: 'opacity 0.3s',
          }}
        >
          <h3 className="font-bold mb-4" style={{ color: '#F8F2EB' }}>结算信息</h3>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm" style={{ color: '#E0E0E0', opacity: 0.7 }}>小计</span>
              <span style={{ color: '#F8F2EB' }}>¥{subtotal.toFixed(1)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm" style={{ color: '#E0E0E0', opacity: 0.7 }}>
                运费
                {subtotal >= 59 && quantity > 0 && (
                  <span className="ml-2 text-xs" style={{ color: '#E64A19' }}>（满59包邮）</span>
                )}
              </span>
              <span style={{ color: shipping === 0 && quantity > 0 ? '#E64A19' : '#F8F2EB' }}>
                {quantity === 0 ? '—' : shipping === 0 ? '免运费' : `¥${shipping}`}
              </span>
            </div>

            <div className="h-px my-3" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />

            <div className="flex justify-between items-center">
              <span className="font-bold" style={{ color: '#F8F2EB' }}>实付</span>
              <span className="font-bold text-xl" style={{ color: '#E64A19' }}>
                {quantity === 0 ? '¥0' : `¥${total.toFixed(1)}`}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Submit Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
        className="absolute bottom-0 left-0 right-0 px-5 py-6"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(26, 16, 11, 0.95) 20%, rgba(26, 16, 11, 1) 100%)'
        }}
      >
        <motion.button
          onClick={handleSubmit}
          className="w-full h-12 rounded-[24px] font-medium"
          style={{
            background: canSubmit
              ? 'linear-gradient(90deg, #E64A19 0%, #D35400 100%)'
              : 'rgba(255, 255, 255, 0.08)',
            color: canSubmit ? '#F8F2EB' : 'rgba(248, 242, 235, 0.3)',
            border: canSubmit ? 'none' : '1px solid rgba(255,255,255,0.1)',
            cursor: canSubmit ? 'pointer' : 'not-allowed',
            transition: 'background 0.3s, color 0.3s',
          }}
          whileTap={canSubmit ? { scale: 0.95 } : {}}
          transition={{ duration: 0.1 }}
        >
          {canSubmit ? `提交订单 ¥${total.toFixed(1)}` : '请添加商品后下单'}
        </motion.button>
      </motion.div>

      {/* Order Success Overlay */}
      <AnimatePresence>
        {orderSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[200] flex flex-col items-center justify-center px-8"
            style={{
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              backgroundColor: 'rgba(26, 16, 11, 0.75)',
            }}
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.05 }}
              className="w-full rounded-[32px] p-8 flex flex-col items-center text-center"
              style={{
                backdropFilter: 'blur(20px)',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
              }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.2 }}
                className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
                style={{ backgroundColor: 'rgba(76, 217, 100, 0.15)', border: '1px solid rgba(76,217,100,0.3)' }}
              >
                <CheckCircle className="w-8 h-8" style={{ color: '#4CD964' }} />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl font-bold mb-2"
                style={{ color: '#F8F2EB' }}
              >
                订单提交成功
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.38 }}
                className="text-sm mb-1"
                style={{ color: 'rgba(248,242,235,0.6)' }}
              >
                {flavor} · {portion} × {quantity}
              </motion.p>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.44 }}
                className="text-2xl font-bold mt-3 mb-6"
                style={{ color: '#E64A19' }}
              >
                ¥{total.toFixed(1)}
              </motion.p>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.48, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                onClick={goPackagingFeedback}
                className="w-full h-11 rounded-[22px] font-medium text-sm flex items-center justify-center gap-2 mb-3"
                style={{
                  background: 'linear-gradient(90deg, #E64A19 0%, #D35400 100%)',
                  color: '#F8F2EB',
                  cursor: 'pointer',
                  WebkitTapHighlightColor: 'transparent',
                  touchAction: 'manipulation',
                }}
                whileTap={{
                  scale: 0.9,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
                  transition: { type: 'spring', stiffness: 520, damping: 28 },
                }}
              >
                <Package className="w-4 h-4" />
                包装与物流反馈
              </motion.button>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.56, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                onClick={finishCheckout}
                className="w-full h-11 rounded-[22px] font-medium text-sm"
                style={{
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#F8F2EB',
                  cursor: 'pointer',
                  WebkitTapHighlightColor: 'transparent',
                  touchAction: 'manipulation',
                }}
                whileTap={{
                  scale: 0.9,
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  transition: { type: 'spring', stiffness: 520, damping: 28 },
                }}
              >
                完成，返回首页
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
