import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { CartSync } from "@/components/cart/cart-sync";

export const metadata: Metadata = {
  title: {
    default: "VYBN | Premium Streetwear",
    template: "%s | VYBN"
  },
  description: "Elevated streetwear for the modern generation. Shop the latest drops of oversize tees, hoodies, and accessories.",
};

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar />
      <CartSync />
      <main className="flex-1 w-full flex flex-col items-center">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
