import { createFileRoute } from "@tanstack/react-router";
import GoldKaratPage from "@/legacy/pages/GoldKaratPage.jsx";
import GoldPoundPage from "@/legacy/pages/GoldPoundPage.jsx";
import GoldBarsPage from "@/legacy/pages/GoldBarsPage.jsx";
import OuncePage from "@/legacy/pages/OuncePage.jsx";
import { goldKarats } from "@/legacy/data/gold.js";
import { seoMeta } from "@/lib/seo";
import { egyptGoldLoader } from "@/lib/egypt-route";
import { egyptBarsDescription, egyptKaratDescription, egyptPoundDescription } from "@/lib/live-seo";
import { ounceDescription } from "@/lib/ounce-seo";

// /gold/pound الجنيه الذهب، /gold/bars السبائك، /gold/ounce الأونصة، وأي قيمة تانية هي عيار (24, 22, 21 ...)
function GoldKaratOrPound() {
  const { karat } = Route.useParams();
  const data = Route.useLoaderData() as any;
  if (karat === "pound") return <GoldPoundPage />;
  if (karat === "bars") return <GoldBarsPage />;
  if (karat === "ounce") return <OuncePage initialGold={data?.gold ?? null} />;
  return <GoldKaratPage />;
}

export const Route = createFileRoute("/gold/$karat")({
  loader: () => egyptGoldLoader(),
  head: ({ params, loaderData }) => {
    const gold = loaderData?.gold as any;
    if (params.karat === "pound") {
      return seoMeta({
        title: "سعر الجنيه الذهب اليوم في مصر | ذهبي",
        description: egyptPoundDescription(
          gold,
          "سعر الجنيه الذهب (8 جرام عيار 21) اليوم في مصر بيع وشراء لحظة بلحظة، مع رسم بياني لتطور السعر.",
        ),
        path: "/gold/pound",
        type: "article",
      });
    }
    if (params.karat === "bars") {
      return seoMeta({
        title: "سعر سبائك الذهب اليوم في مصر | 1 و5 و10 و50 و100 جرام | ذهبي",
        description: egyptBarsDescription(
          gold,
          "سعر سبائك الذهب عيار 24 اليوم في مصر بكل الأوزان (1 و2.5 و5 و10 و20 و50 و100 جرام والأونصة) بيع وشراء لحظة بلحظة، مع حاسبة لأي وزن.",
        ),
        keywords: "سعر سبائك الذهب, سعر سبيكة الذهب اليوم, سبائك الذهب في مصر, سعر سبيكة 10 جرام",
        path: "/gold/bars",
        type: "article",
      });
    }
    if (params.karat === "ounce") {
      return seoMeta({
        title: "سعر أونصة الذهب اليوم بالجنيه والدولار | سعر الأوقية في مصر | ذهبي",
        description: ounceDescription(
          gold,
          "سعر أونصة الذهب (الأوقية) اليوم بالدولار والجنيه المصري، وكام جرام في الأونصة، وإزاي تحسب سعرها بالجرام.",
        ),
        keywords: "سعر اونصة الذهب, سعر الاوقية اليوم, سعر الذهب عالميا, كام جرام في الاونصة",
        path: "/gold/ounce",
        type: "article",
      });
    }
    const info = (goldKarats as any[]).find((k) => String(k.karat) === params.karat);
    return seoMeta({
      title: info?.title ?? `سعر الذهب عيار ${params.karat} | ذهبي`,
      description: egyptKaratDescription(
        params.karat,
        gold,
        info?.description ?? `سعر جرام الذهب عيار ${params.karat} اليوم في مصر بيع وشراء لحظة بلحظة.`,
      ),
      path: `/gold/${params.karat}`,
      type: "article",
    });
  },
  component: GoldKaratOrPound,
});
