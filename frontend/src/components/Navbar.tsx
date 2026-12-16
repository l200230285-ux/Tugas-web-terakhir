"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavbarProps = {
  namaSingkat?: string;
  tagline?: string;
};

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/layanan", label: "Layanan" },
  { href: "/berita", label: "Berita" },
  { href: "/agenda", label: "Agenda" },
  { href: "/kontak", label: "Kontak" },
  { href: "/kelola", label: "Kelola" },
];

export default function Navbar({
  namaSingkat = "PRM Banyuanyar",
  tagline = "Pimpinan Ranting Muhammadiyah Banyuanyar",
}: NavbarProps) {
  const pathname = usePathname();
  const [terbuka, setTerbuka] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/15 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-3" onClick={() => setTerbuka(false)}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-sm font-bold text-white">
            M
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900">
              {namaSingkat}
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">{tagline}</span>
          </div>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const aktif =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  aktif
                    ? "bg-emerald-800 text-white"
                    : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setTerbuka((prev) => !prev)}
          aria-expanded={terbuka}
          aria-label="Buka atau tutup menu navigasi"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 md:hidden"
        >
          <span className="text-xs font-semibold">{terbuka ? "Tutup" : "Menu"}</span>
        </button>
      </div>

      {terbuka && (
        <nav
          aria-label="Navigasi ponsel"
          className="border-t border-slate-100 bg-white px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const aktif =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setTerbuka(false)}
                    className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                      aktif
                        ? "bg-emerald-800 text-white"
                        : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}