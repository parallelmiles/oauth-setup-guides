import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "OAuth Setup Guides",
  description: "How hard is it to get an OAuth app approved? Guides with evidence, plus live agent research for any app.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/"><b>OAuth Setup Guides</b></Link>
          <Link href="/about">How this works</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
