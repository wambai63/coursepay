import { useState } from 'react'
import { CheckCircle2, Inbox, Mail, RotateCcw } from 'lucide-react'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States'
import { useApiData } from '@/hooks/useApiData'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { api, errorMessage } from '@/lib/api'
import { cn } from '@/lib/cn'
import { formatShortDate } from '@/lib/currency'
import { toast } from '@/store/toast'
import type { ContactMessage } from '@/types'

const tabs = [
  { id: 'new', label: 'New' },
  { id: 'all', label: 'All' },
] as const

export default function AdminMessagesPage() {
  useDocumentTitle('Admin · Messages')
  const { data, error, loading, reload, setData } = useApiData<ContactMessage[]>('/contact')
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('new')
  const [busyId, setBusyId] = useState<string | null>(null)

  const setHandled = async (msg: ContactMessage, handled: boolean) => {
    setBusyId(msg.id)
    try {
      const updated = await api<ContactMessage>(`/contact/${msg.id}`, { method: 'PATCH', body: { handled } })
      setData((list) => list && list.map((m) => (m.id === updated.id ? updated : m)))
    } catch (err) {
      toast({ tone: 'error', title: 'The message wasn’t updated', description: errorMessage(err) })
    } finally {
      setBusyId(null)
    }
  }

  const messages = data ?? []
  const newCount = messages.filter((m) => !m.handled).length
  const shown = tab === 'new' ? messages.filter((m) => !m.handled) : messages

  return (
    <>
      <DashboardHeader title="Messages" description="Questions sent through the contact form." />

      <div role="tablist" aria-label="Show messages" className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'pressable inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold',
              tab === t.id ? 'bg-brand text-white' : 'bg-white text-ink-heading ring-1 ring-inset ring-line',
            )}
          >
            {t.label}
            {t.id === 'new' && data && (
              <span
                className={cn(
                  'tabular rounded-full px-1.5 text-[0.75rem]',
                  tab === t.id ? 'bg-white/20' : 'bg-lavender text-brand',
                )}
              >
                {newCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <LoadingState label="Loading messages" />
      ) : error && !data ? (
        <ErrorState title="Messages couldn’t load" description={error} action={<Button onClick={reload}>Try again</Button>} />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={<Inbox aria-hidden />}
          title={tab === 'new' ? 'All caught up' : 'No messages yet'}
          description={tab === 'new' ? 'There are no new messages to deal with.' : 'Messages from the contact form will appear here.'}
        />
      ) : (
        <ul className="space-y-3">
          {shown.map((m) => (
            <li key={m.id} className={cn('rounded-[1.25rem] p-5', m.handled ? 'bg-white ring-1 ring-line' : 'bg-lavender-card')}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink-heading">{m.name}</p>
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to Course Pay')}`}
                    className="inline-flex items-center gap-1.5 text-sm text-brand underline-offset-4 hover:underline"
                  >
                    <Mail className="size-3.5" aria-hidden />
                    {m.email}
                  </a>
                </div>
                <p className="tabular text-sm text-muted">{formatShortDate(m.createdAt.slice(0, 10))}</p>
              </div>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-ink">{m.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {m.handled ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
                      <CheckCircle2 className="size-4" aria-hidden />
                      Handled
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      loading={busyId === m.id}
                      onClick={() => setHandled(m, false)}
                      iconLeft={<RotateCcw className="size-3.5" aria-hidden />}
                    >
                      Mark as new
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="secondary" loading={busyId === m.id} onClick={() => setHandled(m, true)}>
                    Mark as handled
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
