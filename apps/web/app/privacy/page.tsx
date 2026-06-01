import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
        <article className="rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm prose prose-zinc max-w-none">
          <h1>سياسة الخصوصية</h1>
          <p className="text-sm text-amber-700">
            [Placeholder — for lawyer review before production]
          </p>

          <h2>البيانات التي نجمعها</h2>
          <p>
            نجمع بيانات الأعضاء والمدربين والإداريين اللازمة لتشغيل النادي:
            الأسماء، أرقام الهاتف، تواريخ الميلاد، وبيانات الفرق والفعاليات
            والرسوم.
          </p>

          <h2>الغرض من المعالجة</h2>
          <p>
            نستخدم البيانات لتقديم خدمات إدارة النادي، التواصل مع الأعضاء،
            ومعالجة المدفوعات والحضور.
          </p>

          <h2>الاحتفاظ بالبيانات</h2>
          <p>
            نحتفظ بالبيانات طوال مدة اشتراك النادي ما لم يطلب الحذف وفق
            القانون المعمول به.
          </p>

          <h2>الاستضافة</h2>
          <p>
            تُستضاف بيانات نسق في بنية EU-aligned مع ضمانات GDPR مناسبة لبيانات
            القُصّر.
          </p>

          <h2>حقوقك</h2>
          <p>
            يمكنك طلب الوصول أو التصحيح أو الحذف عبر{" "}
            <a href="mailto:privacy@nasaq.com">privacy@nasaq.com</a>.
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
