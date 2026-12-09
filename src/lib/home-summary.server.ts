// ملخص تغيّر سعر الذهب خلال آخر أيام — بيتحسب من أرشيف الأسعار اليومي (Upstash)
// وبيتكتب في الصفحة الرئيسية كنص حقيقي، فجوجل يشوف محتوى متجدد.
// بنخزّن الأرشيف في ذاكرة السيرفر 30 دقيقة عشان زيارات الصفحة الكتير
// متعملش طلب لـ Upstash مع كل زيارة (أمر MGET واحد كل نص ساعة بالكتير).
import { getRecentHistory, type DailySnapshot } from "./gold-history.server";

export type WeeklySummary = {
  days: number;
  k21: { from: number; to: number };
  k24: { from: number; to: number } | null;
};

const TTL_MS = 30 * 60 * 1000;
let cache: { at: number; rows: DailySnapshot[] } | null = null;

async function recentRows(): Promise<DailySnapshot[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.rows;
  const rows = await getRecentHistory(8);
  cache = { at: Date.now(), rows };
  return rows;
}

function todayCairo(): string {
  return new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

// live: السعر الحالي (عيار 21 و24) من نفس بيانات الصفحة
export async function getWeeklySummary(
  live: { k21: number | null; k24: number | null } | null,
): Promise<WeeklySummary | null> {
  try {
    const rows = (await recentRows()).filter((r) => r.karat21_sell != null);
    if (!rows.length) return null;
    // الأرشيف مرتب من الأحدث للأقدم، فأقدم يوم هو آخر عنصر
    const oldest = rows[rows.length - 1]!;
    const days = dayDiff(oldest.date, todayCairo());
    // لازم يكون فيه يومين على الأقل بين الأقدم والنهارده عشان الملخص يبقى منطقي
    if (days < 2) return null;
    const to21 = live?.k21 ?? rows[0]!.karat21_sell!;
    const from21 = oldest.karat21_sell!;
    const to24 = live?.k24 ?? rows[0]!.karat24_sell ?? null;
    const from24 = oldest.karat24_sell ?? null;
    return {
      days,
      k21: { from: from21, to: to21 },
      k24: from24 != null && to24 != null ? { from: from24, to: to24 } : null,
    };
  } catch {
    return null;
  }
}
