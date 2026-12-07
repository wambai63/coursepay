import { useState } from 'react'
import { Link } from 'react-router'
import { GraduationCap, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, errorMessage } from '@/lib/api'
import { formatNaira } from '@/lib/currency'
import { isCatalogueLoading, useCatalogue } from '@/store/catalogue'
import { toast } from '@/store/toast'
import type { CourseClass } from '@/types'

const spotsLeft = (c: CourseClass) => c.sessions.reduce((n, s) => n + s.spotsLeft, 0)

export default function AdminClassesPage() {
  useDocumentTitle('Admin · Classes')
  const classes = useCatalogue((s) => s.classes)
  const loading = useCatalogue(isCatalogueLoading)
  const failed = useCatalogue((s) => s.status === 'error')
  const [toDelete, setToDelete] = useState<CourseClass | null>(null)
  const [deleting, setDeleting] = useState(false)

  const sorted = [...classes].sort((a, b) => a.title.localeCompare(b.title))

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await api(`/classes/${encodeURIComponent(toDelete.id)}`, { method: 'DELETE' })
      toast({ tone: 'success', title: `${toDelete.title} deleted` })
      setToDelete(null)
      await useCatalogue.getState().load()
    } catch (err) {
      toast({ tone: 'error', title: 'The class wasn’t deleted', description: errorMessage(err) })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <DashboardHeader
        title="Classes"
        description="Add, edit and remove the classes parents can book."
        action={
          <ButtonLink to="/admin/classes/new" iconLeft={<Plus className="size-4" aria-hidden />}>
            Add class
          </ButtonLink>
        }
      />

      {loading ? (
        <LoadingState label="Loading classes" />
      ) : failed ? (
        <ErrorState
          title="Classes couldn’t load"
          description="We couldn’t reach the Course Pay server."
          action={<Button onClick={() => void useCatalogue.getState().load()}>Try again</Button>}
        />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={<GraduationCap aria-hidden />}
          title="No classes yet"
          description="Add the first class parents can book."
          action={<ButtonLink to="/admin/classes/new">Add class</ButtonLink>}
        />
      ) : (
        <ul className="space-y-3">
          {sorted.map((c) => (
            <li key={c.id} className="flex flex-col gap-4 rounded-[1.25rem] bg-lavender-card p-4 sm:flex-row sm:items-center">
              <img
                src={c.image}
                alt=""
                width={120}
                height={90}
                loading="lazy"
                className="aspect-[4/3] w-full shrink-0 rounded-xl object-cover sm:w-28"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/classes/${c.id}`} className="font-semibold text-ink-heading underline-offset-4 hover:text-brand hover:underline">
                    {c.title}
                  </Link>
                  {c.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[0.75rem] font-bold text-[#8a4b00]">
                      <Star className="size-3" aria-hidden />
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-muted">
                  {c.category} · {c.instructor.name} · {c.deliveryMode}
                </p>
                <dl className="tabular mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink">
                  <div className="flex gap-1">
                    <dt className="text-muted">Price</dt>
                    <dd className="font-semibold">{formatNaira(c.price)}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt className="text-muted">Sessions</dt>
                    <dd className="font-semibold">{c.sessions.length}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt className="text-muted">Spots left</dt>
                    <dd className="font-semibold">{c.sessions.length ? spotsLeft(c) : '–'}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt className="text-muted">Enrolled</dt>
                    <dd className="font-semibold">{c.enrolledCount ?? 0}</dd>
                  </div>
                </dl>
              </div>
              <div className="flex shrink-0 gap-2">
                <ButtonLink
                  to={`/admin/classes/${c.id}`}
                  variant="secondary"
                  size="sm"
                  iconLeft={<Pencil className="size-3.5" aria-hidden />}
                  aria-label={`Edit ${c.title}`}
                >
                  Edit
                </ButtonLink>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger/10"
                  onClick={() => setToDelete(c)}
                  iconLeft={<Trash2 className="size-3.5" aria-hidden />}
                  aria-label={`Delete ${c.title}`}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={toDelete !== null}
        onClose={() => !deleting && setToDelete(null)}
        title={`Delete ${toDelete?.title ?? 'class'}?`}
        description="It will disappear from the website straight away. Classes that already have bookings can’t be deleted."
        footer={
          <>
            <Button variant="secondary" className="flex-1" onClick={() => setToDelete(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button className="flex-1 bg-danger hover:bg-danger/90" onClick={confirmDelete} loading={deleting}>
              Delete class
            </Button>
          </>
        }
      />
    </>
  )
}
