import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ShoppingCart } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ConfigDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (flavor: string, portion: string) => void;
  initialFlavor?: string;
  initialPortion?: string;
}

const flavors = ['麻辣', '五香', '藤椒'];
const portions = [
  { weight: '100g', price: 29.9 },
  { weight: '200g', price: 39.9 },
  { weight: '500g', price: 89.9 }
];

export function ConfigDrawer({ isOpen, onClose, onConfirm, initialFlavor = '', initialPortion = '' }: ConfigDrawerProps) {
  const [selectedFlavor, setSelectedFlavor] = useState(initialFlavor);
  const [selectedPortion, setSelectedPortion] = useState(initialPortion);
  const [errors, setErrors] = useState({ flavor: false, portion: false });
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setSelectedFlavor(initialFlavor);
      setSelectedPortion(initialPortion);
      setErrors({ flavor: false, portion: false });
      setShakeKey(0);
    }
  }, [isOpen, initialFlavor, initialPortion]);

  const isComplete = selectedFlavor && selectedPortion;

  const handleConfirm = () => {
    const newErrors = {
      flavor: !selectedFlavor,
      portion: !selectedPortion,
    };
    if (newErrors.flavor || newErrors.portion) {
      setErrors(newErrors);
      setShakeKey(k => k + 1);
      return;
    }
    onConfirm(selectedFlavor, selectedPortion);
    onClose();
  };

  const shakeVariants = {
    idle: { x: 0 },
    shake: {
      x: [0, -6, 6, -5, 5, -3, 3, 0],
      transition: { duration: 0.45, ease: 'easeInOut' }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-[60]"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'tween', duration: 0.34, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed bottom-0 left-0 right-0 z-[999] max-w-[393px] mx-auto"
            style={{
              height: '500px',
              borderTopLeftRadius: '40px',
              borderTopRightRadius: '40px',
              backdropFilter: 'blur(20px)',
              backgroundColor: 'rgba(45, 27, 22, 0.5)',
              boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.3)'
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4">
              <h3 className="text-xl font-bold" style={{ color: '#F8F2EB' }}>
                自由配置
              </h3>
              <motion.button
                onClick={onClose}
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{
                  backdropFilter: 'blur(10px)',
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.1 }}
              >
                <X className="w-4 h-4" style={{ color: '#F8F2EB' }} />
              </motion.button>
            </div>

            {/* Content */}
            <div className="px-6 pb-6 space-y-6">

              {/* Flavor Selection */}
              <div>
                <motion.div
                  key={`flavor-label-${shakeKey}`}
                  variants={shakeVariants}
                  initial={false}
                  animate={errors.flavor ? 'shake' : 'idle'}
                  className="flex items-center gap-2 mb-3"
                >
                  <h4
                    className="text-sm font-medium"
                    style={{ color: errors.flavor ? '#FFD60A' : '#F8F2EB', opacity: errors.flavor ? 1 : 0.8, transition: 'color 0.2s' }}
                  >
                    选择口味
                  </h4>
                  <AnimatePresence>
                    {errors.flavor && (
                      <motion.span
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-xs"
                        style={{ color: '#FFD60A' }}
                      >
                        请选择口味
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
                <div className="flex gap-3">
                  {flavors.map((flavor) => (
                    <motion.button
                      key={flavor}
                      onClick={() => {
                        setSelectedFlavor(flavor);
                        setErrors(e => ({ ...e, flavor: false }));
                      }}
                      className="flex-1 h-[44px] rounded-[22px] flex items-center justify-center gap-2 font-medium"
                      style={{
                        backdropFilter: 'blur(10px)',
                        backgroundColor: selectedFlavor === flavor
                          ? 'rgba(255, 255, 255, 0.2)'
                          : 'rgba(255, 255, 255, 0.1)',
                        border: selectedFlavor === flavor
                          ? '2px solid transparent'
                          : errors.flavor ? '1px solid rgba(255, 214, 10, 0.4)' : 'none',
                        backgroundImage: selectedFlavor === flavor
                          ? 'linear-gradient(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)), linear-gradient(90deg, #E64A19, #D35400)'
                          : 'none',
                        backgroundOrigin: 'border-box',
                        backgroundClip: 'padding-box, border-box',
                        color: selectedFlavor === flavor ? '#F8F2EB' : '#E0E0E0',
                        fontSize: '14px',
                        fontWeight: selectedFlavor === flavor ? 'bold' : 'normal',
                        padding: '16px',
                      }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.1 }}
                    >
                      {flavor}
                      {selectedFlavor === flavor && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Check className="w-4 h-4" style={{ color: '#E64A19' }} />
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Portion Selection */}
              <div>
                <motion.div
                  key={`portion-label-${shakeKey}`}
                  variants={shakeVariants}
                  initial={false}
                  animate={errors.portion ? 'shake' : 'idle'}
                  className="flex items-center gap-2 mb-3"
                >
                  <h4
                    className="text-sm font-medium"
                    style={{ color: errors.portion ? '#FFD60A' : '#F8F2EB', opacity: errors.portion ? 1 : 0.8, transition: 'color 0.2s' }}
                  >
                    选择份量
                  </h4>
                  <AnimatePresence>
                    {errors.portion && (
                      <motion.span
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-xs"
                        style={{ color: '#FFD60A' }}
                      >
                        请选择份量
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
                <div className="space-y-3">
                  {portions.map((portion) => (
                    <motion.button
                      key={portion.weight}
                      onClick={() => {
                        setSelectedPortion(portion.weight);
                        setErrors(e => ({ ...e, portion: false }));
                      }}
                      className="w-full h-[48px] rounded-[22px] flex items-center justify-between px-4"
                      style={{
                        backdropFilter: 'blur(10px)',
                        backgroundColor: selectedPortion === portion.weight
                          ? 'rgba(255, 255, 255, 0.2)'
                          : 'rgba(255, 255, 255, 0.1)',
                        border: selectedPortion === portion.weight
                          ? '2px solid transparent'
                          : errors.portion ? '1px solid rgba(255, 214, 10, 0.4)' : 'none',
                        backgroundImage: selectedPortion === portion.weight
                          ? 'linear-gradient(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)), linear-gradient(90deg, #E64A19, #D35400)'
                          : 'none',
                        backgroundOrigin: 'border-box',
                        backgroundClip: 'padding-box, border-box',
                      }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.1 }}
                    >
                      <span
                        className="font-medium"
                        style={{
                          color: selectedPortion === portion.weight ? '#F8F2EB' : '#E0E0E0',
                          fontSize: '14px',
                          fontWeight: selectedPortion === portion.weight ? 'bold' : 'normal',
                        }}
                      >
                        {portion.weight}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className="font-bold text-lg"
                          style={{ color: selectedPortion === portion.weight ? '#E64A19' : '#F8F2EB' }}
                        >
                          ¥{portion.price}
                        </span>
                        {selectedPortion === portion.weight && (
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Check className="w-4 h-4" style={{ color: '#E64A19' }} />
                          </motion.div>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Confirm Button */}
            <div className="absolute bottom-0 left-0 right-0 px-6 pb-8">
              <motion.button
                onClick={handleConfirm}
                className="w-full h-12 rounded-[24px] font-medium flex items-center justify-center gap-2"
                style={{
                  background: isComplete
                    ? 'linear-gradient(90deg, #E64A19 0%, #D35400 100%)'
                    : 'rgba(255, 255, 255, 0.1)',
                  color: isComplete ? '#F8F2EB' : 'rgba(248, 242, 235, 0.4)',
                  border: isComplete ? 'none' : '1px solid rgba(255,255,255,0.12)',
                  transition: 'background 0.25s, color 0.25s',
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.1 }}
              >
                {isComplete && <ShoppingCart className="w-5 h-5" />}
                {isComplete ? '确认并加入购物车' : `请选择${!selectedFlavor ? '口味' : ''}${!selectedFlavor && !selectedPortion ? '和' : ''}${!selectedPortion ? '份量' : ''}`}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
