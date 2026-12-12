// وصف حي لصفحة دولار الصاغة (بالأرقام وتاريخ النهارده)
import { cairoDate } from "./live-seo";

type Gold = { bank_usd_rate?: number | null; implied_usd_rate?: number | null; gap_value?: number | null } | null | undefined;

export function saghaDollarDescription(gold: Gold, fallback: string): string {
  const bank = gold?.bank_usd_rate;
  const sagha = gold?.implied_usd_rate;
  if (!bank || !sagha) return fallback;
  const date = cairoDate();
  const gap = Math.abs(sagha - bank).toFixed(2);
  return (
    `سعر دولار الصاغة اليوم${date ? ` ${date}` : ""}: ${sagha.toFixed(2)} جنيه مقابل ${bank.toFixed(2)} جنيه ` +
    `للدولار في البنك، بفارق ${gap} جنيه. شرح يعني إيه دولار الصاغة وإزاي بيتحسب.`
  );
}
