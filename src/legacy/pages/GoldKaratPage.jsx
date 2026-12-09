import { lazy, Suspense } from 'react';
import { Link, useParams, Navigate } from '@/lib/router-compat.jsx';
import Seo from '../components/Seo.jsx';
import JsonLd from '../components/JsonLd.jsx';
import RelatedArticles from '../components/RelatedArticles.jsx';
import useApiData from '../hooks/useApiData.js';
import { goldKarats, goldKaratsDesc } from '../data/gold.js';
import { karatFaqs } from '../data/karatFaqs.js';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/jsonld.js';

const PriceHistoryChart = lazy(() => import('../components/PriceHistoryChart.jsx'));

const WEIGHTS = [1, 5, 10, 20, 50, 100];
const GRAMS_PER_OUNCE = 31.1034768;
const fmt = (n) => Math.round(n).toLocaleString('en-US');

const RELATED_BY_KARAT = {
  '24': ['gold-karat-types-explained', 'difference-21-24-karat'],
  '22': ['gold-karat-types-explained', 'gold-price-today-egypt'],
  '21': ['difference-21-24-karat', 'gold-price-today-egypt'],
  '18': ['gold-karat-types-explained', 'gold-vs-silver-investment'],
  '14': ['gold-karat-types-explained', 'why-gold-price-differs-shops'],
  '12': ['gold-karat-types-explained', 'why-gold-price-differs-shops'],
};

export default function GoldKaratPage() {
  const { karat } = useParams();
  const info = goldKarats.find((g) => g.karat === karat);
  const { data } = useApiData('/api/public/gold-price', { intervalMs: 60000 });

  if (!info) return <Navigate to="/tools" replace />;

  const price = data?.caratPrices?.[karat];
  const faqs = karatFaqs[karat] || [];
  const otherKarats = goldKaratsDesc.filter((g) => g.karat !== karat);

  return (
    <div className="page-wrap">
      <Seo title={info.title} description={info.description} path={`/gold/${karat}`} type="article" />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'الأدوات', path: '/tools' },
          { name: `عيار ${karat}`, path: `/gold/${karat}` },
        ])}
      />

      <div className="breadcrumb">
        <Link to="/">الرئيسية</Link> / <Link to="/tools">الأدوات</Link> / عيار {karat}
      </div>
      <span className="eyebrow">أسعار الذهب</span>
      <h1>{info.h1}</h1>

      <div className="live-cta">
        <div>
          <p style={{ fontWeight: 700, marginBottom: 4 }}>
            البيع: {price ? price.sell.toLocaleString('en-US') : '—'} ج.م
          </p>
          <p style={{ margin: 0 }}>
            الشراء: {price ? price.buy.toLocaleString('en-US') : '—'} ج.م
          </p>
        </div>
        <Link to="/#tool-gold-calc" className="btn">احسب قيمة ذهبك</Link>
      </div>

      {price && karat !== '24' && (
        <section aria-labelledby="kw-h" style={{ margin: '18px 0' }}>
          <h2 id="kw-h">سعر الذهب عيار {karat} بالوزن</h2>
          <table className="spec-table">
            <thead>
              <tr><th>الوزن</th><th>البيع</th><th>الشراء</th></tr>
            </thead>
            <tbody>
              {WEIGHTS.map((w) => (
                <tr key={w}>
                  <th>{w} جرام</th>
                  <td>{fmt(price.sell * w)} ج.م</td>
                  <td>{fmt(price.buy * w)} ج.م</td>
                </tr>
              ))}
              <tr>
                <th>أونصة ({GRAMS_PER_OUNCE.toFixed(2)} جرام)</th>
                <td>{fmt(price.sell * GRAMS_PER_OUNCE)} ج.م</td>
                <td>{fmt(price.buy * GRAMS_PER_OUNCE)} ج.م</td>
              </tr>
            </tbody>
          </table>
          <p style={{ fontSize: 13, opacity: 0.75 }}>الأسعار استرشادية ولا تشمل المصنعية ولا الضريبة.</p>
        </section>
      )}

      {karat === '24' && (
        <section aria-labelledby="kw-h" style={{ margin: '18px 0' }}>
          <h2 id="kw-h">سعر سبائك الذهب عيار 24 بالوزن</h2>
          <p>
            السبائك بتتباع من عيار 24 بأوزان ثابتة. شوف سعر كل وزن (من 1 جرام لحد 100 جرام والأونصة)
            مع حاسبة لأي وزن في صفحة <Link to="/gold/bars">سعر سبائك الذهب اليوم</Link>.
          </p>
        </section>
      )}

      <Suspense fallback={null}>
        <PriceHistoryChart
          endpoint="/api/public/gold-history"
          titleAr={`تطور سعر ذهب عيار ${karat}`}
          titleEn={`${karat}K gold price trend`}
          dataKey={`karat${karat}_sell`}
          livePrice={price?.sell ?? null}
          tone="gold"
        />
      </Suspense>

      <p>{info.intro}</p>
      {info.detail && <p>{info.detail}</p>}

      {info.specRows.length > 0 && (
        <table className="spec-table">
          <tbody>
            {info.specRows.map(([label, value], i) => (
              <tr key={i}><th>{label}</th><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
      )}

      {faqs.length > 0 && (
        <section aria-labelledby="faq-h" style={{ margin: '18px 0' }}>
          <JsonLd data={faqJsonLd(faqs)} />
          <h2 id="faq-h">أسئلة شائعة عن عيار {karat}</h2>
          {faqs.map(([q, a]) => (
            <details key={q} style={{ marginBottom: 8 }}>
              <summary style={{ fontWeight: 700, cursor: 'pointer' }}>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      )}

      <RelatedArticles slugs={RELATED_BY_KARAT[karat]} />

      <div className="related-box">
        <h3>اقرأ أيضًا - باقي العيارات</h3>
        <ul>
          {otherKarats.map((g) => (
            <li key={g.karat}><Link to={`/gold/${g.karat}`}>سعر عيار {g.karat} اليوم</Link></li>
          ))}
          <li><Link to="/gold/pound">سعر الجنيه الذهب اليوم</Link></li>
          <li><Link to="/gold/bars">سعر سبائك الذهب اليوم</Link></li>
        </ul>
      </div>
    </div>
  );
}
