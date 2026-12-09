// عنوان ووصف الصفحة الرئيسية: الوصف بيتكتب بالأسعار الفعلية وتاريخ النهارده،
// فنتيجة البحث في جوجل بتبان متجددة. لو الأسعار مش متاحة بيرجع للوصف الثابت.
const FALLBACK_DESCRIPTION =
  "تابع سعر الذهب اليوم في مصر لحظة بلحظة: عيار 24 و21 و18 وكل العيارات، بيع وشراء، محدثة أوتوماتيك.";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

function cairoDate(): string {
  try {
    return new Intl.DateTimeFormat("ar-EG-u-nu-latn", {
      timeZone: "Africa/Cairo",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
  } catch {
    return "";
  }
}

type Gold = {
  caratPrices?: Record<number, { sell: number; buy: number }>;
  pound?: { sell: number } | null;
} | null | undefined;

export function homeDescription(gold: Gold): string {
  const k21 = gold?.caratPrices?.[21]?.sell;
  const k24 = gold?.caratPrices?.[24]?.sell;
  if (!k21 || !k24) return FALLBACK_DESCRIPTION;
  const date = cairoDate();
  const pound = gold?.pound?.sell ? `، والجنيه الذهب ${fmt(gold.pound.sell)} جنيه` : "";
  return (
    `سعر الذهب اليوم${date ? ` ${date}` : ""} في مصر: جرام عيار 21 بـ ${fmt(k21)} جنيه` +
    `، وعيار 24 بـ ${fmt(k24)} جنيه${pound}. تحديث لحظي لكل العيارات.`
  );
}
