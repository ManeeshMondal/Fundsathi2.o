import { useMemo, useState } from 'react'
import { CalendarDays, Check, Circle, Clock3, Plus, Search, Sparkles } from 'lucide-react'
import { Avatar, Badge, Button, FormField, Modal, SelectField } from '../components/ui'
import { PageHeader, InvestorLink } from '../components/AppShell'
import { useToast } from '../components/Toast'
import { useAppStore } from '../store/useAppStore'
import type { Task, TaskStatus } from '../types'
import { relativeDays, shortDate } from '../utils/format'

const columns: TaskStatus[] = ['To do', 'In progress', 'Done']

function TaskForm({ onSave, onCancel, investors }: { onSave: (task: Task) => void; onCancel: () => void; investors: ReturnType<typeof useAppStore.getState>['investors'] }) {
  const [title, setTitle] = useState('')
  const [investorId, setInvestorId] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10))
  const [assignee, setAssignee] = useState('You')
  const [error, setError] = useState('')
  return <form className="form-stack" onSubmit={(event) => { event.preventDefault(); if (!title.trim()) { setError('Task title is required.'); return } onSave({ id: `TASK-${Date.now()}`, title: title.trim(), investorId: investorId || undefined, priority: priority as Task['priority'], dueDate, status: 'To do', assignee, category: 'Follow-up' }) }}>
    <FormField label="Task title"><input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Schedule portfolio review" /></FormField>
    <FormField label="Linked investor"><select value={investorId} onChange={(event) => setInvestorId(event.target.value)}><option value="">No investor linked</option>{investors.slice(0, 500).map((investor) => <option key={investor.id} value={investor.id}>{investor.name} · {investor.id}</option>)}</select></FormField>
    <div className="form-grid"><SelectField label="Priority" value={priority} onChange={setPriority} options={['High', 'Medium', 'Low']} /><FormField label="Due date"><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></FormField></div>
    <SelectField label="Assignee" value={assignee} onChange={setAssignee} options={['You', 'Priya S.', 'Rahul K.']} />
    {error && <div className="form-error">{error}</div>}<div className="modal-actions"><Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button><Button type="submit"><Plus size={15} /> Create task</Button></div>
  </form>
}

export default function Tasks() {
  const { tasks, updateTask, addTask, investors } = useAppStore()
  const { notify } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [dragging, setDragging] = useState<string | null>(null)
  const [filter, setFilter] = useState('All tasks')
  const investorById = useMemo(() => new Map(investors.map((investor) => [investor.id, investor])), [investors])
  const filtered = tasks.filter((task) => {
    const investorName = task.investorId ? investorById.get(task.investorId)?.name ?? '' : ''
    return `${task.title} ${task.assignee} ${investorName}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'All tasks' || task.priority === filter)
  })
  const moveTask = (id: string, status: TaskStatus) => { updateTask(id, { status }); setDragging(null); notify(`Task moved to ${status.toLowerCase()}.`) }
  const overdue = (date: string, status: TaskStatus) => status !== 'Done' && relativeDays(date) < 0
  const generateSuggested = () => {
    const candidates = investors.filter((investor) => investor.riskScore >= 72 && !tasks.some((task) => task.investorId === investor.id && task.status !== 'Done' && task.category === 'Retention')).slice(0, 8)
    candidates.forEach((investor) => addTask({ id: `TASK-${Date.now()}-${investor.id}`, title: investor.signals.some((signal) => /payment|missed/i.test(signal)) ? 'Call about SIP payment signal' : 'Schedule investor check-in', investorId: investor.id, priority: 'High', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10), status: 'To do', assignee: 'You', category: 'Retention' }))
    notify(candidates.length ? `${candidates.length} suggested retention tasks added.` : 'No new retention tasks to suggest.', candidates.length ? 'success' : 'info')
  }
  return <div className="page-stack">
    <PageHeader eyebrow="FOLLOW-UPS & AUTOMATION" title="Tasks & workflows" subtitle="Keep investor actions moving with an easy-to-manage priority board." actions={<><Button variant="secondary" onClick={generateSuggested}><Sparkles size={15} /> Suggest tasks</Button><Button onClick={() => setFormOpen(true)}><Plus size={16} /> New task</Button></>} />
    <div className="task-toolbar"><div className="table-search"><Search size={16} /><input placeholder="Search tasks or investors..." value={search} onChange={(event) => setSearch(event.target.value)} /></div><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All tasks</option><option>High</option><option>Medium</option><option>Low</option></select><div className="task-summary"><span><Circle size={12} /> {tasks.filter((task) => task.status !== 'Done').length} open</span><span className="overdue-label"><Clock3 size={13} /> {tasks.filter((task) => overdue(task.dueDate, task.status)).length} overdue</span></div></div>
    <div className="kanban-board">{columns.map((column) => {
      const items = filtered.filter((task) => task.status === column)
      return <section className={`kanban-column ${dragging ? 'kanban-drop-ready' : ''}`} key={column} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (dragging) moveTask(dragging, column) }}>
        <div className="kanban-column-heading"><span className={`kanban-status-dot status-${column.toLowerCase().replace(' ', '-')}`} /><strong>{column}</strong><Badge>{items.length}</Badge>{column === 'To do' && <button onClick={() => setFormOpen(true)} aria-label="Add task"><Plus size={15} /></button>}</div>
        <div className="kanban-cards">{items.map((task) => {
          const investor = task.investorId ? investorById.get(task.investorId) : undefined
          const isOverdue = overdue(task.dueDate, task.status)
          return <article className={`task-card ${dragging === task.id ? 'task-dragging' : ''}`} key={task.id} draggable onDragStart={() => setDragging(task.id)} onDragEnd={() => setDragging(null)}>
            <div className="task-card-top"><Badge tone={task.priority === 'High' ? 'red' : task.priority === 'Medium' ? 'amber' : 'green'}>{task.priority} priority</Badge><button className="task-check" title={task.status === 'Done' ? 'Reopen task' : 'Mark complete'} onClick={() => moveTask(task.id, task.status === 'Done' ? 'To do' : 'Done')}>{task.status === 'Done' ? <Check size={14} /> : <Circle size={15} />}</button></div>
            <h3>{task.title}</h3>
            {investor ? <InvestorLink investor={investor} /> : <span className="no-linked-investor">No linked investor</span>}
            <div className="task-card-footer"><span className={isOverdue ? 'text-red' : ''}><CalendarDays size={13} />{isOverdue ? 'Overdue · ' : 'Due '}{shortDate(task.dueDate)}</span><span><Avatar name={task.assignee} size="sm" />{task.assignee}</span></div>
          </article>
        })}{!items.length && <div className="kanban-empty">{column === 'To do' ? 'Nothing queued yet.' : 'Drop a task here.'}</div>}</div>
      </section>
    })}</div>
    <div className="workflow-note"><Sparkles size={15} /><span><b>Smart workflow suggestion</b> — High-risk payment signals can create a human-reviewed follow-up. Suggested tasks never contact investors automatically.</span><Button variant="ghost" size="sm" onClick={generateSuggested}>Generate <ArrowRightIcon /></Button></div>
    <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Create a task"><TaskForm investors={investors} onCancel={() => setFormOpen(false)} onSave={(task) => { addTask(task); setFormOpen(false); notify('Task added to your board.') }} /></Modal>
  </div>
}

function ArrowRightIcon() { return <span aria-hidden="true">→</span> }
