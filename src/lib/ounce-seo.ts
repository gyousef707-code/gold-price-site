// وصف حي لصفحة سعر الأونصة (بالأرقام وتاريخ النهارده)
import { cairoDate } from "./live-seo";

type Gold = {
  ounce_usd?: number | null;
  ounce_egp?: { sell: number; buy: number } | null;
} | null | undefined;

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export function ounceDescription(gold: Gold, fallback: string): string {
  const usd = gold?.ounce_usd;
  const egp = gold?.ounce_egp?.sell;
  if (!usd || !egp) return fallback;
  const date = cairoDate();
  return (
    `سعر أونصة الذهب (الأوقية) اليوم${date ? ` ${date}` : ""}: ${usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} دولار عالميًا، ` +
    `وبالجنيه المصري ${fmt(egp)} جنيه. شرح الأونصة وإزاي تحسبها بالجرام.`
  );
}
