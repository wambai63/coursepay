import { useState } from 'react'
import { Link } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { DemoNotice } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { forgotSchema, type ForgotValues } from '@/lib/validation'

/** Honest demonstration of a reset flow: nothing is emailed. */
export default function ForgotPasswordPage() {
  useDocumentTitle('Reset Password')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), mode: 'onTouched', defaultValues: { email: '' } })

  const onSubmit = handleSubmit(async ({ email }) => {
    // Password reset emails need a mail service, which the server doesn't have yet
    await new Promise((r) => setTimeout(r, 500))
    setSentTo(email)
  })

  if (sentTo) {
    return (
      <div>
        <span className="flex size-14 items-center justify-center rounded-full bg-lavender text-brand">
          <MailCheck className="size-6" aria-hidden />
        </span>
        <h1 className="mt-6 text-display font-bold">Check your email</h1>
        <p className="mt-3 text-lg text-ink">
          In the live product, a reset link would be sent to <strong className="font-semibold">{sentTo}</strong>.
        </p>
        <DemoNotice className="mt-6">
          No email was sent: password reset isn’t available yet because Course Pay has no mail service
          connected. To try the dashboard, use the sample account on the sign-in page.
        </DemoNotice>
        <Link
          to="/login"
          className="group mt-8 inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
          Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="text-display font-bold">Reset your password</h1>
      <p className="mt-3 text-lg text-ink">Enter the email you signed up with.</p>
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <Input label="Email address" type="email" autoComplete="email" inputMode="email" error={errors.email?.message} {...register('email')} />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Send reset link
        </Button>
      </form>
      <p className="mt-8 text-center text-base text-muted">
        Remembered it?{' '}
        <Link to="/login" className="font-semibold text-brand underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  )
}
