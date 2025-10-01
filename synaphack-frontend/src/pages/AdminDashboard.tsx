import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { z } from 'zod';

type Event = { id: string; title: string; description: string; startDate: string; endDate: string; location?: string };

type CreateEventBody = { title: string; description: string; startDate: string; endDate: string; location?: string };

type Registration = { id: string; user: { name: string; email: string }; team?: { name: string } | null };

export function AdminDashboard() {
  const { token } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [regs, setRegs] = useState<Registration[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<Event | null>(null);
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [updateErrors, setUpdateErrors] = useState<Record<string, string>>({});

  async function loadEvents() {
    const list = await api<Event[]>('/events');
    setEvents(list);
    if (!selectedEvent && list[0]) setSelectedEvent(list[0].id);
  }

  useEffect(() => { loadEvents().catch((e)=>setError(e.message)); }, []);

  const createSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().min(10, 'Description must be at least 10 characters'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    location: z.string().optional(),
  });

  function clearCreateError(name: string) {
    setCreateErrors((prev) => ({ ...prev, [name]: '' }));
  }

  // Update validation schema (optional fields)
  const updateSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').optional(),
    description: z.string().min(10, 'Description must be at least 10 characters').optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    location: z.string().optional(),
  });

  function clearUpdateError(name: string) {
    setUpdateErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget; // capture before awaits
    const data = new FormData(formEl);
    const start = String(data.get('startDate')||'');
    const end = String(data.get('endDate')||'');
    const raw = {
      title: String(data.get('title')||''),
      description: String(data.get('description')||''),
      startDate: start,
      endDate: end,
      location: String(data.get('location')||'') || undefined,
    };
    const parsed = createSchema.safeParse(raw);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      const flat = parsed.error.flatten();
      Object.entries(flat.fieldErrors).forEach(([k, v]) => { if (v && v[0]) fe[k] = v[0]; });
      setCreateErrors(fe);
      return;
    }
    const body: CreateEventBody = {
      ...parsed.data,
      startDate: new Date(parsed.data.startDate).toISOString(),
      endDate: new Date(parsed.data.endDate).toISOString(),
    };
    try {
      await api('/events', { method: 'POST', body: JSON.stringify(body) }, token);
      formEl.reset();
      await loadEvents();
      setError(null);
      setCreateErrors({});
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function loadRegs(eventId: string) {
    try {
      const r = await api<Registration[]>(`/registrations/event/${eventId}`, {}, token);
      setRegs(r);
    } catch (err: any) {
      setError(err.message);
    }
  }

  useEffect(() => { if (selectedEvent) loadRegs(selectedEvent); }, [selectedEvent]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      {error && <p className="text-red-700">{error}</p>}

      <section className="rounded border bg-white p-4">
        <h2 className="font-medium mb-2">Create Event</h2>
        <form className="grid gap-3 max-w-xl" onSubmit={onCreate}>
          <div>
            <input name="title" placeholder="Title" className="border rounded px-3 py-2 w-full" required onInput={() => clearCreateError('title')} />
            {createErrors.title && <p className="text-xs text-red-600 mt-1">{createErrors.title}</p>}
          </div>
          <div>
            <textarea name="description" placeholder="Description" className="border rounded px-3 py-2 w-full" required onInput={() => clearCreateError('description')} />
            {createErrors.description && <p className="text-xs text-red-600 mt-1">{createErrors.description}</p>}
          </div>
          <div>
            <input name="startDate" type="datetime-local" className="border rounded px-3 py-2 w-full" required onInput={() => clearCreateError('startDate')} />
            {createErrors.startDate && <p className="text-xs text-red-600 mt-1">{createErrors.startDate}</p>}
          </div>
          <div>
            <input name="endDate" type="datetime-local" className="border rounded px-3 py-2 w-full" required onInput={() => clearCreateError('endDate')} />
            {createErrors.endDate && <p className="text-xs text-red-600 mt-1">{createErrors.endDate}</p>}
          </div>
          <div>
            <input name="location" placeholder="Location (optional)" className="border rounded px-3 py-2 w-full" onInput={() => clearCreateError('location')} />
            {createErrors.location && <p className="text-xs text-red-600 mt-1">{createErrors.location}</p>}
          </div>
          <button className="rounded bg-green-700 px-4 py-2 text-white">Create</button>
        </form>
      </section>

      <section className="rounded border bg-white p-4 space-y-3">
        <h2 className="font-medium">Manage Events</h2>
        <div className="space-y-2">
          {events.map(ev => (
            <div key={ev.id} className="flex items-center justify-between border rounded px-3 py-2">
              <div>
                <div className="font-medium">{ev.title}</div>
                <div className="text-xs text-gray-600">{new Date(ev.startDate).toLocaleString()} → {new Date(ev.endDate).toLocaleString()}</div>
              </div>
              <div className="flex gap-2">
                <button className="px-2 py-1 text-sm rounded bg-blue-600 text-white" onClick={() => setUpdating(ev)}>Edit</button>
                <button className="px-2 py-1 text-sm rounded bg-red-600 text-white" onClick={async () => {
                  try {
                    await api(`/events/${ev.id}`, { method: 'DELETE' }, token);
                    await loadEvents();
                  } catch (err: any) { setError(err.message); }
                }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
        {updating && (
          <div className="mt-4 border-t pt-3">
            <h3 className="font-medium mb-2">Update: {updating.title}</h3>
            <form className="grid gap-3 max-w-xl" onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const start = String(data.get('startDate')||'');
              const end = String(data.get('endDate')||'');
              const raw: Partial<CreateEventBody> = {
                title: String(data.get('title')||'') || undefined,
                description: String(data.get('description')||'') || undefined,
                startDate: start || undefined,
                endDate: end || undefined,
                location: String(data.get('location')||'') || undefined,
              };
              const parsed = updateSchema.safeParse(raw);
              if (!parsed.success) {
                const fe: Record<string, string> = {};
                const flat = parsed.error.flatten();
                Object.entries(flat.fieldErrors).forEach(([k, v]) => { if (v && v[0]) fe[k] = v[0]; });
                setUpdateErrors(fe);
                return;
              }
              const body: Partial<CreateEventBody> = {
                ...parsed.data,
                startDate: parsed.data.startDate ? new Date(parsed.data.startDate).toISOString() : undefined,
                endDate: parsed.data.endDate ? new Date(parsed.data.endDate).toISOString() : undefined,
              };
              try {
                await api(`/events/${updating.id}`, { method: 'PUT', body: JSON.stringify(body) }, token);
                setUpdating(null);
                await loadEvents();
                setUpdateErrors({});
              } catch (err: any) { setError(err.message); }
            }}>
              <div>
                <input name="title" placeholder="Title (leave blank to keep)" className="border rounded px-3 py-2 w-full" onInput={() => clearUpdateError('title')} />
                {updateErrors.title && <p className="text-xs text-red-600 mt-1">{updateErrors.title}</p>}
              </div>
              <div>
                <textarea name="description" placeholder="Description (optional)" className="border rounded px-3 py-2 w-full" onInput={() => clearUpdateError('description')} />
                {updateErrors.description && <p className="text-xs text-red-600 mt-1">{updateErrors.description}</p>}
              </div>
              <div>
                <input name="startDate" type="datetime-local" className="border rounded px-3 py-2 w-full" onInput={() => clearUpdateError('startDate')} />
                {updateErrors.startDate && <p className="text-xs text-red-600 mt-1">{updateErrors.startDate}</p>}
              </div>
              <div>
                <input name="endDate" type="datetime-local" className="border rounded px-3 py-2 w-full" onInput={() => clearUpdateError('endDate')} />
                {updateErrors.endDate && <p className="text-xs text-red-600 mt-1">{updateErrors.endDate}</p>}
              </div>
              <div>
                <input name="location" placeholder="Location (optional)" className="border rounded px-3 py-2 w-full" onInput={() => clearUpdateError('location')} />
                {updateErrors.location && <p className="text-xs text-red-600 mt-1">{updateErrors.location}</p>}
              </div>
              <div className="flex gap-2">
                <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">Save</button>
                <button className="rounded px-4 py-2 border" type="button" onClick={() => setUpdating(null)}>Cancel</button>
              </div>
            </form>
          </div>
        )}
      </section>

      <section className="rounded border bg-white p-4 space-y-3">
        <h2 className="font-medium">Registrations</h2>
        <select className="border rounded px-3 py-2" value={selectedEvent} onChange={(e)=>setSelectedEvent(e.target.value)}>
          {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Team</th>
              </tr>
            </thead>
            <tbody>
              {regs.map(r => (
                <tr key={r.id} className="border-b">
                  <td className="py-2 pr-4">{r.user.name}</td>
                  <td className="py-2 pr-4">{r.user.email}</td>
                  <td className="py-2 pr-4">{r.team?.name || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
