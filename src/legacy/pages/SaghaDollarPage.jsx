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
const n2 = (v) => (v != null && Number.isFinite(Number(v)) ? Number(v).toFixed(2) : '—');
const nUsd = (v) => (v != null && Number.isFinite(Number(v)) ? Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
const n0 = (v) => (v != null && Number.isFinite(Number(v)) ? Math.round(Number(v)).toLocaleString('en-US') : '—');

const FAQS = [
  [
    'يعني إيه دولار الصاغة؟',
    'هو سعر الدولار اللي بيطلع ضمنيًا من سعر الذهب في السوق المصري. لو قسمت سعر الذهب عندنا على سعر الذهب عالميًا هتعرف التجار بيحسبوا الدولار بكام. الرقم ده مؤشر مش سعر تداول.',
  ],
  [
    'هل دولار الصاغة هو سعر السوق السوداء؟',
    'لأ، مش نفس الشيء. دولار الصاغة رقم مستنتج من أسعار الذهب، وممكن يقرب من سعر السوق الموازي في أوقات ويبعد عنه في أوقات تانية. إحنا بنعرضه كمؤشر اقتصادي بس، ومش بنعرض أسعار للتعامل خارج البنوك.',
  ],
  [
    'ليه دولار الصاغة بيختلف عن دولار البنك؟',
    'لأن سعر الذهب في المحلات بيتحدد بالعرض والطلب وبتوقعات التجار، مش بس بسعر البنك الرسمي. فلو التجار بيسعّروا الذهب على دولار أعلى من البنك، الفرق بيظهر في المؤشر ده.',
  ],
  [
    'أقدر أشتري دولار بسعر الصاغة؟',
    'لأ، ده مش سعر شراء ولا بيع. العملات الأجنبية بتتشرى وتتباع من البنوك وشركات الصرافة المرخصة بأسعارها المعلنة، ودولار الصاغة مجرد رقم بيساعدك تفهم تسعير الذهب.',
  ],
  [
    'كل قد إيه بيتحدث السعر؟',
    'بيتحدث تلقائيًا طول اليوم من أسعار محلات الصاغة، وممكن يتأخر دقايق عن اللحظة الفعلية. دايمًا أكّد السعر مع الصايغ قبل أي عملية شراء أو بيع.',
  ],
];

// صفحة بتشرح دولار الصاغة والفجوة السعرية بأرقام النهارده.
// initialGold: بيانات الذهب اللي السيرفر جابها قبل ما الصفحة تتبعت.
export default function SaghaDollarPage({ initialGold = null } = {}) {
  const { lang } = useLang();
  const { data } = useApiData('/api/public/gold-price', { intervalMs: 60000, initialData: initialGold });
  const g = data ?? initialGold;

  const bank = g?.bank_usd_rate ?? null;
  const sagha = g?.implied_usd_rate ?? null;
  const gap = bank != null && sagha != null ? sagha - bank : null;
  const gapPct = gap != null && bank ? (gap / bank) * 100 : null;
  const k24 = g?.caratPrices?.[24]?.sell ?? null;
  const ounce = g?.ounce_usd ?? null;
  const example = k24 && ounce ? (k24 * GRAMS_PER_OUNCE) / ounce : null;

  return (
    <div className="page-wrap">
      <SeoH1>{lang === 'en' ? 'Sagha dollar rate today in Egypt' : 'سعر دولار الصاغة اليوم في مصر'}</SeoH1>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'العملات', path: '/currencies' },
          { name: 'دولار الصاغة', path: '/currency/sagha-dollar' },
        ])}
      />
      <div className="breadcrumb">
        <Link to="/">الرئيسية</Link> / <Link to="/currencies">العملات</Link> / دولار الصاغة
      </div>

      <section className="global-ounce-section">
        <div className="ounce-card gap-card">
          <div className="ounce-header">
            <span>دولار الصاغة مقابل دولار البنك</span>
          </div>
          <div className="gap-card-container">
            <div className="dollar-side-boxes">
              <div className="mini-dollar-box">
                <div className="md-title">دولار البنك</div>
                <div className="md-value">{n2(bank)} ج.م</div>
              </div>
              <div className="mini-dollar-box">
                <div className="md-title">دولار الصاغة</div>
                <div className="md-value">{n2(sagha)} ج.م</div>
              </div>
              <div className="mini-dollar-box">
                <div className="md-title">الفرق</div>
                <div className="md-value">
                  {n2(gap)} ج.م{gapPct != null ? ` (${gapPct.toFixed(1)}%)` : ''}
                </div>
              </div>
            </div>
          </div>
          <UpdatedStamp lang={lang} date={g?.updated_at} />
        </div>
      </section>

      {lang !== 'en' && (
        <>
          <section className="cp-section cp-about" aria-labelledby="sd-what-h">
            <h2 id="sd-what-h">يعني إيه دولار الصاغة؟</h2>
            <p>
              لما تسأل عن سعر جرام الذهب في الصاغة، السعر اللي بيتقالك مبني على حاجتين: سعر الأونصة العالمي
              بالدولار، وسعر الدولار اللي التجار بيحسبوا بيه. الدولار اللي بيطلع ضمنيًا من الحسبة دي هو اللي
              بنسميه «دولار الصاغة». هو مش سعر بنك، ومش سعر تقدر تشتري بيه عملة، لكنه رقم بيقولك التجار
              مسعّرين الذهب على دولار بكام.
            </p>
            <p>
              وده بيفرق معاك كمشتري: ساعات سعر الذهب عندنا بيغلى والأونصة عالميًا ثابتة، والسبب ببساطة إن
              الدولار الضمني زاد. ولما بتتابع الفجوة بينه وبين دولار البنك بتفهم السبب بدل ما تتفاجئ بالسعر.
            </p>
          </section>

          <section className="cp-section cp-about" aria-labelledby="sd-calc-h">
            <h2 id="sd-calc-h">إزاي بيتحسب؟</h2>
            <p>
              الطريقة بسيطة وتقدر تعملها بنفسك: اضرب سعر جرام الذهب عيار 24 بالجنيه في 31.1 (عدد جرامات الأونصة)،
              وبعدين اقسم الناتج على سعر الأونصة بالدولار.
            </p>
            {example != null ? (
              <table className="spec-table">
                <tbody>
                  <tr>
                    <th>سعر جرام عيار 24 (بيع)</th>
                    <td>{n0(k24)} جنيه</td>
                  </tr>
                  <tr>
                    <th>سعر الأونصة العالمي</th>
                    <td>${nUsd(ounce)}</td>
                  </tr>
                  <tr>
                    <th>الحسبة</th>
                    <td dir="ltr" style={{ textAlign: 'right' }}>
                      {n0(k24)} × 31.1035 ÷ {nUsd(ounce)} ≈ {n2(example)}
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : null}
            <p className="cp-note">
              الرقم الناتج قريب من دولار الصاغة المعروض فوق، والفرق البسيط بيجي من اختلاف مصادر الأسعار
              وتوقيت التحديث.
            </p>
          </section>

          <section className="cp-section cp-about" aria-labelledby="sd-gap-h">
            <h2 id="sd-gap-h">إيه معنى الفجوة السعرية؟</h2>
            <p>
              الفجوة هي الفرق بين دولار الصاغة ودولار البنك. لما تكون صغيرة، معناها إن الذهب في السوق
              متسعّر قريب من الدولار الرسمي. ولما تتسع، معناها إن التجار بيحسبوا الذهب على دولار أعلى من
              اللي في البنوك. وبتتحرك الفجوة مع الأخبار وحركة الطلب على الذهب، فمتاخدش رقم يوم واحد كحقيقة ثابتة.
            </p>
            <p className="cp-note">
              ده مؤشر اقتصادي تقديري للمتابعة فقط، مش سعر للتداول ومش نصيحة مالية. التعامل في العملات بيتم من
              خلال البنوك وشركات الصرافة المرخصة.
            </p>
          </section>

          <section className="cp-section cp-about" aria-labelledby="sd-links-h">
            <h2 id="sd-links-h">أسعار ليها علاقة</h2>
            <ul style={{ lineHeight: 2, paddingInlineStart: 20 }}>
              <li><Link to="/currency/usd">سعر الدولار اليوم في البنوك</Link></li>
              <li><Link to="/gold/24">سعر الذهب عيار 24 اليوم</Link></li>
              <li><Link to="/gold/21">سعر الذهب عيار 21 اليوم</Link></li>
              <li><Link to="/gold/bars">سعر سبائك الذهب اليوم</Link></li>
              <li><Link to="/gold/ounce">سعر أونصة الذهب اليوم بالجنيه والدولار</Link></li>
              <li><Link to="/">كل أسعار الذهب لحظة بلحظة</Link></li>
            </ul>
          </section>
        </>
      )}

      <FaqSection id="sd-faq" title="أسئلة شائعة عن دولار الصاغة" items={FAQS} />

      <RelatedArticles slugs={['sagha-dollar-gold-price-egypt', 'why-gold-price-differs-shops', 'gold-price-today-egypt']} />
    </div>
  );
}
