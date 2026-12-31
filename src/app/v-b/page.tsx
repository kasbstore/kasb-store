import { Lockup } from "@/components/brand";
import products from "@/data/products.json";
import { imgSmall } from "@/lib/catalog";
import categories from "@/data/categories.json";

const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 });
const grid = products.slice(0, 8);
const deals = products.filter((p) => p.compareAt).slice(0, 3);

function Card({ p }: { p: (typeof products)[number] }) {
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  return (
    <a className="vb__card" href={`/ar/p/${p.slug}/`}>
      <span className="vb__media">
        <img src={imgSmall(p.image)} alt={p.name.ar} />
        {off > 0 && <i className="vb__off">-{off}٪</i>}
        {p.badge && <i className="vb__badge">{p.badge.ar}</i>}
      </span>
      <span className="vb__body">
        <em className="vb__brand">{p.brand}</em>
        <b className="vb__name">{p.name.ar}</b>
        <span className="vb__rate">★★★★★ <i>(٤٫٨)</i></span>
        <span className="vb__prices">
          <strong>{nf.format(p.price)} ج.م</strong>
          {p.compareAt ? <s>{nf.format(p.compareAt)}</s> : null}
        </span>
        <span className={`vb__stock ${p.stock > 0 ? "is-in" : "is-out"}`}>{p.stock > 0 ? `متوفر · ${p.stock} قطعة` : "خلص"}</span>
        <span className="vb__add">أضف للسلة</span>
      </span>
    </a>
  );
}

export default function Page() {
  return (
    <div className="vb__page">
      <div className="vb__strip">توصيل مجاني فوق ٥٠٠٠ ج.م · دفع عند الاستلام أو بطاقة أو محفظة · ضمان سنة</div>
      <header className="vb__head">
        <Lockup lang="ar" cls="vb__mark" />
        <form className="vb__search"><input placeholder="دوّر على موبايل، لابتوب، شاشة…" /><button type="button">بحث</button></form>
        <div className="vb__actions"><span>حسابي</span><span>السلة · ٠</span></div>
      </header>
      <nav className="vb__chips">
        {categories.map((c) => <a key={c.id} href={`/ar/c/${c.slug}/`}>{c.name.ar}</a>)}
        <a href="/ar/c/all">كل المنتجات</a>
      </nav>

      <section className="vb__banners">
        <a className="vb__banner vb__banner--main" href="/ar/c/audio/">
          <em>عروض الأسبوع</em>
          <b>خصم يصل لـ ٣٠٪ على الصوتيات</b>
          <span>سماعات، سبيكرات، وإيربودز — لحد آخر الشهر</span>
          <i>اتفرج على العروض ←</i>
        </a>
        <a className="vb__banner vb__banner--sm" href="/ar/info/warranty/"><b>ضمان سنة</b><span>على كل جهاز</span></a>
        <a className="vb__banner vb__banner--sm vb__banner--gold" href="/ar/info/shipping/"><b>استبدال ١٤ يوم</b><span>من غير أسئلة</span></a>
      </section>

      <section className="vb__main">
        <div className="vb__gridwrap">
          <div className="vb__sechead"><h2>الأكثر مبيعًا</h2><span>٨ أجهزة · محدّث النهاردة</span></div>
          <div className="vb__grid">{grid.map((p) => <Card key={p.slug} p={p} />)}</div>
        </div>
        <aside className="vb__side">
          <h3>عروض اليوم</h3>
          {deals.map((p) => (
            <a className="vb__deal" href={`/ar/p/${p.slug}/`} key={p.slug}>
              <img src={imgSmall(p.image)} alt="" />
              <span><b>{p.name.ar}</b><s>{nf.format(p.compareAt || 0)}</s><strong>{nf.format(p.price)} ج.م</strong></span>
            </a>
          ))}
          <div className="vb__serv">
            <b>خدمة كسب</b>
            <span>تركيب شاشات وتكييفات</span>
            <span>صيانة بقطع أصلية</span>
            <span>استشارة قبل الشراء</span>
          </div>
        </aside>
      </section>
    </div>
  );
}
