import type { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div id="public-shell" className="flex min-h-screen flex-col">
      <Header />
      <main id="public-main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
