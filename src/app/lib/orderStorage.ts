export interface LastOrder {
  orderId: string;
  flavor: string;
  portion: string;
  quantity: number;
  total: number;
  orderedAt: number;
}

export interface PackagingFeedback {
  id: string;
  orderId: string;
  orderedAt: number;
  issues: string[];
  note: string;
  submittedAt: number;
}

const KEY_LAST_ORDER = 'zgcct_last_order';
const KEY_ORDER_HISTORY = 'zgcct_order_history';
const KEY_FEEDBACKS = 'zgcct_packaging_feedbacks';
const KEY_REPURCHASE_DISMISS = 'zgcct_repurchase_dismiss_until';

/** 开发环境缩短间隔便于演示；生产为约 30 天 */
export const repurchaseIntervalMs =
  import.meta.env.DEV ? 90 * 1000 : 30 * 24 * 60 * 60 * 1000;

export function generateOrderId(): string {
  return `ZG${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function saveLastOrder(order: LastOrder): void {
  try {
    localStorage.setItem(KEY_LAST_ORDER, JSON.stringify(order));
  } catch {
    /* ignore */
  }
}

export function getLastOrder(): LastOrder | null {
  try {
    const raw = localStorage.getItem(KEY_LAST_ORDER);
    if (!raw) return null;
    const o = JSON.parse(raw) as LastOrder;
    if (!o?.orderId || !o.orderedAt) return null;
    return o;
  } catch {
    return null;
  }
}

export function appendOrderHistory(order: LastOrder): void {
  try {
    const raw = localStorage.getItem(KEY_ORDER_HISTORY);
    const list: LastOrder[] = raw ? JSON.parse(raw) : [];
    list.unshift(order);
    localStorage.setItem(KEY_ORDER_HISTORY, JSON.stringify(list.slice(0, 40)));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('zgcct-order-history-updated'));
    }
  } catch {
    /* ignore */
  }
}

export function getOrderHistory(): LastOrder[] {
  try {
    const raw = localStorage.getItem(KEY_ORDER_HISTORY);
    if (!raw) return [];
    const list = JSON.parse(raw) as LastOrder[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function appendPackagingFeedback(entry: PackagingFeedback): void {
  try {
    const raw = localStorage.getItem(KEY_FEEDBACKS);
    const list: PackagingFeedback[] = raw ? JSON.parse(raw) : [];
    list.unshift(entry);
    localStorage.setItem(KEY_FEEDBACKS, JSON.stringify(list.slice(0, 50)));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('zgcct-feedback-updated'));
    }
  } catch {
    /* ignore */
  }
}

export function getPackagingFeedbacks(): PackagingFeedback[] {
  try {
    const raw = localStorage.getItem(KEY_FEEDBACKS);
    if (!raw) return [];
    return JSON.parse(raw) as PackagingFeedback[];
  } catch {
    return [];
  }
}

export function shouldShowRepurchaseReminder(): boolean {
  const last = getLastOrder();
  if (!last) return false;
  const dismissUntil = (() => {
    try {
      const v = localStorage.getItem(KEY_REPURCHASE_DISMISS);
      return v ? parseInt(v, 10) : 0;
    } catch {
      return 0;
    }
  })();
  if (Date.now() < dismissUntil) return false;
  return Date.now() - last.orderedAt >= repurchaseIntervalMs;
}

export function dismissRepurchaseReminder(days = 7): void {
  try {
    const until = Date.now() + days * 24 * 60 * 60 * 1000;
    localStorage.setItem(KEY_REPURCHASE_DISMISS, String(until));
  } catch {
    /* ignore */
  }
}
