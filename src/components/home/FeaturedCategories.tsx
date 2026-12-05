import { CategoryCard } from '@/components/courses/CategoryCard'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { categories } from '@/data/categories'

export function FeaturedCategories() {
  return (
    <section id="categories" aria-labelledby="categories-title" className="section">
      <div className="container-page">
        <SectionHeading
          id="categories-title"
          title="Explore by Interest"
          description="Start with what they already love, or something they have never tried."
        />
        <RevealGroup as="ul" className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6" amount={0.15}>
          {categories.map((category) => (
            <RevealItem as="li" key={category.id}>
              <CategoryCard category={category} />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
