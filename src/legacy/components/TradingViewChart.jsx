import { useEffect, useRef } from 'react';
import FaIcon from './FaIcon.jsx';

// ملاحظة: سكربت TradingView تقيل (حوالي 800 كيلوبايت). بنحمّله بس لما
// (1) المستخدم يعمل أي حركة في الصفحة (سكرول/لمس/ضغط) و
// (2) قسم الرسم يقرّب من الشاشة.
export default function TradingViewChart({ symbol, id, timezone = 'Africa/Cairo' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let loaded = false;
    let interacted = false;
    let visible = typeof IntersectionObserver === 'undefined';
    let observer = null;
    const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'];

    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, onInteract));
      if (observer) observer.disconnect();
    };

    const load = () => {
      if (loaded) return;
      loaded = true;
      cleanup();
      el.innerHTML = '';
      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      script.async = true;
      script.innerHTML = JSON.stringify({
        autosize: false,
        width: '100%',
        height: '450',
        symbol,
        interval: '60',
        timezone,
        theme: 'dark',
        style: '1',
        locale: 'ar',
        enable_publishing: false,
        allow_symbol_change: true,
        // شريط أدوات الرسم على الجنب (خطوط، فيبوناتشي، قياس...) زي المواقع العالمية
        hide_side_toolbar: false,
        hide_top_toolbar: false,
        calendar: false,
        support_host: 'https://www.tradingview.com',
      });
      el.appendChild(script);
    };

    const tryLoad = () => {
      if (interacted && visible) load();
    };

    function onInteract() {
      interacted = true;
      tryLoad();
    }

    events.forEach((e) => window.addEventListener(e, onInteract, { passive: true }));

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          tryLoad();
        },
        { rootMargin: '300px' }
      );
      observer.observe(el);
    }

    return cleanup;
  }, [symbol, timezone]);

  return (
    <section className="tradingview-section">
      <div className="section-title-bar">
        <h2><FaIcon icon="fa-solid fa-chart-area" /> الرسم البياني (TradingView)</h2>
      </div>
      <div className="tradingview-widget-container" style={{ minHeight: 450, position: 'relative' }}>
        <div className="tradingview-widget-container__widget" id={id} ref={containerRef} style={{ height: 450 }} />
        {/* علامة الموقع فوق الشارت (مكانها بعيد عن لوجو TradingView عشان شروط الاستخدام) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '24%',
            bottom: 96,
            pointerEvents: 'none',
            direction: 'ltr',
            fontFamily: "'Cairo', Arial, sans-serif",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 2,
            color: '#e3b341',
            opacity: 0.45,
            textShadow: '0 1px 6px rgba(0,0,0,.35)',
            zIndex: 2,
          }}
        >
          zahaby
        </div>
      </div>
    </section>
  );
}
