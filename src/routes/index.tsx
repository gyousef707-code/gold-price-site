import { createFileRoute } from "@tanstack/react-router";
import GoldPage from "@/legacy/pages/GoldPage.jsx";
import { seoMeta } from "@/lib/seo";
import { getGoldPrices } from "@/lib/market.server";
import { getWeeklySummary } from "@/lib/home-summary.server";
import { homeDescription } from "@/lib/home-seo";

// مهلة أمان: لو السعر مجاش بسرعة (أقل من ثانية)، السيرفر يبعت الصفحة على
// طول ويسيب المتصفح يجيب السعر بنفسه (زي ما كان بالظبط قبل كده)، عشان
// لو مصدر السعر اتأخر لأي سبب، ده منعملوش يبطّئ تحميل الصفحة كلها.
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

export const Route = createFileRoute("/")({
  // بيحاول يجيب سعر الذهب من السيرفر قبل ما يبعت الصفحة، عشان السعر يظهر
  // فورًا من غير ما ينتظر تحميل الجافاسكريبت (بيحسّن سرعة ظهور المحتوى/LCP).
  // بيستخدم نفس الكاش الداخلي (30 ثانية) اللي بيستخدمه الـ API، فمفيش
  // تكرار في الطلب لموقع المصدر. ولو اتأخر الرد، الصفحة تتبعت عادي فورًا.
  loader: async () => {
    try {
      const initialGoldData = await withTimeout(getGoldPrices(), 1000);
      // ملخص حركة السعر الأسبوعي (من الأرشيف) — لو اتأخر أو فشل بنكمل من غيره
      const weeklySummary = await withTimeout(
        getWeeklySummary({
          k21: initialGoldData?.caratPrices?.[21]?.sell ?? null,
          k24: initialGoldData?.caratPrices?.[24]?.sell ?? null,
        }),
        800,
      );
      return { initialGoldData, weeklySummary };
    } catch {
      // لو فشل الجلب وقت التحميل، الصفحة تكمل عادي وتجيب البيانات
      // من المتصفح زي ما كانت بتعمل قبل كده (سلوك احتياطي بدون أي كسر).
      return { initialGoldData: null, weeklySummary: null };
    }
  },
  head: ({ loaderData }) =>
    seoMeta({
      title: "سعر الذهب اليوم في مصر لحظة بلحظة | عيار 21 و24 | ذهبي",
      description: homeDescription(loaderData?.initialGoldData),
      keywords: "سعر الذهب اليوم, اسعار الذهب في مصر, سعر الذهب عيار 21",
      path: "/",
    }),
  component: RouteComponent,
});

function RouteComponent() {
  const { initialGoldData, weeklySummary } = Route.useLoaderData();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "سعر الذهب اليوم في مصر",
            dateModified: initialGoldData?.updated_at ?? new Date().toISOString(),
          }),
        }}
      />
      <GoldPage initialGoldData={initialGoldData} weeklySummary={weeklySummary} />
    </>
  );
}
