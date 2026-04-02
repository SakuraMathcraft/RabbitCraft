import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

const PRODUCT_TITLE = '自贡古法冷吃兔';
const PRODUCT_BLURB = '盐都非遗 · 鲜辣入骨，冷吃兔推荐试试～';

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export function getShareUrl(): string {
  if (typeof window === 'undefined') return '';
  return window.location.href || '';
}

function isUserCancelledShare(e: unknown): boolean {
  const msg = String((e as Error)?.message ?? e ?? '');
  return /cancel|canceled|dismiss|abort|not share|用户取消|取消/i.test(msg);
}

/** Android / iOS：系统分享面板（微信、QQ、钉钉等由系统列出） */
async function shareWithCapacitor(opts: {
  title: string;
  text: string;
  url?: string;
}): Promise<ShareOutcome | null> {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const { value } = await Share.canShare();
    if (!value) return null;
  } catch {
    return null;
  }
  try {
    await Share.share({
      title: opts.title,
      text: opts.text,
      url: opts.url,
      dialogTitle: '分享到其他应用',
    });
    return 'shared';
  } catch (e) {
    if (isUserCancelledShare(e)) return 'cancelled';
    return null;
  }
}

async function shareWithWebApi(opts: {
  title: string;
  text: string;
  url?: string;
}): Promise<ShareOutcome | null> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return null;
  try {
    await navigator.share({
      title: opts.title,
      text: opts.text,
      url: opts.url || undefined,
    });
    return 'shared';
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'cancelled';
    return null;
  }
}

export async function shareProduct(): Promise<ShareOutcome> {
  const url = getShareUrl();
  const title = PRODUCT_TITLE;
  const text = url ? `${PRODUCT_BLURB}\n${url}` : PRODUCT_BLURB;

  const cap = await shareWithCapacitor({ title, text, url: url || undefined });
  if (cap === 'shared' || cap === 'cancelled') return cap;

  const web = await shareWithWebApi({ title, text, url: url || undefined });
  if (web === 'shared' || web === 'cancelled') return web;

  try {
    await navigator.clipboard.writeText(url ? `${PRODUCT_TITLE}\n${text}` : text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

export async function shareOrderTracking(orderId: string, flavor: string, portion: string): Promise<ShareOutcome> {
  const url = getShareUrl();
  const title = '订单物流';
  const body = `【订单物流】${orderId}\n${flavor} · ${portion}\n在 App 内可查看实时物流进度。`;
  const text = url ? `${body}\n${url}` : body;

  const cap = await shareWithCapacitor({ title, text, url: url || undefined });
  if (cap === 'shared' || cap === 'cancelled') return cap;

  const web = await shareWithWebApi({ title, text, url: url || undefined });
  if (web === 'shared' || web === 'cancelled') return web;

  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
