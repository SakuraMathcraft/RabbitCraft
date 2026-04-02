import { motion } from 'motion/react';
import { AlertTriangle, Star, ThumbsUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type SentimentFilter = '好评' | '中评' | '差评';
type AspectFilter = '全部' | '口味' | '包装' | '物流' | '性价比';
type ReviewSentiment = Exclude<SentimentFilter, '全部'>;

interface ReviewRecord {
  id: string;
  user: string;
  stars: number;
  sku: string;
  text: string;
  likes: number;
  tags: string[];
  sentiment: ReviewSentiment;
  aspect: Exclude<AspectFilter, '全部'>;
}

interface ReviewCommentsSectionProps {
  onRequestPackagingFeedback: () => void;
}

const LIKE_STORAGE_KEY = 'zgcct_review_likes_v1';

/** 模拟电商评论抽样，支持本地点赞与结构化筛选 */
const AGG = {
  goodRate: 98.6,
  countLabel: '1.2万+',
  aspects: [
    { label: '口味', pos: 96.2 },
    { label: '包装', pos: 91.3, neg: 8.7 },
    { label: '物流', pos: 93.7 },
    { label: '性价比', pos: 88.5 },
  ],
  hotTags: ['好吃', '回购', '麻辣过瘾', '包装严实', '第N次买', '下酒', '追剧零食', '送礼'],
};

const SENTIMENTS: SentimentFilter[] = ['好评', '中评', '差评'];
const ASPECTS: AspectFilter[] = ['全部', '口味', '包装', '物流', '性价比'];
const TOTAL_REVIEW_COUNT = 12048;

const SENTIMENT_TOTALS: Record<SentimentFilter, number> = {
  好评: 11879,
  中评: 121,
  差评: 48,
};

const ASPECT_TOTALS: Record<SentimentFilter, Record<Exclude<AspectFilter, '全部'>, number>> = {
  好评: {
    口味: 4126,
    包装: 2633,
    物流: 2489,
    性价比: 2631,
  },
  中评: {
    口味: 38,
    包装: 31,
    物流: 26,
    性价比: 26,
  },
  差评: {
    口味: 11,
    包装: 17,
    物流: 12,
    性价比: 8,
  },
};

const SAMPLES: ReviewRecord[] = [
  { id: 'r1', user: '京**豆', stars: 5, sku: '麻辣 · 200g', text: '第三次回购了，追剧必备，辣度刚好。包装这次很严实，没有漏油。', likes: 2847, tags: ['回购', '追剧', '包装'], sentiment: '好评', aspect: '口味' },
  { id: 'r2', user: '沪**鱼', stars: 5, sku: '五香 · 100g', text: '给老家亲戚带的，礼盒体面，长辈说味道正。物流两天到，送礼很稳。', likes: 1203, tags: ['礼赠', '物流'], sentiment: '好评', aspect: '物流' },
  { id: 'r3', user: '渝**卷', stars: 5, sku: '礼盒装', text: '礼盒比预期扎实，里面分隔稳，送人拿得出手，到家没有磕碰。', likes: 638, tags: ['礼赠', '包装'], sentiment: '好评', aspect: '包装' },
  { id: 'r4', user: '湘**桃', stars: 4, sku: '组合装', text: '组合装适合第一次尝试，三种味道都有，价格比单买划算一点。', likes: 529, tags: ['组合装', '性价比'], sentiment: '好评', aspect: '性价比' },
  { id: 'r5', user: '陕**团', stars: 5, sku: '藤椒 · 200g', text: '藤椒味提神但不冲，肉感紧实，越嚼越香，办公室同事都来问链接。', likes: 487, tags: ['办公室', '口味'], sentiment: '好评', aspect: '口味' },
  { id: 'r6', user: '闽**柚', stars: 4, sku: '麻辣 · 100g', text: '小包装放包里很方便，周末出游带着吃很省事，到货也挺快。', likes: 362, tags: ['便携', '物流'], sentiment: '好评', aspect: '物流' },
  { id: 'r7', user: '津**夏', stars: 5, sku: '礼盒装', text: '外箱和内托都挺稳，送客户没有廉价感，包装质感比想象中好。', likes: 455, tags: ['送礼', '包装'], sentiment: '好评', aspect: '包装' },
  { id: 'r8', user: '桂**糖', stars: 4, sku: '麻辣 · 500g', text: '大份量聚会很够吃，算下来单价能接受，朋友们都觉得划算。', likes: 418, tags: ['聚会', '性价比'], sentiment: '好评', aspect: '性价比' },
  { id: 'r9', user: '滇**禾', stars: 5, sku: '五香 · 200g', text: '五香这款更耐吃，咸香平衡，家里老人也能接受，不会只剩辣。', likes: 392, tags: ['五香', '家人'], sentiment: '好评', aspect: '口味' },
  { id: 'r10', user: '琼**乐', stars: 4, sku: '组合装', text: '周一买周三就收到了，外地配送比预期快，冰袋和缓冲都到位。', likes: 275, tags: ['配送快', '省外'], sentiment: '好评', aspect: '物流' },
  { id: 'r11', user: '甘**麦', stars: 5, sku: '礼盒装', text: '开箱没有异味，独立袋排得整齐，整体看上去很像成熟品牌。', likes: 319, tags: ['整洁', '品牌感'], sentiment: '好评', aspect: '包装' },
  { id: 'r12', user: '黑**芽', stars: 4, sku: '尝鲜装', text: '第一次买用券后很友好，尝鲜成本不高，吃完再决定回购也不亏。', likes: 244, tags: ['尝鲜', '价格友好'], sentiment: '好评', aspect: '性价比' },

  { id: 'r13', user: '川**辣', stars: 3, sku: '藤椒 · 500g', text: '下酒一绝，分量足，但价格再友好一点会更愿意常备。', likes: 956, tags: ['下酒', '性价比'], sentiment: '中评', aspect: '性价比' },
  { id: 'r14', user: '粤**仔', stars: 3, sku: '麻辣 · 100g', text: '尝鲜装很友好，辣香也够，但肉感略碎一些，整体还行。', likes: 367, tags: ['尝鲜装', '口味'], sentiment: '中评', aspect: '口味' },
  { id: 'r15', user: '豫**禾', stars: 3, sku: '五香 · 200g', text: '封袋完整，外观也干净，就是内衬支撑一般，运输时有些挤压痕迹。', likes: 198, tags: ['轻微压痕', '包装'], sentiment: '中评', aspect: '包装' },
  { id: 'r16', user: '皖**舟', stars: 3, sku: '麻辣 · 200g', text: '下单到签收用了三天，不算太慢，但如果节日前能再稳一点会更好。', likes: 176, tags: ['物流一般', '时效'], sentiment: '中评', aspect: '物流' },
  { id: 'r17', user: '宁**谷', stars: 3, sku: '藤椒 · 200g', text: '藤椒味还可以，不过后劲没我想象中足，喜欢重口的可能会觉得一般。', likes: 162, tags: ['藤椒', '轻辣'], sentiment: '中评', aspect: '口味' },
  { id: 'r18', user: '晋**露', stars: 3, sku: '礼盒装', text: '礼盒外观好看，但里层固定还有提升空间，快递途中稍微有点移位。', likes: 141, tags: ['礼盒', '内托'], sentiment: '中评', aspect: '包装' },
  { id: 'r19', user: '青**栀', stars: 3, sku: '五香 · 100g', text: '省外到货第四天才收到，不算离谱，就是没有宣传里那么快。', likes: 133, tags: ['省外', '时效'], sentiment: '中评', aspect: '物流' },
  { id: 'r20', user: '吉**笙', stars: 3, sku: '组合装', text: '活动价买着还行，原价的话会再比较一下别的品牌。', likes: 149, tags: ['活动价', '观望'], sentiment: '中评', aspect: '性价比' },
  { id: 'r21', user: '赣**桥', stars: 3, sku: '麻辣 · 500g', text: '麻辣味香是香，但吃到后面略油，配饭更合适，单吃会有点腻。', likes: 174, tags: ['偏油', '口味'], sentiment: '中评', aspect: '口味' },
  { id: 'r22', user: '苏**杉', stars: 3, sku: '礼盒装', text: '箱体没有破损，不过提手位置的细节一般，送礼差一点精致感。', likes: 118, tags: ['提手', '细节'], sentiment: '中评', aspect: '包装' },
  { id: 'r23', user: '辽**枫', stars: 3, sku: '麻辣 · 100g', text: '同城次日达没实现，隔天晚上才到，不过客服解释得还算及时。', likes: 126, tags: ['配送波动', '客服'], sentiment: '中评', aspect: '物流' },
  { id: 'r24', user: '冀**枝', stars: 3, sku: '组合装', text: '份量说得过去，但和常买的熟食比还是略贵，适合偶尔解馋。', likes: 138, tags: ['略贵', '偶尔买'], sentiment: '中评', aspect: '性价比' },

  { id: 'r25', user: '苏**酱', stars: 2, sku: '麻辣 · 200g', text: '外箱没坏，但内袋有点渗油，拆开手上全是油，包装还得继续优化。', likes: 168, tags: ['漏油', '包装'], sentiment: '差评', aspect: '包装' },
  { id: 'r26', user: '浙**喵', stars: 2, sku: '五香 · 200g', text: '味道其实不错，就是快递慢了两天，到手时外包装也有压痕，体验打折。', likes: 123, tags: ['物流慢', '压痕'], sentiment: '差评', aspect: '物流' },
  { id: 'r27', user: '鲁**面', stars: 2, sku: '藤椒 · 100g', text: '藤椒香气有，但后段偏咸，兔丁也比较碎，这个口味我不会回购。', likes: 214, tags: ['藤椒', '口味'], sentiment: '差评', aspect: '口味' },
  { id: 'r28', user: '闽**青', stars: 2, sku: '礼盒装', text: '礼盒看着体面，不过内托固定一般，运输后有点位移，建议升级缓冲结构。', likes: 88, tags: ['礼盒', '包装'], sentiment: '差评', aspect: '包装' },
  { id: 'r29', user: '鄂**梨', stars: 2, sku: '组合装', text: '分量不算少，但这个价格放在零食里还是偏高，活动力度小的时候不太想复购。', likes: 131, tags: ['价格偏高', '复购犹豫'], sentiment: '差评', aspect: '性价比' },
  { id: 'r30', user: '云**青', stars: 2, sku: '麻辣 · 500g', text: '辣味比较单一，香料层次不够，越吃越腻，跟评论区说的差距有点大。', likes: 104, tags: ['口味落差', '偏腻'], sentiment: '差评', aspect: '口味' },
  { id: 'r31', user: '蒙**果', stars: 2, sku: '五香 · 100g', text: '外层塑封有褶皱，拿来送人显得不够精致，包装观感需要提升。', likes: 96, tags: ['塑封', '观感'], sentiment: '差评', aspect: '包装' },
  { id: 'r32', user: '新**芒', stars: 2, sku: '麻辣 · 200g', text: '承诺两天到，结果四天才收货，中间物流信息更新也不及时。', likes: 119, tags: ['延迟', '信息滞后'], sentiment: '差评', aspect: '物流' },
  { id: 'r33', user: '藏**蓝', stars: 2, sku: '组合装', text: '优惠后还行，原价性价比不高，感觉更多是在为包装买单。', likes: 85, tags: ['原价偏高', '包装溢价'], sentiment: '差评', aspect: '性价比' },
  { id: 'r34', user: '贵**竹', stars: 2, sku: '藤椒 · 200g', text: '肉比较碎，啃起来不过瘾，藤椒味也没有预期鲜麻。', likes: 110, tags: ['肉碎', '不够麻'], sentiment: '差评', aspect: '口味' },
  { id: 'r35', user: '港**禾', stars: 2, sku: '礼盒装', text: '收到时盒角已经压瘪，虽然里面没坏，但作为礼盒这点不能接受。', likes: 99, tags: ['盒角压瘪', '礼赠'], sentiment: '差评', aspect: '包装' },
  { id: 'r36', user: '澳**沙', stars: 2, sku: '五香 · 200g', text: '配送站停留时间太久，天气热的时候更担心食品状态，物流体验不放心。', likes: 91, tags: ['停留久', '担心变质'], sentiment: '差评', aspect: '物流' },
];

function formatLikes(likes: number): string {
  return likes > 999 ? `${(likes / 1000).toFixed(1)}k` : String(likes);
}

function formatCount(value: number): string {
  if (value >= 10000) {
    return `${(value / 10000).toFixed(1)}万`;
  }
  return value.toLocaleString('zh-CN');
}

function formatCountCompact(value: number): string {
  if (value >= 10000) {
    return `${(value / 10000).toFixed(1)}万+`;
  }
  return `${value.toLocaleString('zh-CN')}+`;
}

export function ReviewCommentsSection({ onRequestPackagingFeedback }: ReviewCommentsSectionProps) {
  const [sentiment, setSentiment] = useState<SentimentFilter>('好评');
  const [aspect, setAspect] = useState<AspectFilter>('全部');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const sentimentCounts = useMemo(() => SENTIMENT_TOTALS, []);

  const aspectCounts = useMemo(() => {
    return ASPECTS.reduce<Record<AspectFilter, number>>((acc, item) => {
      acc[item] =
        item === '全部' ? SENTIMENT_TOTALS[sentiment] : ASPECT_TOTALS[sentiment][item];
      return acc;
    }, { 全部: 0, 口味: 0, 包装: 0, 物流: 0, 性价比: 0 });
  }, [sentiment]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LIKE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, boolean>;
      if (parsed && typeof parsed === 'object') {
        setLikedIds(parsed);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LIKE_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      /* ignore */
    }
  }, [likedIds]);

  useEffect(() => {
    if (sentiment === '差评' && aspect === '全部') {
      setAspect('包装');
    }
  }, [sentiment, aspect]);

  const filteredReviews = useMemo(() => {
    return SAMPLES.filter((item) => {
      const matchesSentiment = item.sentiment === sentiment;
      const matchesAspect = aspect === '全部' || item.aspect === aspect;
      return matchesSentiment && matchesAspect;
    });
  }, [aspect, sentiment]);

  const visibleCount = filteredReviews.length;
  const totalForCurrentFilter = aspect === '全部' ? SENTIMENT_TOTALS[sentiment] : ASPECT_TOTALS[sentiment][aspect];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.15 }}
      className="mb-24"
    >
      <div className="flex items-end justify-between mb-4">
        <h2 className="text-base font-bold" style={{ color: '#F8F2EB' }}>
          购买评论
        </h2>
        <span className="text-[11px]" style={{ color: 'rgba(248,242,235,0.45)' }}>
          数据为演示聚合
        </span>
      </div>

      <div
        className="rounded-[24px] p-4 mb-4"
        style={{
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-3xl font-bold tracking-[-0.04em]" style={{ color: '#E64A19' }}>
            {AGG.goodRate}%
          </span>
          <span className="text-sm" style={{ color: '#F8F2EB' }}>
            好评度
          </span>
          <span className="text-xs ml-auto" style={{ color: 'rgba(248,242,235,0.5)' }}>
            {formatCountCompact(TOTAL_REVIEW_COUNT)} 条评价
          </span>
        </div>
        <div className="space-y-2">
          {AGG.aspects.map((item) => (
            <div key={item.label} className="flex items-center gap-3 text-xs">
              <span className="w-10" style={{ color: 'rgba(248,242,235,0.6)' }}>
                {item.label}
              </span>
              <div className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/10">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.pos}%`,
                    background: 'linear-gradient(90deg, #E64A19, #D35400)',
                  }}
                />
              </div>
              <span style={{ color: 'rgba(248,242,235,0.75)' }}>{item.pos}% 正</span>
              {item.neg != null ? (
                <span style={{ color: 'rgba(255,180,160,0.7)' }}>{item.neg}% 负</span>
              ) : null}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {AGG.hotTags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-full text-[11px]"
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                color: 'rgba(248,242,235,0.75)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <div
          className="mb-3 p-1 rounded-[22px] flex gap-1"
          style={{
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
          }}
        >
          {SENTIMENTS.map((item) => {
            const active = item === sentiment;
            return (
              <motion.button
                key={item}
                type="button"
                layout
                onClick={() => setSentiment(item)}
                className="flex-1 py-2 rounded-[18px] text-center"
                style={{
                  background: active
                    ? 'linear-gradient(90deg, rgba(230, 74, 25, 0.85) 0%, rgba(211, 84, 0, 0.85) 100%)'
                    : 'transparent',
                  color: active ? '#F8F2EB' : 'rgba(248,242,235,0.55)',
                  boxShadow: active ? '0 2px 12px rgba(230,74,25,0.35)' : 'none',
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              >
                <span className="block text-sm font-medium">{item}</span>
                <span
                  className="block text-[10px] mt-0.5"
                  style={{ color: active ? 'rgba(248,242,235,0.78)' : 'rgba(248,242,235,0.4)' }}
                >
                  {formatCount(sentimentCounts[item])}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div
          className="rounded-[24px] p-3.5"
          style={{
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            backgroundColor: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {ASPECTS.map((item) => {
              const active = item === aspect;
              return (
                <motion.button
                  key={item}
                  type="button"
                  layout
                  onClick={() => setAspect(item)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap"
                  style={{
                    background: active ? 'rgba(230, 74, 25, 0.24)' : 'rgba(255,255,255,0.05)',
                    color: active ? '#F8F2EB' : 'rgba(248,242,235,0.58)',
                    border: active ? '1px solid rgba(230,74,25,0.45)' : '1px solid rgba(255,255,255,0.08)',
                  }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                >
                  {item}
                  <span className="ml-1 opacity-70">{formatCount(aspectCounts[item])}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span style={{ color: 'rgba(248,242,235,0.48)' }}>
              当前显示 {visibleCount} 条样本，代表约 {formatCount(totalForCurrentFilter)} 条{sentiment}
            </span>
            {sentiment === '差评' ? (
              <motion.button
                type="button"
                onClick={onRequestPackagingFeedback}
                className="px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium"
                style={{
                  backgroundColor: 'rgba(255, 159, 10, 0.16)',
                  color: '#FFD69C',
                  border: '1px solid rgba(255, 159, 10, 0.28)',
                }}
                whileTap={{ scale: 0.96 }}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                去反馈
              </motion.button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review, index) => {
            const liked = Boolean(likedIds[review.id]);
            const likeCount = review.likes + (liked ? 1 : 0);
            const isNegative = review.sentiment === '差评';

            return (
              <motion.div
                key={review.id}
                layout
                initial={{ opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.04, type: 'spring', stiffness: 260, damping: 24 }}
                className="rounded-[22px] p-4"
                style={{
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  backgroundColor: isNegative ? 'rgba(255, 107, 107, 0.08)' : 'rgba(255, 255, 255, 0.08)',
                  border: isNegative
                    ? '1px solid rgba(255, 159, 10, 0.18)'
                    : '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{
                      background: 'linear-gradient(135deg, rgba(230,74,25,0.4), rgba(255,255,255,0.15))',
                      color: '#F8F2EB',
                    }}
                  >
                    {review.user.slice(0, 1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm font-medium" style={{ color: '#F8F2EB' }}>
                        {review.user}
                      </span>
                      <div className="flex">
                        {Array.from({ length: review.stars }).map((_, starIndex) => (
                          <Star
                            key={starIndex}
                            className="w-3 h-3"
                            fill="#fbbf24"
                            stroke="#fbbf24"
                            style={{ color: '#fbbf24' }}
                          />
                        ))}
                      </div>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: isNegative ? 'rgba(255,159,10,0.16)' : 'rgba(255,255,255,0.08)',
                          color: isNegative ? '#FFD69C' : 'rgba(248,242,235,0.58)',
                        }}
                      >
                        {review.sentiment}
                      </span>
                    </div>
                    <p className="text-[11px] mb-2" style={{ color: 'rgba(248,242,235,0.45)' }}>
                      {review.sku} · {review.aspect}
                    </p>
                    <p className="text-[13px] leading-relaxed" style={{ color: 'rgba(248,242,235,0.88)' }}>
                      {review.text}
                    </p>
                    <div className="flex items-center justify-between gap-3 mt-3">
                      <div className="flex gap-1.5 flex-wrap">
                        {review.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] px-2 py-0.5 rounded-md"
                            style={{
                              backgroundColor: 'rgba(230, 74, 25, 0.15)',
                              color: '#E8A090',
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {isNegative ? (
                          <motion.button
                            type="button"
                            onClick={onRequestPackagingFeedback}
                            className="px-2.5 h-7 rounded-full text-[11px] font-medium"
                            style={{
                              backgroundColor: 'rgba(255,159,10,0.14)',
                              color: '#FFD69C',
                              border: '1px solid rgba(255,159,10,0.25)',
                            }}
                            whileTap={{ scale: 0.95 }}
                          >
                            去反馈
                          </motion.button>
                        ) : null}
                        <motion.button
                          type="button"
                          onClick={() =>
                            setLikedIds((current) => ({
                              ...current,
                              [review.id]: !current[review.id],
                            }))
                          }
                          className="h-8 px-2.5 rounded-full text-[11px] flex items-center gap-1.5"
                          style={{
                            backgroundColor: liked ? 'rgba(230,74,25,0.22)' : 'rgba(255,255,255,0.06)',
                            color: liked ? '#F8F2EB' : 'rgba(248,242,235,0.45)',
                            border: liked ? '1px solid rgba(230,74,25,0.32)' : '1px solid rgba(255,255,255,0.08)',
                          }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                        >
                          <motion.span
                            animate={{ scale: liked ? [1, 1.2, 1] : 1 }}
                            transition={{ duration: 0.28 }}
                            className="inline-flex"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" fill={liked ? 'currentColor' : 'none'} />
                          </motion.span>
                          {formatLikes(likeCount)}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div
            className="rounded-[22px] p-6 text-center text-sm"
            style={{
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(248,242,235,0.58)',
            }}
          >
            当前筛选下暂无评论，可切换评价类型或关注维度。
          </div>
        )}
      </div>
    </motion.section>
  );
}
