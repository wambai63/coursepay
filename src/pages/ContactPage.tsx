import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, HelpCircle } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, errorMessage } from '@/lib/api'
import { contactSchema, type ContactValues } from '@/lib/validation'
import { toast } from '@/store/toast'
import { useAuth } from '@/store/auth'

/** Validated contact form, saved through POST /api/contact */
export default function ContactPage() {
  useDocumentTitle('Contact')
  const user = useAuth((s) => s.user)
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    mode: 'onTouched',
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '', message: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await api('/contact', { method: 'POST', body: values })
      setSent(true)
      reset()
    } catch (err) {
      toast({ tone: 'error', title: 'Your message wasn’t sent', description: errorMessage(err) })
    }
  })

  return (
    <>
      <PageHeader title="Contact Us" description="Questions about a class or a booking? We’d love to hear from you." />
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-16 lg:py-20">
        <div>
          {sent ? (
            <div role="status" className="rounded-[1.25rem] bg-lavender-card p-8">
              <CheckCircle2 className="size-8 text-success" aria-hidden />
              <h2 className="mt-4 text-2xl font-bold">Thanks for your message</h2>
              <p className="mt-2 text-base text-ink">We’ve received it and will reply by email.</p>
              <Button variant="secondary" className="mt-6" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
                <Input label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
              </div>
              <Textarea label="Message" rows={6} error={errors.message?.message} {...register('message')} />
              <Button type="submit" size="lg" loading={isSubmitting}>
                {isSubmitting ? 'Sending' : 'Send message'}
              </Button>
            </form>
          )}
        </div>
        <aside className="self-start rounded-[1.25rem] bg-lavender p-6">
          <HelpCircle className="size-6 text-brand" aria-hidden />
          <h2 className="mt-3 text-lg font-bold">Looking for a quick answer?</h2>
          <p className="mt-2 text-base text-ink">
            Most questions about booking, payments and schedules are answered in our{' '}
            <Link to="/faq" className="font-semibold text-brand underline underline-offset-2">
              FAQs
            </Link>
            .
          </p>
        </aside>
      </div>
    </>
  )
}
