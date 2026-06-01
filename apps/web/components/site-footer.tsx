import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-6 text-sm text-zinc-600 sm:flex-row sm:justify-center sm:gap-6">
        <Link href="/privacy" className="hover:text-teal-700">
          سياسة الخصوصية
        </Link>
        <Link href="/dpa" className="hover:text-teal-700">
          ملخص اتفاقية معالجة البيانات
        </Link>
        <span className="text-zinc-400">© {new Date().getFullYear()} Nasaq</span>
      </div>
    </footer>
  );
}
