import Link from "next/link";
import { EmptyArt } from "@/components/art";

export default function NotFound() {
  return (
    <section className="wrap">
      <div className="empty">
        <EmptyArt />
        <h1>404</h1>
        <p>الصفحة مش موجودة. / This page does not exist.</p>
        <Link className="btn btn--gold" href="/ar">كسب</Link>
      </div>
    </section>
  );
}
