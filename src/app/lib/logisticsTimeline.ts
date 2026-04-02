import type { LastOrder } from './orderStorage';

const STEP_LABELS = ['已下单', '仓库拣货', '已发货', '运输中', '派送中', '已签收'] as const;
const STEP_DETAILS = [
  '订单已确认',
  '自贡仓拣货完成',
  '已交承运商发出',
  '干线运输中',
  '快递员正在派送',
  '期待您的评价',
] as const;

/** 演示节奏：每步间隔（秒），便于观察物流状态变化 */
export const LOGISTICS_STEP_SECONDS = 22;
const STEP_MS = LOGISTICS_STEP_SECONDS * 1000;

export interface LogisticsNode {
  title: string;
  detail: string;
  done: boolean;
  active: boolean;
  timeLabel: string;
}

function fmt(ts: number): string {
  return new Date(ts).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * completedCount: 已完成的节点数 [0..6]。
 * t=0 时已完成「已下单」，「仓库拣货」为进行中。
 */
export function getLogisticsTimeline(order: LastOrder, now = Date.now()) {
  const elapsed = Math.max(0, now - order.orderedAt);
  const completedCount = Math.min(
    STEP_LABELS.length,
    1 + Math.floor(elapsed / STEP_MS)
  );

  const nodes: LogisticsNode[] = STEP_LABELS.map((title, i) => {
    const done = i < completedCount;
    const active = i === completedCount && completedCount < STEP_LABELS.length;
    let timeLabel = '待更新';
    if (done) {
      timeLabel = fmt(order.orderedAt + i * STEP_MS);
    } else if (active) {
      timeLabel = '进行中';
    }
    return {
      title,
      detail: STEP_DETAILS[i],
      done,
      active,
      timeLabel,
    };
  });

  const progress = completedCount / STEP_LABELS.length;
  const allDone = completedCount >= STEP_LABELS.length;
  const etaTs = order.orderedAt + (STEP_LABELS.length - 1) * STEP_MS;
  const etaText = allDone
    ? '包裹已签收'
    : `预计送达约 ${fmt(etaTs)}（演示节奏每 ${LOGISTICS_STEP_SECONDS}s 推进一步）`;

  return { nodes, progress, etaText, stepSeconds: LOGISTICS_STEP_SECONDS };
}
