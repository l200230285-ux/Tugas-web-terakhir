import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { fetchApi, type ProfilData, type TautanItem } from "@/lib/api";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});



export const metadata: Metadata = {
  title: {
    default: "PRM Banyuanyar — Pimpinan Ranting Muhammadiyah Banyuanyar",
    template: "%s | PRM Banyuanyar",
  },
  description:
    "Website informasi profil, layanan/program, berita, dan agenda Pimpinan Ranting Muhammadiyah Banyuanyar.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let profil: ProfilData | null = null;
  let tautan: TautanItem[] = [];

  try {
    profil = await fetchApi<ProfilData>("/api/profil/");
  } catch {
    profil = null;
  }

  try {
    tautan = await fetchApi<TautanItem[]>("/api/tautan/");
  } catch {
    tautan = [];
  }

  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased`}
      >
        <Navbar
          namaSingkat={profil?.nama_singkat || "PRM Banyuanyar"}
          tagline={profil?.nama || "Pimpinan Ranting Muhammadiyah Banyuanyar"}
        />
        <main className="flex-1">{children}</main>
        <Footer profil={profil} tautan={tautan} />
      </body>
    </html>
  );
}