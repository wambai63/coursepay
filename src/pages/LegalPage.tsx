import { PageHeader } from '@/components/ui/PageHeader'
import { DemoNotice } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const content = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'What this prototype stores',
        body: 'Your cart, demonstration orders and any account you create are saved in your browser’s local storage on this device. Passwords are stored only as a salted hash. Nothing is sent to a server.',
      },
      {
        heading: 'Removing your data',
        body: 'Clearing this site’s data in your browser settings removes everything Course Pay has stored on this device.',
      },
      {
        heading: 'A live service',
        body: 'A production Course Pay service would publish a full privacy policy covering what personal data is collected, why, how long it is kept and how to exercise your rights.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      {
        heading: 'Demonstration only',
        body: 'This site is a product prototype. Classes, instructors, schedules and prices are sample content, and no booking or payment made here is real.',
      },
      {
        heading: 'Bookings and cancellations',
        body: 'Cancellation and refund rules shown in this prototype are placeholders. A live service would set and display its own terms before payment.',
      },
    ],
  },
} as const

export default function LegalPage({ kind }: { kind: keyof typeof content }) {
  const page = content[kind]
  useDocumentTitle(page.title)
  return (
    <>
      <PageHeader title={page.title} />
      <div className="container-page max-w-3xl py-16">
        <DemoNotice>This is placeholder text for a demonstration product, not a legal document.</DemoNotice>
        <div className="mt-10 space-y-10">
          {page.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-2xl font-bold tracking-[-0.02em]">{s.heading}</h2>
              <p className="mt-3 text-base leading-relaxed text-ink sm:text-lg">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
