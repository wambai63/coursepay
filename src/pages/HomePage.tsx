import { Hero } from '@/components/home/Hero'
import { TrustStrip } from '@/components/home/TrustStrip'
import { PopularClasses } from '@/components/home/PopularClasses'
import { HowItWorks } from '@/components/home/HowItWorks'
import { FeaturedCategories } from '@/components/home/FeaturedCategories'
import { WhyCoursePay } from '@/components/home/WhyCoursePay'
import { FinalCta } from '@/components/home/FinalCta'

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <PopularClasses />
      <HowItWorks />
      <FeaturedCategories />
      <WhyCoursePay />
      <FinalCta />
    </>
  )
}
