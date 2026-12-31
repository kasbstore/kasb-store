import { Lockup } from "@/components/brand";
import products from "@/data/products.json";
import { imgSmall } from "@/lib/catalog";

const nf = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 });
const pick = products.filter((p) => p.featured).slice(0, 4);
const hero = products.find((p) => p.slug === "ord-book-16-pro") || products[0];

export default function Page() {
  return (
    <div className="va__page">
      <header className="va__top">
        <span>العدد الأول · ديسمبر ٢٠٢٦</span>
        <Lockup lang="ar" cls="va__mark" />
        <span>القاهرة</span>
      </header>

      <section className="va__hero">
        <div className="va__lead">
          <p className="va__eyebrow">مختارات كسب</p>
          <h1>تقنية<br /><em>تُختار</em> بذوق.</h1>
          <p className="va__sub">مختارات قليلة، مش كتالوج. كل جهاز بنكتب عنه بنجربه الأول، وبنقول لك عيبه قبل مزاياه.</p>
          <a className="va__cta" href="#list">اقرأ المختارات <span>←</span></a>
          <dl className="va__facts">
            <div><dt>٢٢</dt><dd>جهاز مختار</dd></div>
            <div><dt>سنة</dt><dd>ضمان كامل</dd></div>
            <div><dt>١-٣</dt><dd>أيام توصيل</dd></div>
          </dl>
        </div>
        <figure className="va__figure">
          <img src={imgSmall(hero.image)} alt={hero.name.ar} />
          <figcaption>
            <b>{hero.name.ar}</b>
            <span>{hero.tagline.ar}</span>
            <i>{nf.format(hero.price)} ج.م</i>
          </figcaption>
        </figure>
      </section>

      <section className="va__list" id="list">
        <div className="va__listhead"><span>٠١</span><h2>المختارات</h2><span>أربعة من أصل ٢٢</span></div>
        {pick.map((p, i) => (
          <a className="va__row" href={`/ar/p/${p.slug}/`} key={p.slug}>
            <span className="va__idx">{String(i + 1).padStart(2, "0")}</span>
            <span className="va__name"><b>{p.name.ar}</b><em>{p.tagline.ar}</em></span>
            <span className="va__price">{nf.format(p.price)} <i>ج.م</i></span>
            <span className="va__go">←</span>
          </a>
        ))}
      </section>

      <section className="va__notes">
        <div className="va__note"><span>٠٢</span><h3>ليه بنختار قليل</h3><p>بنعرض ٢٢ جهاز بدل ٢٢٠٠. الفلترة الأرحم من البحث، والقرار بياخد دقايق مش أيام.</p></div>
        <div className="va__note"><span>٠٣</span><h3>الضمان مش كلمة على الورق</h3><p>سنة كاملة على كل جهاز، و١٤ يوم استبدال من غير أسئلة، وقطع غيار أصلية في مركز الخدمة.</p></div>
        <div className="va__note"><span>٠٤</span><h3>يوم تعرفه قبل ما تدفع</h3><p>١-٣ أيام عمل لكل محافظات مصر، والتاريخ بيظهر لك في الشيك أوت مش بعديه.</p></div>
      </section>
    </div>
  );
}
