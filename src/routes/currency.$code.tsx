import { createFileRoute } from "@tanstack/react-router";
import CurrencyPage from "@/legacy/pages/CurrencyPage.jsx";
import { CURRENCY_META } from "@/legacy/data/currencies.js";
import { seoMeta } from "@/lib/seo";
import { egyptCurrencyLoader, egyptDollarLoader } from "@/lib/egypt-route";
import SaghaDollarPage from "@/legacy/pages/SaghaDollarPage.jsx";
import { saghaDollarDescription } from "@/lib/sagha-seo";
import { currencyDescription } from "@/lib/live-seo";

// /currency/sagha-dollar صفحة خاصة بشرح دولار الصاغة، وباقي الأكواد عملات عادية
const SAGHA = "sagha-dollar";

function Page() {
  const { code } = Route.useParams();
  const data = Route.useLoaderData() as any;
  if (String(code).toLowerCase() === SAGHA) return <SaghaDollarPage initialGold={data?.gold ?? null} />;
  return <CurrencyPage initialRates={data?.rates as any} />;
}

export const Route = createFileRoute("/currency/$code")({
  loader: ({ params }) =>
    String(params.code).toLowerCase() === SAGHA ? egyptDollarLoader() : egyptCurrencyLoader(),
  head: ({ params, loaderData }) => {
    const codeLower = String(params.code || "").toLowerCase();
    if (codeLower === SAGHA) {
      return seoMeta({
        title: "سعر دولار الصاغة اليوم في مصر والفرق عن دولار البنك | ذهبي",
        description: saghaDollarDescription(
          (loaderData as any)?.gold,
          "اعرف سعر دولار الصاغة اليوم في مصر والفرق بينه وبين دولار البنك، وإزاي بيتحسب من سعر الذهب والأونصة.",
        ),
        keywords: "دولار الصاغة, سعر دولار الصاغة اليوم, الفرق بين دولار الصاغة ودولار البنك",
        path: "/currency/sagha-dollar",
      });
    }
    const code = codeLower.toUpperCase();
    const meta = (CURRENCY_META as any)[codeLower];
    const label = meta?.name ? "ال" + String(meta.name).split(" ").join(" ال") : code;
    return seoMeta({
      title: meta?.title ?? `سعر ${label} اليوم في مصر مقابل الجنيه | ذهبي`,
      description: currencyDescription(
        meta?.name ?? code,
        (loaderData?.rates as any)?.[codeLower],
        meta?.description ??
          `تابع سعر ${code} مقابل الجنيه المصري اليوم لحظة بلحظة، سعر الشراء والبيع ومحول عملات فوري.`,
      ),
      keywords: `سعر ${label} اليوم, سعر ${label} مقابل الجنيه, ${code} مقابل الجنيه`,
      path: `/currency/${params.code}`,
    });
  },
  component: Page,
});
