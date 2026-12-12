// بيجيب أسعار مصر من السيرفر قبل ما الصفحة تتبعت (لو جت في أقل من ثانية)، عشان
// وصف الصفحة في جوجل يتكتب بالسعر الفعلي. نفس فكرة countryLoader: في تنقل المتصفح
// بنرجّع null، وكود السيرفر بيتحمّل بـ import ديناميكي ومبيدخلش في ملف الزوار.
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([promise, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);
}

export async function egyptGoldLoader() {
  if (typeof window !== "undefined") return { gold: null };
  try {
    const { getGoldPrices } = await import("./market.server");
    return { gold: await withTimeout(getGoldPrices(), 1000) };
  } catch {
    return { gold: null };
  }
}

export async function egyptCurrencyLoader() {
  if (typeof window !== "undefined") return { rates: null, gold: null };
  try {
    const { getCurrencyRates } = await import("./market.server");
    const res = await withTimeout(getCurrencyRates(), 1000);
    return { rates: (res as any)?.rates ?? null, gold: null };
  } catch {
    return { rates: null, gold: null };
  }
}

// صفحة دولار الصاغة محتاجة بيانات الذهب (دولار البنك والصاغة والفجوة)
export async function egyptDollarLoader() {
  const { gold } = await egyptGoldLoader();
  return { rates: null, gold };
}
