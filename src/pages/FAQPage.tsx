import { MessageCircleQuestion } from 'lucide-react'
import { Accordion } from '@/components/ui/Accordion'
import { ButtonLink } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { faqs } from '@/data/faqs'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function FAQPage() {
  useDocumentTitle('FAQs')
  return (
    <>
      <PageHeader
        title="Frequently Asked Questions"
        description="Everything you need to know about finding, booking and paying for classes."
      />
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1fr_20rem] lg:gap-16 lg:py-20">
        <Accordion
          items={faqs.map((f) => ({
            title: f.question,
            content: f.answer.map((p) => <p key={p}>{p}</p>),
          }))}
        />
        <aside className="self-start rounded-[1.25rem] bg-lavender-card p-6 lg:sticky lg:top-28">
          <MessageCircleQuestion className="size-6 text-brand" aria-hidden />
          <h2 className="mt-3 text-lg font-bold">Still have a question?</h2>
          <p className="mt-2 text-base text-muted">Send us a message and we’ll point you in the right direction.</p>
          <ButtonLink to="/contact" variant="secondary" className="mt-5 w-full">
            Contact us
          </ButtonLink>
        </aside>
      </div>
    </>
  )
}
