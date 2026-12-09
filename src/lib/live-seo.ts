// أوصاف حية (بالسعر وتاريخ النهارده) لصفحات العيارات والعملات والدول،
// عشان نتيجة البحث في جوجل تبان متجددة وتزود نسبة النقر. لو السعر مش متاح
// بنرجع للوصف الثابت اللي كان موجود.

export function fmtNum(n: number): string {
  return n >= 1000 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2);
}

export function cairoDate(): string {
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

type EgGold = {
  caratPrices?: Record<number, { sell: number; buy: number }>;
  pound?: { sell: number; buy: number } | null;
} | null | undefined;

// صفحة عيار في مصر (24, 22, 21 ...)
export function egyptKaratDescription(karat: string, gold: EgGold, fallback: string): string {
  const p = gold?.caratPrices?.[Number(karat)];
  if (!p?.sell || !p?.buy) return fallback;
  const date = cairoDate();
  return (
    `سعر جرام الذهب عيار ${karat} اليوم${date ? ` ${date}` : ""} في مصر: ` +
    `البيع ${fmtNum(p.sell)} جنيه والشراء ${fmtNum(p.buy)} جنيه. تحديث لحظي مع رسم بياني وحاسبة.`
  );
}

export function egyptPoundDescription(gold: EgGold, fallback: string): string {
  const p = gold?.pound;
  if (!p?.sell || !p?.buy) return fallback;
  const date = cairoDate();
  return (
    `سعر الجنيه الذهب (8 جرام عيار 21) اليوم${date ? ` ${date}` : ""} في مصر: ` +
    `البيع ${fmtNum(p.sell)} جنيه والشراء ${fmtNum(p.buy)} جنيه. تحديث لحظي.`
  );
}

export function egyptBarsDescription(gold: EgGold, fallback: string): string {
  const g24 = gold?.caratPrices?.[24]?.sell;
  if (!g24) return fallback;
  const date = cairoDate();
  return (
    `سعر سبائك الذهب اليوم${date ? ` ${date}` : ""} في مصر: جرام عيار 24 بـ ${fmtNum(g24)} جنيه، ` +
    `وسبيكة 10 جرام بـ ${fmtNum(g24 * 10)} جنيه، وسبيكة 100 جرام بـ ${fmtNum(g24 * 100)} جنيه. بكل الأوزان.`
  );
}

// صفحة عملة مقابل الجنيه
export function currencyDescription(
  name: string,
  rate: { buy: number; sell: number } | undefined,
  fallback: string,
): string {
  if (!rate?.buy || !rate?.sell) return fallback;
  const date = cairoDate();
  // "دولار امريكي" -> "الدولار الامريكي" ، "يورو" -> "اليورو"
  const label = "ال" + name.split(" ").join(" ال");
  return (
    `سعر ${label} اليوم${date ? ` ${date}` : ""} مقابل الجنيه المصري: ` +
    `الشراء ${rate.buy.toFixed(2)} جنيه والبيع ${rate.sell.toFixed(2)} جنيه. تحديث لحظي ومحول عملات.`
  );
}

type CountryGold = { karats?: Array<{ karat: number; sell: number; buy: number }> } | null | undefined;
type CountryInfo = { name: string; cur: string };

// الصفحة الرئيسية لدولة: سعر 21 و24 بعملتها
export function countryGoldDescription(c: CountryInfo, data: CountryGold, fallback: string): string {
  const k21 = data?.karats?.find((k) => k.karat === 21);
  const k24 = data?.karats?.find((k) => k.karat === 24);
  if (!k21 || !k24) return fallback;
  const date = cairoDate();
  return (
    `سعر الذهب اليوم${date ? ` ${date}` : ""} في ${c.name}: جرام عيار 21 بـ ${fmtNum(k21.sell)} ${c.cur}` +
    `، وعيار 24 بـ ${fmtNum(k24.sell)} ${c.cur}. تحديث لحظي لكل العيارات.`
  );
}

// صفحة عيار في دولة
export function countryKaratDescription(
  c: CountryInfo,
  karat: string,
  data: CountryGold,
  fallback: string,
): string {
  const k = data?.karats?.find((x) => String(x.karat) === karat);
  if (!k?.sell || !k?.buy) return fallback;
  const date = cairoDate();
  return (
    `سعر جرام الذهب عيار ${karat} اليوم${date ? ` ${date}` : ""} في ${c.name}: ` +
    `البيع ${fmtNum(k.sell)} ${c.cur} والشراء ${fmtNum(k.buy)} ${c.cur}. تحديث لحظي وحاسبة.`
  );
}
