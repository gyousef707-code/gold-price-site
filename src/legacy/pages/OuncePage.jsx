import { Link } from '@/lib/router-compat.jsx';
import JsonLd from '../components/JsonLd.jsx';
import FaqSection from '../components/FaqSection.jsx';
import RelatedArticles from '../components/RelatedArticles.jsx';
import UpdatedStamp from '../components/UpdatedStamp.jsx';
import SeoH1 from '../components/SeoH1.jsx';
import useApiData from '../hooks/useApiData.js';
import { useLang } from '../context/LangContext.jsx';
import { breadcrumbJsonLd } from '@/lib/jsonld.js';

const GRAMS_PER_OUNCE = 31.1034768;
const ok = (v) => v != null && Number.isFinite(Number(v));
const n0 = (v) => (ok(v) ? Math.round(Number(v)).toLocaleString('en-US') : '—');
const n2 = (v) => (ok(v) ? Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');

const FAQS = [
  [
    'كام جرام في أونصة الذهب؟',
    'الأونصة اللي بيتسعّر بيها الذهب عالميًا هي الأونصة التروية، وتساوي 31.1 جرام تقريبًا. وهي مختلفة عن الأونصة العادية (28.35 جرام) اللي بتتستخدم في الأكل مثلًا.',
  ],
  [
    'إيه الفرق بين الأونصة والأوقية؟',
    'في مصر الناس بتقول «أوقية» وتقصد غالبًا نفس أونصة الذهب اللي بتتسعّر بالدولار في البورصة العالمية. فسعر الأوقية وسعر الأونصة بنفس المعنى في كلام الصاغة.',
  ],
  [
    'إزاي أعرف سعر الأونصة بالجنيه؟',
    'اضرب سعر جرام الذهب عيار 24 بالجنيه في 31.1. تقدر كمان تضرب سعر الأونصة بالدولار في سعر الدولار، لكن النتيجة هتختلف شوية لأن الصاغة بيحسبوا بدولار الصاغة مش دولار البنك.',
  ],
  [
    'ليه سعر الأونصة بالجنيه أعلى من الأونصة بالدولار مضروبة في دولار البنك؟',
    'لأن سعر الذهب في السوق المصري بيتحسب على دولار أعلى من دولار البنك الرسمي، وده الدولار اللي بنسميه دولار الصاغة. الفرق بين الحسبتين بيوضح حجم الفجوة دي.',
  ],
  [
    'هل سعر الأونصة اللي هنا هو سعر البورصة بالظبط؟',
    'لأ، السعر هنا استرشادي للمتابعة وبيتحدث تلقائيًا، وممكن يتأخر دقايق ويختلف شوية عن شاشات التداول. لو بتقرر شراء أو بيع، أكّد السعر من الصايغ أو من منصتك.',
  ],
];

// صفحة سعر أونصة الذهب (أوقية) بالدولار والجنيه، بأرقام النهارده.
export default function OuncePage({ initialGold = null } = {}) {
  const { lang } = useLang();
  const { data } = useApiData('/api/public/gold-price', { intervalMs: 60000, initialData: initialGold });
  const g = data ?? initialGold;

  const ounceUsd = g?.ounce_usd ?? null;
  const ounceSell = g?.ounce_egp?.sell ?? null;
  const ounceBuy = g?.ounce_egp?.buy ?? null;
  const bank = g?.bank_usd_rate ?? null;
  const k24 = g?.caratPrices?.[24]?.sell ?? null;
  const viaBank = ok(ounceUsd) && ok(bank) ? ounceUsd * bank : null;
  const gapEgp = viaBank != null && ok(ounceSell) ? ounceSell - viaBank : null;
  const gapPct = gapEgp != null && viaBank ? (gapEgp / viaBank) * 100 : null;
  const gramUsd = ok(ounceUsd) ? ounceUsd / GRAMS_PER_OUNCE : null;

  return (
    <div className="page-wrap">
      <SeoH1>{lang === 'en' ? 'Gold ounce price today' : 'سعر أونصة الذهب اليوم بالجنيه والدولار'}</SeoH1>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'الأدوات', path: '/tools' },
          { name: 'أونصة الذهب', path: '/gold/ounce' },
        ])}
      />
      <div className="breadcrumb">
        <Link to="/">الرئيسية</Link> / <Link to="/tools">الأدوات</Link> / أونصة الذهب
      </div>

      <section className="global-ounce-section">
        <div className="ounce-card">
          <div className="ounce-header">
            <span>سعر أونصة الذهب (XAU/USD) لحظي</span>
          </div>
          <div className="ounce-price">
            <span className="live-price">${n2(ounceUsd)}</span>
          </div>
          <div className="gap-card-container">
            <div className="dollar-side-boxes">
              <div className="mini-dollar-box">
                <div className="md-title">الأونصة بالجنيه (بيع)</div>
                <div className="md-value">{n0(ounceSell)} ج.م</div>
              </div>
              <div className="mini-dollar-box">
                <div className="md-title">الأونصة بالجنيه (شراء)</div>
                <div className="md-value">{n0(ounceBuy)} ج.م</div>
              </div>
              <div className="mini-dollar-box">
                <div className="md-title">الجرام بالدولار</div>
                <div className="md-value">${n2(gramUsd)}</div>
              </div>
            </div>
          </div>
          <UpdatedStamp lang={lang} date={g?.updated_at} />
        </div>
      </section>

      {lang !== 'en' && (
        <>
          <section className="cp-section cp-about" aria-labelledby="oz-what-h">
            <h2 id="oz-what-h">يعني إيه أونصة الذهب؟</h2>
            <p>
              الذهب في البورصات العالمية بيتسعّر بالدولار لكل أونصة، والأونصة هنا هي الأونصة التروية وتساوي
              حوالي 31.1 جرام. وفي مصر الناس بتسمّيها «أوقية»، لما حد يقولك «الأوقية النهاردة بكام» غالبًا
              بيقصد السعر العالمي ده. وهو المرجع اللي سعر الجرام عندنا بيتبني عليه.
            </p>
            <p>
              عشان تفهم أي حركة في سعر الذهب محليًا، بص على حاجتين: الأونصة عالميًا، وسعر الدولار اللي
              الصاغة بيحسبوا بيه. الأونصة لوحدها مش بتحكي القصة كاملة.
            </p>
          </section>

          <section className="cp-section cp-about" aria-labelledby="oz-calc-h">
            <h2 id="oz-calc-h">الأونصة بالجنيه: ليه فيه فرق بين الحسبتين؟</h2>
            <p>
              لو ضربنا سعر الأونصة بالدولار في دولار البنك هنوصل لرقم، ولو بصينا على سعر الأونصة في السوق
              المصري هنلاقي رقم أعلى. الفرق ده مش غلط، هو أثر الفجوة بين دولار البنك ودولار الصاغة.
            </p>
            {viaBank != null && ok(ounceSell) ? (
              <table className="spec-table">
                <tbody>
                  <tr>
                    <th>الأونصة × دولار البنك</th>
                    <td>
                      ${n2(ounceUsd)} × {n2(bank)} ≈ {n0(viaBank)} جنيه
                    </td>
                  </tr>
                  <tr>
                    <th>الأونصة في السوق المصري (بيع)</th>
                    <td>{n0(ounceSell)} جنيه</td>
                  </tr>
                  <tr>
                    <th>الفرق</th>
                    <td>
                      {n0(gapEgp)} جنيه{gapPct != null ? ` (${gapPct.toFixed(1)}%)` : ''}
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : null}
            <p className="cp-note">
              لو عايز تفهم الفرق ده أكتر، اقرا شرح <Link to="/currency/sagha-dollar">دولار الصاغة والفجوة السعرية</Link>.
            </p>
          </section>

          <section className="cp-section cp-about" aria-labelledby="oz-gram-h">
            <h2 id="oz-gram-h">إزاي تحوّل الأونصة لجرام؟</h2>
            <p>
              اقسم سعر الأونصة على 31.1 تطلع لك سعر الجرام الخالص (عيار 24). بالأرقام الحالية:
              {' '}
              {ok(ounceSell) ? `${n0(ounceSell)} ÷ 31.1 ≈ ${n0(ounceSell / GRAMS_PER_OUNCE)} جنيه للجرام` : ''}
              {ok(k24) ? `، وفي السوق جرام عيار 24 بيع بـ ${n0(k24)} جنيه` : ''}. وبعد كده سعر باقي العيارات
              بيتحسب بالنسبة، مثلًا عيار 21 هو 21 ÷ 24 من سعر عيار 24.
            </p>
            <ul style={{ lineHeight: 2, paddingInlineStart: 20 }}>
              <li><Link to="/gold/24">سعر الذهب عيار 24 اليوم</Link></li>
              <li><Link to="/gold/21">سعر الذهب عيار 21 اليوم</Link></li>
              <li><Link to="/gold/bars">سعر سبائك الذهب اليوم (ومنها سبيكة الأونصة)</Link></li>
              <li><Link to="/">كل أسعار الذهب لحظة بلحظة</Link></li>
            </ul>
          </section>
        </>
      )}

      <FaqSection id="oz-faq" title="أسئلة شائعة عن أونصة الذهب" items={FAQS} />

      <RelatedArticles slugs={['gold-price-today-egypt', 'why-gold-price-differs-shops', 'gold-price-forecast-2026']} />
    </div>
  );
}
