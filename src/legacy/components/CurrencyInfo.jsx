import { Link } from '@/lib/router-compat.jsx';
import FaqSection from './FaqSection.jsx';
import { CURRENCY_META, CURRENCY_ORDER } from '../data/currencies.js';
import { CURRENCY_FACTS, currencyLabel } from '../data/currencyFacts.js';
import { useLang } from '../context/LangContext.jsx';

const n2 = (v) => Number(v).toFixed(2);

// نص حقيقي في صفحة العملة: شرح + أسعار عملات تانية بروابط + أسئلة شائعة (FAQ schema).
// الأرقام بتيجي من نفس بيانات الصفحة (SSR) فجوجل بيشوفها في الـ HTML.
export default function CurrencyInfo({ code, rates }) {
  const { lang } = useLang();
  const meta = CURRENCY_META[code];
  if (!meta || lang === 'en') return null;
  const label = currencyLabel(meta.name);
  const up = code.toUpperCase();
  const r = rates?.[code];
  const fact = CURRENCY_FACTS[code] || '';
  const others = CURRENCY_ORDER.filter((c) => c !== code && rates?.[c]).slice(0, 6);

  const priceNow = r
    ? `سعر الشراء النهاردة ${n2(r.buy)} جنيه وسعر البيع ${n2(r.sell)} جنيه، والفرق بينهم ${n2(r.sell - r.buy)} جنيه.`
    : 'الأسعار بتتحدث تلقائيًا طول اليوم.';

  const faqs = [
    [
      `كام سعر ${label} النهاردة مقابل الجنيه المصري؟`,
      r
        ? `سعر الشراء ${n2(r.buy)} جنيه وسعر البيع ${n2(r.sell)} جنيه (متوسط ${n2(r.mid)} جنيه) لكل 1 ${up}. الأسعار بتتحدث تلقائيًا، وممكن تختلف شوية عن البنك أو مكتب الصرافة وقت التنفيذ.`
        : `الأسعار بتتحدث تلقائيًا طول اليوم، وممكن تختلف شوية عن البنك أو مكتب الصرافة وقت التنفيذ.`,
    ],
    [
      'إيه الفرق بين سعر الشراء وسعر البيع؟',
      `سعر البيع هو اللي بتشتري بيه ${label} من البنك أو الصرافة، وسعر الشراء هو اللي بيدفعه لك لو بعت له عملتك. سعر الشراء بيبقى أقل، والفرق بينهم هو هامش الجهة.`,
    ],
    [
      `إيه هي ${label}؟`,
      fact || `${label} من العملات المتداولة مقابل الجنيه المصري.`,
    ],
    [
      `إزاي أحوّل مبلغ بـ ${label} لجنيه مصري؟`,
      `استخدم محول العملات في الصفحة: اختار ${up} واكتب المبلغ وهيظهرلك المقابل بالجنيه على السعر الحالي. أو اضرب المبلغ في سعر البيع لو بتشتري، وفي سعر الشراء لو بتبيع.`,
    ],
    [
      'هل السعر هنا هو سعر البنك بالظبط؟',
      'لأ، الأسعار استرشادية للمتابعة والمقارنة. اسأل البنك أو مكتب الصرافة عن السعر النهائي قبل أي عملية، وراجع صفحة إخلاء المسؤولية.',
    ],
  ];

  return (
    <>
      <section className="cp-section cp-about" aria-labelledby={`cur-about-${code}`}>
        <h2 id={`cur-about-${code}`}>سعر {label} اليوم في مصر</h2>
        <p>
          بتعرض ذهبي سعر {label} ({up}) مقابل الجنيه المصري بتحديث تلقائي طول اليوم. {priceNow}
        </p>
        {fact && <p>{fact}</p>}
      </section>

      {others.length > 0 && (
        <section className="cp-section cp-about" aria-labelledby={`cur-others-${code}`}>
          <h2 id={`cur-others-${code}`}>أسعار عملات تانية مقابل الجنيه</h2>
          <ul style={{ lineHeight: 2, paddingInlineStart: 20 }}>
            {others.map((c) => (
              <li key={c}>
                <Link to={`/currency/${c}`}>سعر {currencyLabel(CURRENCY_META[c].name)} اليوم</Link>
                {': '}بيع {n2(rates[c].sell)} جنيه
              </li>
            ))}
          </ul>
          <p>
            شوف كمان <Link to="/currencies">كل أسعار العملات</Link> و<Link to="/">سعر الذهب اليوم</Link>
            {code === 'usd' && (
              <>
                {' '}و<Link to="/currency/sagha-dollar">الفرق بين دولار البنك ودولار الصاغة</Link>
              </>
            )}
            .
          </p>
        </section>
      )}

      <FaqSection id={`cur-faq-${code}`} title={`أسئلة شائعة عن ${label}`} items={faqs} />
    </>
  );
}
