import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { DemoNotice } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ApiError, errorMessage } from '@/lib/api'
import { profileSchema, type ProfileValues } from '@/lib/validation'
import { useAuth } from '@/store/auth'
import { toast } from '@/store/toast'

export default function ProfilePage() {
  useDocumentTitle('Profile')
  const user = useAuth((s) => s.user)
  const updateProfile = useAuth((s) => s.updateProfile)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      accountType: user?.accountType ?? 'parent',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updated = await updateProfile({ ...values, phone: values.phone || undefined })
      reset({ name: updated.name, email: updated.email, phone: updated.phone ?? '', accountType: updated.accountType })
      toast({ tone: 'success', title: 'Profile saved', description: 'Your account details are up to date.' })
    } catch (err) {
      const field = err instanceof ApiError ? err.field : undefined
      if (field === 'name' || field === 'email' || field === 'phone') setError(field, { message: (err as ApiError).message })
      else toast({ tone: 'error', title: 'We couldn’t save your changes', description: errorMessage(err) })
    }
  })

  return (
    <>
      <DashboardHeader title="Profile" description="Your contact details for bookings." />

      <form onSubmit={onSubmit} noValidate className="max-w-2xl rounded-[1.25rem] bg-lavender-card p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Full name" autoComplete="name" error={errors.name?.message} containerClassName="sm:col-span-2" {...register('name')} />
          <Input label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            optional
            placeholder="0803 123 4567"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Select
            label="Account type"
            containerClassName="sm:col-span-2"
            options={[
              { value: 'parent', label: 'Parent or guardian' },
              { value: 'student', label: 'Student' },
            ]}
            {...register('accountType')}
          />
        </div>

        <DemoNotice className="mt-6">Profile changes are saved to this browser only.</DemoNotice>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" disabled={!isDirty || isSubmitting} onClick={() => reset()}>
            Discard changes
          </Button>
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            {isSubmitting ? 'Saving' : 'Save changes'}
          </Button>
        </div>
      </form>
    </>
  )
}
