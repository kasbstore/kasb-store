import { Lockup } from "@/components/brand";
import products from "@/data/products.json";
import { imgSmall } from "@/lib/catalog";

const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 });
const hero = products.find((p) => p.slug === "zen-x5") || products[0];
const show = products.filter((p) => p.featured).slice(0, 3);

export default function Page() {
  return (
    <div className="vc__page">
      <header className="vc__head">
        <Lockup lang="ar" cls="vc__mark" />
        <nav><a href="/ar/c/all">الأجهزة</a><a href="/ar/c/all">العروض</a><a href="/ar/info/shipping/">التوصيل</a></nav>
        <span className="vc__cart">السلة · ٠</span>
      </header>

      <section className="vc__hero">
        <div className="vc__imgwrap"><img src={imgSmall(hero.image)} alt={hero.name.ar} /></div>
        <div className="vc__copy">
          <p className="vc__kick">مصر · ٢٠٢٦</p>
          <h1>تكنولوجيا<br />بلا <em>لف ودوران.</em></h1>
          <p className="vc__sub">٢٢ جهاز مختار بضمان سنة، وتوصيل ١-٣ أيام لكل المحافظات.</p>
          <div className="vc__btns">
            <a className="vc__btn" href="/ar/c/all">اتفرج على الأجهزة ←</a>
            <a className="vc__btn vc__btn--ghost" href={`/ar/p/${hero.slug}/`}>{hero.name.ar}</a>
          </div>
          <div className="vc__price">
            <span>يبدأ من</span>
            <b>{nf.format(hero.price)} <i>ج.م</i></b>
          </div>
        </div>
      </section>

      <div className="vc__marquee" aria-hidden="true">
        <div>{[0, 1].map((k) => (
          <span key={k}>ضمان سنة · استبدال ١٤ يوم · دفع عند الاستلام · توصيل لكل مصر · تركيب مجاني للشاشات · </span>
        ))}</div>
      </div>

      <section className="vc__show">
        <div className="vc__sechead"><h2>الأكثر طلبًا</h2><a href="/ar/c/all">الكل ←</a></div>
        <div className="vc__cards">
          {show.map((p, i) => (
            <a className="vc__card" href={`/ar/p/${p.slug}/`} key={p.slug}>
              <span className="vc__num">{String(i + 1).padStart(2, "0")}</span>
              <img src={imgSmall(p.image)} alt={p.name.ar} />
              <b>{p.name.ar}</b>
              <em>{nf.format(p.price)} ج.م</em>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
