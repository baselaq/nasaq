import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function DpaPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
        <article className="rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm prose prose-zinc max-w-none">
          <h1>ملخص اتفاقية معالجة البيانات (DPA)</h1>
          <p className="text-sm text-amber-700">
            [Placeholder — for lawyer review before production]
          </p>

          <h2>الأطراف</h2>
          <p>
            النادي (المتحكم في البيانات) ونسق (معالج البيانات) يعملان معاً
            لإدارة بيانات الأعضاء والموظفين.
          </p>

          <h2>موضوع المعالجة</h2>
          <p>
            إدارة العضوية، الفرق، الفعاليات، الرسوم، والاتصالات المتعلقة
            بالنادي.
          </p>

          <h2>التزامات نسق</h2>
          <ul>
            <li>معالجة البيانات فقط حسب تعليمات النادي</li>
            <li>تطبيق تدابير أمنية مناسبة</li>
            <li>مساعدة النادي في الاستجابة لطلبات أصحاب البيانات</li>
            <li>إخطار النادي عند أي خرق للبيانات</li>
          </ul>

          <h2>النقل الدولي</h2>
          <p>
            تُعالج البيانات ضمن بنية EU-aligned مع ضمانات تعاقدية قياسية عند
            الحاجة.
          </p>

          <p>
            للاستفسارات:{" "}
            <a href="mailto:privacy@nasaq.com">privacy@nasaq.com</a>
          </p>

          <p>
            <Link href="/">العودة للصفحة الرئيسية</Link>
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
