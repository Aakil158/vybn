import Link from 'next/link'
import Image from 'next/image'
import { Separator } from '@/components/ui/separator'

const footerLinks = {
  shop: [
    { name: 'New Arrivals', href: '/products?sort=newest' },
    { name: 'Bestsellers', href: '/products?sort=bestsellers' },
    { name: 'Featured', href: '/products?sort=featured' },
    { name: 'Sale', href: '/products?sort=sale' },
    { name: 'Vybn Stories', href: '/blog' },
  ],
  support: [
    { name: 'Contact Us', href: '/support/contact-us' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Order Tracking', href: '/track-order' },
    { name: 'Size Guide', href: '/size-guide' },

  ],
  legal: [
    { name: 'Privacy Policy', href: '/legal/privacy-policy' },
    { name: 'Cookie Policy', href: '/legal/cookie-policy' },
    { name: 'Terms of Service', href: '/legal/terms-conditions' },
    { name: 'Shipping & Cancellation Policy', href: '/legal/shipping-policy' },
    { name: 'Return & Refund Policy', href: '/legal/return-policy' },
  ],
  social: [
    { name: 'Instagram', href: 'https://www.instagram.com/vybn.in/?hl=en' },
    { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100094104653239' },
    { name: 'Youtube', href: 'https://www.youtube.com/channel/UCyu8fxYhR9IvKKLo8w_ypsQ' },
  ]
}

export function SiteFooter() {
  return (
    <footer className="bg-white text-black border-t pt-12 pb-8 px-6 md:px-8">
      <div className="w-full max-w-[1800px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 mb-24">

          {/* Brand Col */}
          <div className="md:col-span-4 flex flex-col gap-6">
            <Link href="/" className="relative w-32 h-10">
              <Image
                src="/website-logo-BG-LESS.png"
                alt="VYBN"
                fill
                className="object-contain" // Black theme -> White background -> Black logo. Logo is black? Need to check. 
              // User said "use vybn logo bg less". If it's black text, it works on white.
              />
            </Link>
            <p className="text-zinc-600 max-w-sm text-sm leading-relaxed">
              Elevated streetwear for the modern generation. Designed in India, built for the world.
            </p>
          </div>

          {/* Links Cols */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="font-bold uppercase tracking-wider text-xs text-zinc-900">Shop</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map(link => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm font-medium text-zinc-600 hover:text-black transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h4 className="font-bold uppercase tracking-wider text-xs text-zinc-900">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map(link => (
                <li key={link.name}>
                  <Link href={link.href} className="text-sm font-medium text-zinc-600 hover:text-black transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h4 className="font-bold uppercase tracking-wider text-xs text-zinc-900">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map(link => (
                <li key={link.name}>
                  <Link href={link.href}
                    className="text-sm font-medium text-zinc-600 hover:text-black transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h4 className="font-bold uppercase tracking-wider text-xs text-zinc-900">Social</h4>
            <ul className="space-y-3">
              {footerLinks.social.map(link => (
                <li key={link.name}>
                  <Link href={link.href} target="_blank"
                    className="text-sm font-medium text-zinc-600 hover:text-black transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>
        <Separator className="bg-zinc-200 mb-8 h-px" />
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-500 font-medium">
          <p>© {new Date().getFullYear()} VYBN CLOTHING. All rights reserved.</p>
          <p>Built by <Link href="https://www.zingbizz.com" target="_blank">Zingbizz</Link></p>
        </div>
      </div>
    </footer>
  )
}
