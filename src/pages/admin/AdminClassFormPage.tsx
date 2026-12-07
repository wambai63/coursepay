import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, PackageOpen, Plus, X } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Checkbox, Input, Select, Textarea } from '@/components/ui/Field'
import { EmptyState, LoadingState } from '@/components/ui/States'
import { categoryFilters } from '@/data/categories'
import { classImages } from '@/data/images'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, ApiError, errorMessage } from '@/lib/api'
import { MAX_CHILDREN_PER_BOOKING } from '@/lib/booking'
import { isCatalogueLoading, useCatalogue } from '@/store/catalogue'
import { toast } from '@/store/toast'
import type { CourseClass } from '@/types'

const wholeNumber = (msg: string) => z.number({ error: msg }).int('Use a whole number')

const sessionForm = z.object({
  id: z.string(),
  label: z.string().trim().min(1, 'Say when it runs, e.g. Saturdays, 10:00 – 12:00'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick the first lesson date'),
  spotsLeft: wholeNumber('Enter the spots available').min(0, 'Can’t be negative'),
})

const classForm = z
  .object({
    title: z.string().trim().min(3, 'Enter a title').max(80),
    category: z.enum(categoryFilters as [string, ...string[]]),
    deliveryMode: z.enum(['In-person', 'Online']),
    location: z.string().trim(),
    price: wholeNumber('Enter a price in naira').min(0, 'Can’t be negative'),
    minAge: wholeNumber('Enter the youngest age').min(3).max(18),
    maxAge: wholeNumber('Enter the oldest age').min(3).max(18),
    durationWeeks: wholeNumber('Enter the number of weeks').min(1).max(52),
    lecturerName: z.string().trim().min(2, 'Enter the lecturer’s name'),
    lecturerRole: z.string().trim().min(2, 'Describe the lecturer, e.g. Software engineer'),
    description: z.string().trim().min(10, 'Write a short summary (shown on class cards)').max(160, 'Keep it under 160 characters'),
    fullDescription: z.string().trim().min(20, 'Describe the class in a few sentences'),
    image: z.string().trim().min(1, 'Choose an image'),
    imageAlt: z.string().trim().min(5, 'Describe the image for people using screen readers'),
    learningOutcomes: z.string(),
    requirements: z.string(),
    maxSeatsPerBooking: wholeNumber('Enter a number').min(1).max(MAX_CHILDREN_PER_BOOKING),
    featured: z.boolean(),
    sessions: z.array(sessionForm),
  })
  .refine((v) => v.maxAge >= v.minAge, { path: ['maxAge'], message: 'Must be the same as or above the youngest age' })
  .refine((v) => v.deliveryMode === 'Online' || v.location.length > 1, {
    path: ['location'],
    message: 'Enter where in-person lessons happen',
  })

type ClassFormValues = z.infer<typeof classForm>

const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const newSessionId = () => `s-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

const imageOptions = Object.entries(classImages).map(([key, path]) => ({
  value: path,
  label: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
}))

function toFormValues(c?: CourseClass): ClassFormValues {
  return {
    title: c?.title ?? '',
    category: c?.category ?? categoryFilters[0],
    deliveryMode: c?.deliveryMode ?? 'In-person',
    location: c?.location ?? '',
    price: c?.price ?? (undefined as unknown as number),
    minAge: c?.minAge ?? (undefined as unknown as number),
    maxAge: c?.maxAge ?? (undefined as unknown as number),
    durationWeeks: c?.durationWeeks ?? (undefined as unknown as number),
    lecturerName: c?.instructor.name ?? '',
    lecturerRole: c?.instructor.role ?? '',
    description: c?.description ?? '',
    fullDescription: c?.fullDescription ?? '',
    image: c?.image ?? imageOptions[0].value,
    imageAlt: c?.imageAlt ?? '',
    learningOutcomes: c?.learningOutcomes.join('\n') ?? '',
    requirements: c?.requirements.join('\n') ?? '',
    maxSeatsPerBooking: c?.maxSeatsPerBooking ?? MAX_CHILDREN_PER_BOOKING,
    featured: c?.featured ?? false,
    sessions: c?.sessions.map((s) => ({ ...s })) ?? [],
  }
}

export default function AdminClassFormPage() {
  const { id } = useParams()
  const isNew = !id
  const classes = useCatalogue((s) => s.classes)
  const loading = useCatalogue(isCatalogueLoading)
  const existing = useMemo(() => classes.find((c) => c.id === id), [classes, id])
  useDocumentTitle(isNew ? 'Admin · Add class' : `Admin · Edit ${existing?.title ?? 'class'}`)

  if (!isNew && loading) return <LoadingState label="Loading class" />
  if (!isNew && !existing) {
    return (
      <EmptyState
        icon={<PackageOpen aria-hidden />}
        title="Class not found"
        description="It may have been deleted."
        action={<ButtonLink to="/admin/classes">Back to classes</ButtonLink>}
      />
    )
  }
  // key: start a fresh form when switching between classes
  return <ClassForm key={existing?.id ?? 'new'} existing={existing} />
}

function ClassForm({ existing }: { existing?: CourseClass }) {
  const navigate = useNavigate()
  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ClassFormValues>({
    resolver: zodResolver(classForm),
    mode: 'onTouched',
    defaultValues: toFormValues(existing),
  })
  const sessions = useFieldArray({ control, name: 'sessions' })
  const deliveryMode = watch('deliveryMode')
  const image = watch('image')
  const title = watch('title')
  const newId = slugify(title)

  const onSubmit = handleSubmit(async (v) => {
    const weeks = v.durationWeeks
    const id = existing?.id ?? newId
    if (!id) {
      setError('title', { message: 'Use letters or numbers in the title' })
      return
    }
    const payload: Omit<CourseClass, 'enrolledCount'> = {
      id,
      slug: existing?.slug ?? id,
      title: v.title,
      category: v.category as CourseClass['category'],
      description: v.description,
      fullDescription: v.fullDescription,
      image: v.image,
      imageAlt: v.imageAlt,
      price: v.price,
      minAge: v.minAge,
      maxAge: v.maxAge,
      duration: `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`,
      durationWeeks: weeks,
      sessions: v.sessions,
      deliveryMode: v.deliveryMode,
      location: v.deliveryMode === 'In-person' ? v.location : undefined,
      instructor: { name: v.lecturerName, role: v.lecturerRole },
      learningOutcomes: lines(v.learningOutcomes),
      requirements: lines(v.requirements),
      maxSeatsPerBooking: v.maxSeatsPerBooking,
      featured: v.featured,
      listedAt: existing?.listedAt ?? new Date().toISOString().slice(0, 10),
    }
    try {
      await api<CourseClass>(existing ? `/classes/${encodeURIComponent(id)}` : '/classes', {
        method: existing ? 'PUT' : 'POST',
        body: payload,
      })
      await useCatalogue.getState().load()
      toast({ tone: 'success', title: existing ? 'Class saved' : `${v.title} added` })
      navigate('/admin/classes')
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError('title', { message: 'A class with this title already exists. Use a different title.' })
      } else {
        toast({ tone: 'error', title: 'The class wasn’t saved', description: errorMessage(err) })
      }
    }
  })

  return (
    <>
      <div>
        <Link
          to="/admin/classes"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
          All classes
        </Link>
      </div>
      <DashboardHeader
        title={existing ? `Edit ${existing.title}` : 'Add a class'}
        description={existing ? 'Changes appear on the website as soon as you save.' : 'Fill in the details parents will see.'}
      />

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Section title="Basics">
          <Input
            label="Title"
            containerClassName="sm:col-span-2"
            error={errors.title?.message}
            hint={!existing && newId ? `Web address: /classes/${newId}` : undefined}
            {...register('title')}
          />
          <Select
            label="Category"
            options={categoryFilters.map((c) => ({ value: c, label: c }))}
            error={errors.category?.message}
            {...register('category')}
          />
          <Input
            label="Price per seat (₦)"
            type="number"
            inputMode="numeric"
            min={0}
            step={500}
            error={errors.price?.message}
            {...register('price', { valueAsNumber: true })}
          />
          <Input
            label="Youngest age"
            type="number"
            inputMode="numeric"
            min={3}
            max={18}
            error={errors.minAge?.message}
            {...register('minAge', { valueAsNumber: true })}
          />
          <Input
            label="Oldest age"
            type="number"
            inputMode="numeric"
            min={3}
            max={18}
            error={errors.maxAge?.message}
            {...register('maxAge', { valueAsNumber: true })}
          />
          <Input
            label="Length (weeks)"
            type="number"
            inputMode="numeric"
            min={1}
            max={52}
            error={errors.durationWeeks?.message}
            {...register('durationWeeks', { valueAsNumber: true })}
          />
          <Input
            label="Seats per booking"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_CHILDREN_PER_BOOKING}
            hint={`Up to ${MAX_CHILDREN_PER_BOOKING}`}
            error={errors.maxSeatsPerBooking?.message}
            {...register('maxSeatsPerBooking', { valueAsNumber: true })}
          />
          <Select
            label="Delivery"
            options={[
              { value: 'In-person', label: 'In person' },
              { value: 'Online', label: 'Online' },
            ]}
            {...register('deliveryMode')}
          />
          {deliveryMode === 'In-person' && (
            <Input
              label="Location"
              placeholder="e.g. Lekki Phase 1, Lagos"
              error={errors.location?.message}
              {...register('location')}
            />
          )}
          <Checkbox
            className="sm:col-span-2"
            label="Feature this class"
            description="Featured classes are shown first on the home page and the classes page."
            {...register('featured')}
          />
        </Section>

        <Section title="Lecturer">
          <Input label="Lecturer’s name" error={errors.lecturerName?.message} {...register('lecturerName')} />
          <Input
            label="Role or background"
            placeholder="e.g. Software engineer and coding tutor"
            error={errors.lecturerRole?.message}
            {...register('lecturerRole')}
          />
        </Section>

        <Section title="Description">
          <Textarea
            label="Short summary"
            rows={2}
            hint="One sentence, shown on class cards."
            containerClassName="sm:col-span-2"
            error={errors.description?.message}
            {...register('description')}
          />
          <Textarea
            label="Full description"
            rows={5}
            containerClassName="sm:col-span-2"
            error={errors.fullDescription?.message}
            {...register('fullDescription')}
          />
          <Textarea
            label="What they’ll learn"
            rows={4}
            hint="One per line."
            error={errors.learningOutcomes?.message}
            {...register('learningOutcomes')}
          />
          <Textarea
            label="What they’ll need"
            rows={4}
            hint="One per line."
            error={errors.requirements?.message}
            {...register('requirements')}
          />
        </Section>

        <Section title="Image">
          <div className="space-y-5">
            <Select label="Photo" options={imageOptions} error={errors.image?.message} {...register('image')} />
            <Input
              label="Image description"
              hint="What the photo shows, for screen readers."
              error={errors.imageAlt?.message}
              {...register('imageAlt')}
            />
          </div>
          {image && (
            <img src={image} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" width={480} height={360} />
          )}
        </Section>

        <section aria-labelledby="sessions-title" className="rounded-[1.25rem] bg-lavender-card p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="sessions-title" className="text-lg font-bold">
                Sessions
              </h2>
              <p className="mt-1 text-sm text-muted">
                Each session is a time slot parents can book. Spots left go down automatically as parents book.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              iconLeft={<Plus className="size-4" aria-hidden />}
              onClick={() => sessions.append({ id: newSessionId(), label: '', startDate: '', spotsLeft: 10 })}
            >
              Add session
            </Button>
          </div>

          {sessions.fields.length === 0 ? (
            <p className="mt-5 rounded-xl bg-white px-4 py-3 text-sm text-muted">
              No sessions yet. The class will show “Dates to be confirmed” and can still be added to a cart.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              {sessions.fields.map((field, index) => (
                <li key={field.id} className="grid gap-4 rounded-xl bg-white p-4 sm:grid-cols-[1fr_10rem_7rem_auto] sm:items-start">
                  <Input
                    label="When"
                    placeholder="Saturdays, 10:00 – 12:00"
                    error={errors.sessions?.[index]?.label?.message}
                    {...register(`sessions.${index}.label`)}
                  />
                  <Input
                    label="First lesson"
                    type="date"
                    error={errors.sessions?.[index]?.startDate?.message}
                    {...register(`sessions.${index}.startDate`)}
                  />
                  <Input
                    label="Spots left"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    error={errors.sessions?.[index]?.spotsLeft?.message}
                    {...register(`sessions.${index}.spotsLeft`, { valueAsNumber: true })}
                  />
                  <button
                    type="button"
                    onClick={() => sessions.remove(index)}
                    className="pressable inline-flex h-12 items-center justify-center gap-1 rounded-full px-3 text-sm font-semibold text-muted hover:bg-danger/10 hover:text-danger sm:mt-7"
                    aria-label={`Remove session ${index + 1}`}
                  >
                    <X className="size-4" aria-hidden />
                    <span className="sm:sr-only">Remove</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <ButtonLink to="/admin/classes" variant="secondary">
            Cancel
          </ButtonLink>
          <Button type="submit" loading={isSubmitting} disabled={Boolean(existing) && !isDirty}>
            {existing ? 'Save changes' : 'Add class'}
          </Button>
        </div>
      </form>
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.25rem] bg-lavender-card p-5 sm:p-6">
      <h2 className="mb-5 text-lg font-bold">{title}</h2>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}
