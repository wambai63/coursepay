import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Field'
import { checkoutDetailsSchema, type CheckoutDetailsValues } from '@/lib/validation'
import { useAuth } from '@/store/auth'
import { useCheckout } from '@/store/checkout'

export function DetailsStep({ maxStudents, onBack, onNext }: { maxStudents: number; onBack: () => void; onNext: () => void }) {
  const saved = useCheckout((s) => s.details)
  const saveDetails = useCheckout((s) => s.saveDetails)
  const user = useAuth((s) => s.user)

  const {
    register,
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutDetailsValues>({
    resolver: zodResolver(checkoutDetailsSchema),
    mode: 'onTouched',
    defaultValues: saved ?? {
      parentName: user?.accountType === 'parent' ? user.name : '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      students: [{ name: user?.accountType === 'student' ? user.name : '', age: undefined as unknown as number }],
      notes: '',
    },
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'students' })

  const submit = handleSubmit((values) => {
    saveDetails(values)
    onNext()
  })

  // Keep what was typed when going back, even if the form isn't complete yet
  const back = () => {
    saveDetails(getValues())
    onBack()
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-10">
      <section aria-labelledby="parent-heading">
        <h2 id="parent-heading" className="text-xl font-bold">
          Parent or guardian
        </h2>
        <p className="mt-1 text-base text-muted">We’ll use these details for booking updates.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Input
            label="Full name"
            autoComplete="name"
            error={errors.parentName?.message}
            containerClassName="sm:col-span-2"
            {...register('parentName')}
          />
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            inputMode="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="0803 123 4567"
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>
      </section>

      <section aria-labelledby="students-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="students-heading" className="text-xl font-bold">
              {fields.length > 1 ? 'Students' : 'Student'}
            </h2>
            <p className="mt-1 text-base text-muted">
              {maxStudents > 1
                ? `Add up to ${maxStudents} children, one for each seat in your cart (maximum 5 per booking).`
                : 'Who will be attending?'}
            </p>
          </div>
        </div>

        <ul className="mt-6 space-y-4">
          {fields.map((field, index) => (
            <li key={field.id} className="rounded-[1.25rem] bg-lavender-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-semibold">Child {index + 1}</h3>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="pressable inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-sm font-semibold text-muted hover:bg-danger/10 hover:text-danger"
                    aria-label={`Remove child ${index + 1}`}
                  >
                    <X className="size-4" aria-hidden />
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
                <Input
                  label="Student name"
                  autoComplete="off"
                  error={errors.students?.[index]?.name?.message}
                  {...register(`students.${index}.name`)}
                />
                <Input
                  label="Age"
                  type="number"
                  inputMode="numeric"
                  min={3}
                  max={18}
                  error={errors.students?.[index]?.age?.message}
                  {...register(`students.${index}.age`, { valueAsNumber: true })}
                />
              </div>
            </li>
          ))}
        </ul>

        {fields.length < maxStudents && (
          <Button
            type="button"
            variant="ghost"
            className="mt-4"
            iconLeft={<Plus className="size-4" aria-hidden />}
            onClick={() => append({ name: '', age: undefined as unknown as number })}
          >
            Add another child
          </Button>
        )}
      </section>

      <Textarea
        label="Notes for the class team"
        optional
        rows={3}
        placeholder="Allergies, accessibility needs or anything else we should know"
        error={errors.notes?.message}
        {...register('notes')}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button type="button" variant="secondary" size="lg" onClick={back} iconLeft={<ArrowLeft className="size-4" aria-hidden />}>
          Back
        </Button>
        <Button type="submit" size="lg" loading={isSubmitting} iconRight={<ArrowRight className="size-5" aria-hidden />}>
          Continue to payment
        </Button>
      </div>
    </form>
  )
}
