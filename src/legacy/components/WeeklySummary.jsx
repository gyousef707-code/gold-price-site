import { useLang } from '../context/LangContext.jsx';

const fmt = (n) => Math.round(n).toLocaleString('en-US');
const span = (d) => (d === 2 ? 'يومين' : `${d} أيام`);

// فقرة بتتكتب في الصفحة (مش بس في الوصف) بملخص تغيّر السعر، وبتتحسب من الأرشيف
// اليومي في السيرفر، فجوجل بيشوف نص متجدد بأرقام حقيقية.
export default function WeeklySummary({ summary }) {
  const { lang } = useLang();
  if (!summary || lang === 'en') return null;
  const { days, k21, k24 } = summary;
  const diff = k21.to - k21.from;
  const pct = (diff / k21.from) * 100;
  const absPct = Math.abs(pct).toFixed(1);
  const stable = Math.abs(pct) < 0.2;
  const lead = stable
    ? `استقر سعر الذهب في مصر تقريبًا خلال آخر ${span(days)}`
    : `شهد سعر الذهب في مصر ${diff > 0 ? 'ارتفاعًا' : 'انخفاضًا'} خلال آخر ${span(days)}`;
  const k24Part = k24 ? `، وعيار 24 من ${fmt(k24.from)} إلى ${fmt(k24.to)} جنيه` : '';
  const diffPart = stable ? '' : ` (بفارق ${fmt(Math.abs(diff))} جنيه، حوالي ${absPct}%)`;
  return (
    <section className="cp-section cp-about" aria-labelledby="weekly-h">
      <h2 id="weekly-h">ملخص حركة سعر الذهب في مصر</h2>
      <p>
        {lead}: جرام عيار 21 انتقل من {fmt(k21.from)} إلى {fmt(k21.to)} جنيه{diffPart}
        {k24Part}. الملخص ده بيتحدث تلقائيًا من أسعار الذهب المسجلة يوميًا على ذهبي.
      </p>
    </section>
  );
}
