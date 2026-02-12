import { HeroSection } from '@/components/home/hero-section'
import { createClient } from '@/utils/supabase/server'
import { ContentSection } from '@/components/home/content-section'
import { CategoryShowcase } from '@/components/home/category-showcase'
import { Preloader } from '@/components/ui/preloader'
import { FeaturedProductsSection } from '@/components/home/featured-product-section'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: sections } = await supabase
    .from('home_sections')
    .select('*')
    .eq('active', true)
    .order('position', { ascending: true })

  return (
    <main className="flex flex-col w-full relative">
      {sections && sections.length > 0 ? (
        sections.map((section: any) => {
          if (section.section_type === 'hero') {
            return (
              <HeroSection
                key={section.id}
                title={section.title}
                subtitle={section.subtitle}
                ctaText={section.cta_text}
                ctaLink={section.cta_link}
                videoUrl={section.video_url}
                imageUrl={section.image_url}
                mobileVideoUrl={section.mobile_video_url}
                mobileImageUrl={section.mobile_image_url}
              />
            )
          }
          if (section.section_type === 'category_showcase') {
            return (
              <CategoryShowcase
                key={section.id}
                items={section.content_data}
              />
            )
          }
          if (section.section_type === 'featured_products') {
            return <FeaturedProductsSection key={section.id} section={section} />
          }
          return (
            <ContentSection
              key={section.id}
              imageSrc={section.image_url}
              mobileImageSrc={section.mobile_image_url}
              title={section.title}
              subtitle={section.subtitle}
              ctaText={section.cta_text}
              alignment={section.alignment}
              aspectRatio={section.aspect_ratio}
            />
          )
        })
      ) : (
        <div className="flex flex-col w-full min-h-screen items-center justify-center text-center bg-black text-white">
          <HeroSection
            title="Premium Collection 2026"
            subtitle="The Future of Fashion"
            ctaText="Shop Now"
            ctaLink="/products"
          />
          <ContentSection
            imageSrc="https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            title="New Season Arrivals"
            subtitle="Fall / Winter 2026"
            ctaText="Shop Collection"
            alignment="center"
            aspectRatio="landscape"
          />
          <CategoryShowcase />
        </div>
      )}
    </main>
  )
}
