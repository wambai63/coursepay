import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Checkbox, Input, PasswordInput } from '@/components/ui/Field'
import { DemoNotice } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { errorMessage } from '@/lib/api'
import { DEMO_CREDENTIALS } from '@/lib/demo'
import { signInSchema, type SignInValues } from '@/lib/validation'
import { useAuth } from '@/store/auth'
import { safeRedirect } from '@/lib/navigation'
import { toast } from '@/store/toast'

export default function LoginPage() {
  useDocumentTitle('Sign In')
  const signIn = useAuth((s) => s.signIn)
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [formError, setFormError] = useState<string | null>(null)
  const redirect = safeRedirect(params.get('redirect'))
  const fromGuard = Boolean((location.state as { fromGuard?: boolean } | null)?.fromGuard)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', remember: true },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const user = await signIn(values.email, values.password, values.remember)
      toast({ tone: 'success', title: `Welcome back, ${user.name.split(' ')[0]}` })
      navigate(redirect, { replace: true })
    } catch (err) {
      setFormError(errorMessage(err, 'We couldn’t sign you in. Please try again.'))
    }
  })

  const useDemo = () => {
    setValue('email', DEMO_CREDENTIALS.email, { shouldValidate: true })
    setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true })
  }

  return (
    <>
      <h1 className="text-display font-bold">Welcome back</h1>
      <p className="mt-3 text-lg text-ink">
        {fromGuard ? 'Sign in to see your dashboard.' : 'Sign in to manage your bookings.'}
      </p>

      <DemoNotice className="mt-6">
        Try the sample account:{' '}
        <button type="button" onClick={useDemo} className="font-semibold text-brand underline underline-offset-2">
          fill in demo details
        </button>{' '}
        ({DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}).
      </DemoNotice>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        {formError && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger/8 px-4 py-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            {formError}
          </p>
        )}
        <Input label="Email address" type="email" autoComplete="email" inputMode="email" error={errors.email?.message} {...register('email')} />
        <PasswordInput label="Password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <div className="flex items-center justify-between gap-4">
          <Checkbox label="Remember me" {...register('remember')} />
          <Link to="/forgot-password" className="text-sm font-semibold text-brand underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? 'Signing in' : 'Sign In'}
        </Button>
      </form>

      <p className="mt-8 text-center text-base text-muted">
        New to Course Pay?{' '}
        <Link
          to={`/register${params.get('redirect') ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
          className="font-semibold text-brand underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </>
  )
}
