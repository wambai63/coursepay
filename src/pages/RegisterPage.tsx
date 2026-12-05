import { Link, useNavigate, useSearchParams } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { GraduationCap, Users } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, PasswordInput } from '@/components/ui/Field'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ApiError, errorMessage } from '@/lib/api'
import { registerSchema, type RegisterValues } from '@/lib/validation'
import { cn } from '@/lib/cn'
import { useAuth } from '@/store/auth'
import { safeRedirect } from '@/lib/navigation'
import { toast } from '@/store/toast'

const accountTypes = [
  { value: 'parent', label: 'Parent or guardian', description: 'Book for my children', icon: Users },
  { value: 'student', label: 'Student', description: 'Book for myself', icon: GraduationCap },
] as const

export default function RegisterPage() {
  useDocumentTitle('Create Account')
  const registerUser = useAuth((s) => s.register)
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', accountType: 'parent' },
  })
  const accountType = watch('accountType')

  const onSubmit = handleSubmit(async ({ confirmPassword: _c, ...values }) => {
    try {
      const user = await registerUser(values)
      toast({ tone: 'success', title: `Welcome to Course Pay, ${user.name.split(' ')[0]}` })
      navigate(safeRedirect(params.get('redirect')), { replace: true })
    } catch (err) {
      const field = err instanceof ApiError ? err.field : undefined
      if (field === 'name' || field === 'email' || field === 'password' || field === 'accountType') {
        setError(field, { message: (err as ApiError).message })
      } else {
        toast({ tone: 'error', title: 'We couldn’t create your account', description: errorMessage(err) })
      }
    }
  })

  return (
    <>
      <h1 className="text-display font-bold">Create your account</h1>
      <p className="mt-3 text-lg text-ink">Keep every class and booking in one place.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
        <fieldset className="border-0 p-0">
          <legend className="mb-2 text-sm font-semibold text-ink-heading">I am a</legend>
          <div role="radiogroup" className="grid grid-cols-2 gap-3">
            {accountTypes.map(({ value, label, description, icon: Icon }) => {
              const selected = accountType === value
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setValue('accountType', value)}
                  className={cn(
                    'pressable flex flex-col items-start gap-2 rounded-xl p-4 text-left ring-1 ring-inset',
                    selected ? 'bg-lavender ring-2 ring-brand' : 'bg-white ring-line hover:ring-brand/40',
                  )}
                >
                  <Icon className={cn('size-5', selected ? 'text-brand' : 'text-muted')} aria-hidden />
                  <span>
                    <span className="block text-sm font-semibold text-ink-heading">{label}</span>
                    <span className="block text-[0.8125rem] text-muted">{description}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <Input label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <Input label="Email address" type="email" autoComplete="email" inputMode="email" error={errors.email?.message} {...register('email')} />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {isSubmitting ? 'Creating account' : 'Create Account'}
        </Button>
      </form>

      <p className="mt-8 text-center text-base text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  )
}
