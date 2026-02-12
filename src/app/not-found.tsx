import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-white">
      <div className="mb-8">
        <img src="/website-logo-BG-LESS.png" alt="VYBN" className="h-12 mx-auto" />
      </div>
      <h2 className="text-[12rem] font-black leading-none text-gray-100 absolute -z-10 select-none">404</h2>
      <div className="z-10">
        <h1 className="text-5xl font-bold tracking-tight mt-4">Lost in the sauce?</h1>
        <p className="text-muted-foreground mt-6 max-w-md text-lg mx-auto">
          The page you're searching for seems to have vanished into thin air. Let's get you back to the main drop.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
          <Link href="/">
            <Button size="lg" className="px-8 h-12 text-base font-bold uppercase rounded-none bg-black text-white hover:bg-zinc-800">
              Back to Home
            </Button>
          </Link>
          <Link href="/products">
            <Button size="lg" variant="outline" className="px-8 h-12 text-base font-bold uppercase rounded-none border-2 border-black hover:bg-black hover:text-white transition-all">
              Shop Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
