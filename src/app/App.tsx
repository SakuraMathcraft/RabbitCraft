import { motion, AnimatePresence } from 'motion/react';
import { Play, Flame, ChefHat, ShoppingCart, Share2, ScrollText } from 'lucide-react';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { ConfigDrawer } from './components/ConfigDrawer';
import { Toast } from './components/Toast';
import { CheckoutPage } from './components/CheckoutPage';
import { PackagingFeedbackPage } from './components/PackagingFeedbackPage';
import { ReviewCommentsSection } from './components/ReviewCommentsSection';
import { RepurchaseBanner } from './components/RepurchaseBanner';
import { FeedbackHistorySheet } from './components/FeedbackHistorySheet';
import { OrderHistoryPage } from './components/OrderHistoryPage';
import {
  getLastOrder,
  getOrderHistory,
  getPackagingFeedbacks,
  shouldShowRepurchaseReminder,
  type LastOrder,
} from './lib/orderStorage';
import { shareProduct } from './lib/shareNative';
import productImage from '../assets/宣传展示.png';
import packageImage from '../assets/包装展示.png';

// 价格配置表
const priceMap: { [key: string]: number } = {
  '100g': 29.9,
  '200g': 39.9,
  '500g': 89.9
};

const SCENES = ['追剧', '下酒', '礼赠'] as const;
type Scene = (typeof SCENES)[number];

const SCENE_COPY: Record<Scene, { tagline: string; intro: string; specHint: string }> = {
  追剧: {
    tagline: '碎片时间 · 佐剧零食',
    intro:
      '盐都30年老卤慢熬，300℃高温煸炒锁香；小包装开袋即食，追剧不脏手。评论与调研中「追剧」均为高频场景切入点。',
    specHint: '推荐规格：100g / 200g 便携',
  },
  下酒: {
    tagline: '佐酒解腻 · 聚会分享',
    intro:
      '麻辣鲜香、耐嚼过瘾，适合佐酒与餐桌分享；中大规格更适合聚会场景。',
    specHint: '推荐规格：200g / 500g',
  },
  礼赠: {
    tagline: '特产伴手 · 礼盒体面',
    intro:
      '地域文化标签清晰，组合装与礼盒更适合探亲访友；包装形象直接影响礼赠体验与口碑。',
    specHint: '推荐规格：组合装 / 500g',
  },
};

export default function App() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [selectedPortion, setSelectedPortion] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [showWarningToast, setShowWarningToast] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeScene, setActiveScene] = useState<Scene>('追剧');
  const [feedbackOrder, setFeedbackOrder] = useState<LastOrder | null>(null);
  const [repurchaseVisible, setRepurchaseVisible] = useState(false);
  const [feedbackHistoryOpen, setFeedbackHistoryOpen] = useState(false);
  const [feedbackRefreshKey, setFeedbackRefreshKey] = useState(0);
  const [orderHistoryOpen, setOrderHistoryOpen] = useState(false);
  const [orderHistoryKey, setOrderHistoryKey] = useState(0);
  const [shareTip, setShareTip] = useState<'shared' | 'copied' | 'fail' | null>(null);
  const [commentFeedbackTip, setCommentFeedbackTip] = useState(false);
  const shareTipTimer = useRef<ReturnType<typeof setTimeout>>();
  const warningTimer = useRef<ReturnType<typeof setTimeout>>();
  const successTimer = useRef<ReturnType<typeof setTimeout>>();
  const commentFeedbackTimer = useRef<ReturnType<typeof setTimeout>>();

  const feedbackCount = useMemo(
    () => getPackagingFeedbacks().length,
    [feedbackRefreshKey]
  );

  const orderHistoryCount = useMemo(
    () => getOrderHistory().length,
    [orderHistoryKey]
  );

  useEffect(() => {
    const bump = () => setFeedbackRefreshKey((k) => k + 1);
    window.addEventListener('zgcct-feedback-updated', bump);
    return () => window.removeEventListener('zgcct-feedback-updated', bump);
  }, []);

  useEffect(() => {
    const bump = () => setOrderHistoryKey((k) => k + 1);
    window.addEventListener('zgcct-order-history-updated', bump);
    return () => window.removeEventListener('zgcct-order-history-updated', bump);
  }, []);

  const openFeedbackHistory = useCallback(() => {
    setFeedbackRefreshKey((k) => k + 1);
    setFeedbackHistoryOpen(true);
  }, []);

  const openOrderHistory = useCallback(() => {
    setOrderHistoryKey((k) => k + 1);
    setOrderHistoryOpen(true);
  }, []);

  const handleShareProduct = useCallback(async () => {
    const r = await shareProduct();
    if (r === 'cancelled') return;
    clearTimeout(shareTipTimer.current);
    if (r === 'shared') setShareTip('shared');
    else if (r === 'copied') setShareTip('copied');
    else setShareTip('fail');
    shareTipTimer.current = setTimeout(() => setShareTip(null), 2600);
  }, []);

  const refreshRepurchaseBanner = useCallback(() => {
    setRepurchaseVisible(shouldShowRepurchaseReminder());
  }, []);

  useEffect(() => {
    refreshRepurchaseBanner();
  }, [refreshRepurchaseBanner]);

  useEffect(() => {
    if (!isCheckoutOpen) {
      refreshRepurchaseBanner();
    }
  }, [isCheckoutOpen, refreshRepurchaseBanner]);

  // 计算当前价格（随选择份量变化）
  const currentPrice = selectedPortion ? priceMap[selectedPortion] : 39.9;

  // 是否已选择规格
  const hasSelectedConfig = selectedFlavor && selectedPortion;

  // 确认选择规格
  const handleConfigConfirm = (flavor: string, portion: string) => {
    setSelectedFlavor(flavor);
    setSelectedPortion(portion);
  };

  // 结算页数量变化同步回主页
  const handleCartUpdate = (qty: number) => {
    setCartCount(qty);
  };

  const handleReorder = () => {
    const last = getLastOrder();
    if (!last) return;
    setSelectedFlavor(last.flavor);
    setSelectedPortion(last.portion);
    setCartCount(last.quantity);
    setIsCheckoutOpen(true);
    setRepurchaseVisible(false);
  };

  const handleOpenPackagingFeedback = useCallback((order: LastOrder) => {
    setCartCount(0);
    setFeedbackOrder(order);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setIsCheckoutOpen(false));
    });
  }, []);

  const handleCommentFeedbackRequest = useCallback(() => {
    const last = getLastOrder();
    if (!last) {
      clearTimeout(commentFeedbackTimer.current);
      setCommentFeedbackTip(true);
      commentFeedbackTimer.current = setTimeout(() => setCommentFeedbackTip(false), 2200);
      return;
    }
    handleOpenPackagingFeedback(last);
  }, [handleOpenPackagingFeedback]);

  // 添加至购物车
  const handleAddToCart = () => {
    if (!hasSelectedConfig) {
      clearTimeout(warningTimer.current);
      setShowWarningToast(true);
      warningTimer.current = setTimeout(() => setShowWarningToast(false), 2000);
      return;
    }

    // 如果已有购物车商品，直接跳转到结算页
    if (cartCount > 0) {
      setIsCheckoutOpen(true);
      return;
    }

    // 已选择规格，添加到购物车
    setCartCount(1);
    clearTimeout(successTimer.current);
    setShowSuccessToast(true);
    successTimer.current = setTimeout(() => setShowSuccessToast(false), 3000);
  };

  return (
    <div className="w-full h-screen overflow-hidden relative" style={{
      background: 'linear-gradient(180deg, #1A100B 0%, #2D1B16 100%)'
    }}>
      {/* iPhone 15 Pro Container */}
      <div className="w-full max-w-[393px] h-full mx-auto relative">

        <div
          className="pb-8 px-5 h-full overflow-y-auto"
          style={{ paddingTop: 'max(20px, env(safe-area-inset-top))' }}
        >

          <AnimatePresence>
            {repurchaseVisible && (
              <RepurchaseBanner
                visible={repurchaseVisible}
                onReorder={handleReorder}
                onDismiss={() => setRepurchaseVisible(false)}
              />
            )}
          </AnimatePresence>

          {/* Product Image Section */}
          <motion.div
            initial={{ filter: 'blur(20px)', opacity: 0 }}
            animate={{ filter: 'blur(0px)', opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative h-[380px] flex items-center justify-center mb-6"
          >
            <img
              src={productImage}
              alt="自贡冷吃兔"
              className="w-full h-full object-contain drop-shadow-2xl"
            />

            {/* Play Button Overlay */}
            <motion.button
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                backdropFilter: 'blur(10px)',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Play className="w-8 h-8 fill-white" style={{ color: '#F8F2EB' }} />
            </motion.button>
          </motion.div>

          {/* Product Title Section */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-[28px] font-bold mb-2" style={{
                color: '#F8F2EB',
                fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
              }}>
                自贡古法冷吃兔
              </h1>
              <p className="text-sm" style={{ color: '#F8F2EB', opacity: 0.7 }}>
                盐都非遗 · 鲜辣入骨
              </p>
              <p className="text-xs mt-2" style={{ color: 'rgba(248,242,235,0.55)' }}>
                {SCENE_COPY[activeScene].tagline}
              </p>
            </div>

            {/* Package Image */}
            <motion.div
              initial={{ opacity: 0, rotateY: -30 }}
              animate={{
                opacity: 1,
                rotateY: [-22, 22, -22],
                rotateZ: [-5, 5, -5],
                y: [0, -10, 0],
              }}
              transition={{
                opacity: { duration: 0.4, delay: 0.2 },
                rotateY: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
                rotateZ: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
                y: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
              }}
              className="w-[100px] h-[120px] flex-shrink-0 ml-4"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <img
                src={packageImage}
                alt="产品包装"
                className="w-full h-full object-contain"
              />
            </motion.div>
          </div>

          {/* 场景 Tab — 分段控件风格 */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mb-5 p-1 rounded-[22px] flex gap-1"
            style={{
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            {SCENES.map((s) => {
              const on = activeScene === s;
              return (
                <motion.button
                  key={s}
                  type="button"
                  onClick={() => setActiveScene(s)}
                  className="flex-1 py-2.5 rounded-[18px] text-sm font-medium text-center transition-colors"
                  style={{
                    background: on
                      ? 'linear-gradient(90deg, rgba(230, 74, 25, 0.85) 0%, rgba(211, 84, 0, 0.85) 100%)'
                      : 'transparent',
                    color: on ? '#F8F2EB' : 'rgba(248,242,235,0.55)',
                    boxShadow: on ? '0 2px 12px rgba(230,74,25,0.35)' : 'none',
                  }}
                  whileTap={{ scale: 0.97 }}
                >
                  {s}
                </motion.button>
              );
            })}
          </motion.div>
          <p className="text-[11px] mb-5 -mt-3 px-1" style={{ color: 'rgba(248,242,235,0.45)' }}>
            {SCENE_COPY[activeScene].specHint}
          </p>

          {/* Core Data Cards - 4 Frosted Glass Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="grid grid-cols-4 gap-2 mb-6"
          >
            {/* Net Weight - updates with selected portion */}
            <motion.div
              key={selectedPortion || 'default'}
              initial={{ opacity: 0.6, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              className="rounded-[20px] p-3 text-center"
              style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
            >
              <div className="text-[24px] font-bold mb-1" style={{ color: '#F8F2EB' }}>
                {selectedPortion ? parseInt(selectedPortion) : 200}
              </div>
              <div className="text-[11px]" style={{ color: '#F8F2EB', opacity: 0.6 }}>净含量(g)</div>
            </motion.div>

            {/* Spice Level */}
            <div
              className="rounded-[20px] p-3 text-center flex flex-col items-center justify-center"
              style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
            >
              <Flame className="w-6 h-6 mb-1" style={{ color: '#E64A19' }} />
              <div className="text-[11px]" style={{ color: '#F8F2EB', opacity: 0.6 }}>中辣</div>
            </div>

            {/* Cooking Method */}
            <div
              className="rounded-[20px] p-3 text-center flex flex-col items-center justify-center"
              style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
            >
              <ChefHat className="w-6 h-6 mb-1" style={{ color: '#F8F2EB' }} />
              <div className="text-[11px]" style={{ color: '#F8F2EB', opacity: 0.6 }}>冷吃卤制</div>
            </div>

            {/* Price - updates with selected portion */}
            <motion.div
              key={currentPrice}
              initial={{ opacity: 0.6, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              className="rounded-[20px] p-3 text-center"
              style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
            >
              <div className="text-[24px] font-bold mb-1" style={{ color: '#E64A19' }}>
                {currentPrice}
              </div>
              <div className="text-[11px]" style={{ color: '#F8F2EB', opacity: 0.6 }}>价格(¥)</div>
            </motion.div>
          </motion.div>

          {/* Product Introduction Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="mb-6"
          >
            <h2 className="text-base font-bold mb-3" style={{ color: '#F8F2EB' }}>介绍</h2>
            <p
              key={activeScene}
              className="text-[13px] leading-[1.5]"
              style={{ color: '#F8F2EB', opacity: 0.8 }}
            >
              {SCENE_COPY[activeScene].intro}
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <motion.button
              type="button"
              onClick={openOrderHistory}
              className="py-3 px-3 rounded-[20px] flex flex-col items-center justify-center gap-1 text-xs font-medium"
              style={{
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#F8F2EB',
              }}
              whileTap={{ scale: 0.98 }}
            >
              <ScrollText className="w-5 h-5 opacity-90" />
              <span className="flex items-center gap-1.5">
                订单历史
                {orderHistoryCount > 0 ? (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                    style={{ backgroundColor: 'rgba(230, 74, 25, 0.4)', color: '#F8F2EB' }}
                  >
                    {orderHistoryCount}
                  </span>
                ) : null}
              </span>
            </motion.button>
            <motion.button
              type="button"
              onClick={handleShareProduct}
              className="py-3 px-3 rounded-[20px] flex flex-col items-center justify-center gap-1 text-xs font-medium"
              style={{
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#F8F2EB',
              }}
              whileTap={{ scale: 0.98 }}
            >
              <Share2 className="w-5 h-5 opacity-90" />
              分享微信/QQ
            </motion.button>
          </div>

          <motion.button
            type="button"
            onClick={openFeedbackHistory}
            className="w-full mb-5 py-3 px-4 rounded-[20px] flex items-center justify-center gap-2 text-sm font-medium"
            style={{
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              color: '#F8F2EB',
            }}
            whileTap={{ scale: 0.98 }}
          >
            我的包装反馈
            {feedbackCount > 0 ? (
              <span
                className="text-xs px-2 py-0.5 rounded-full font-semibold"
                style={{ backgroundColor: 'rgba(230, 74, 25, 0.35)', color: '#F8F2EB' }}
              >
                {feedbackCount}
              </span>
            ) : null}
          </motion.button>

          <ReviewCommentsSection onRequestPackagingFeedback={handleCommentFeedbackRequest} />
        </div>

        {/* Bottom Action Bar - Fixed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="absolute bottom-0 left-0 right-0 px-5 py-6"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(26, 16, 11, 0.95) 20%, rgba(26, 16, 11, 1) 100%)'
          }}
        >
          <div className="flex gap-3">
            {/* Custom Configuration Button */}
            <motion.button
              className="rounded-[24px] h-12 px-6 flex items-center justify-center font-medium"
              style={{
                backdropFilter: 'blur(16px)',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#F8F2EB'
              }}
              whileTap={{ scale: 0.94, backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
              transition={{ duration: 0.1 }}
              onClick={() => setIsDrawerOpen(true)}
            >
              自由配置
            </motion.button>

            {/* Add to Cart / Checkout Button */}
            <motion.button
              className="flex-1 rounded-[24px] h-12 px-6 flex items-center justify-center gap-2 font-medium relative"
              style={{
                background: hasSelectedConfig
                  ? 'linear-gradient(90deg, #E64A19 0%, #D35400 100%)'
                  : 'rgba(230, 74, 25, 0.5)',
                color: '#F8F2EB',
                opacity: hasSelectedConfig ? 1 : 0.65,
              }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.1 }}
              onClick={handleAddToCart}
            >
              {cartCount > 0 && <ShoppingCart className="w-5 h-5" />}
              <span>
                {cartCount > 0 ? '去结算' : `添加至购物车 ¥${currentPrice}`}
              </span>
              {cartCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: '#E64A19', color: '#FFFFFF' }}
                >
                  {cartCount}
                </motion.div>
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Configuration Drawer */}
      <ConfigDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onConfirm={handleConfigConfirm}
        initialFlavor={selectedFlavor}
        initialPortion={selectedPortion}
      />

      {/* Toasts */}
      <Toast type="warning" message="请先选择口味和份量！" isVisible={showWarningToast} />
      <Toast type="success" message="已加入购物车！" isVisible={showSuccessToast} />
      <Toast
        type={shareTip === 'fail' ? 'warning' : 'success'}
        message={
          shareTip === 'copied'
            ? '已复制文案与链接，可粘贴到微信或 QQ'
            : shareTip === 'fail'
              ? '分享不可用，请重试或手动复制链接'
              : '已调起系统分享（可选微信、QQ 等）'
        }
        isVisible={shareTip === 'shared' || shareTip === 'copied' || shareTip === 'fail'}
        zIndex={200}
      />
      <Toast
        type="warning"
        message="请先完成下单，再提交包装或物流反馈"
        isVisible={commentFeedbackTip}
        zIndex={200}
      />

      {/* Checkout Page */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <CheckoutPage
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            onCartUpdate={handleCartUpdate}
            flavor={selectedFlavor}
            portion={selectedPortion}
            initialQuantity={cartCount}
            onRequestPackagingFeedback={handleOpenPackagingFeedback}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {feedbackOrder && (
          <motion.div
            key={feedbackOrder.orderId}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[115] max-w-[393px] mx-auto"
            style={{ background: 'linear-gradient(180deg, #1A100B 0%, #2D1B16 100%)' }}
          >
            <PackagingFeedbackPage
              order={feedbackOrder}
              onOpenHistory={openFeedbackHistory}
              onClose={() => {
                setFeedbackOrder(null);
                refreshRepurchaseBanner();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <FeedbackHistorySheet
        isOpen={feedbackHistoryOpen}
        onClose={() => setFeedbackHistoryOpen(false)}
        refreshKey={feedbackRefreshKey}
      />

      <OrderHistoryPage
        isOpen={orderHistoryOpen}
        onClose={() => setOrderHistoryOpen(false)}
        refreshKey={orderHistoryKey}
      />
    </div>
  );
}
