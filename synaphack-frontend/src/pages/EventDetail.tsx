import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type Event = { id: string; title: string; description: string; startDate: string; endDate: string; location?: string };

type RegistrationBody = { eventId: string; phone: string; college: string; teamName?: string };

export function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!id) return;
    api<Event>(`/events/${id}`)
      .then(setEvent)
      .catch((e) => setError(e.message));
  }, [id]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) return;
    const data = new FormData(e.currentTarget);
    const body: RegistrationBody = {
      eventId: id,
      phone: String(data.get('phone') || ''),
      college: String(data.get('college') || ''),
      teamName: String(data.get('teamName') || '' ),
    };
    try {
      await api('/registrations', { method: 'POST', body: JSON.stringify(body) }, token);
      setOk('Registered successfully!');
      setError(null);
    } catch (err: any) {
      setError(err.message);
      setOk(null);
    }
  }

  if (!event) return <p>Loading...</p>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{event.title}</h1>
        <p className="text-sm text-gray-600">{new Date(event.startDate).toLocaleString()} → {new Date(event.endDate).toLocaleString()}</p>
        {event.location && <p className="text-sm">{event.location}</p>}
        <p className="mt-2 whitespace-pre-wrap">{event.description}</p>
      </div>

      <div className="rounded border bg-white p-4">
        <h2 className="font-medium mb-2">Register</h2>
        {!token && <p className="text-sm text-gray-600 mb-2">Login first to register.</p>}
        {ok && <p className="text-green-700">{ok}</p>}
        {error && <p className="text-red-700">{error}</p>}
        <form className="grid gap-3 max-w-md" onSubmit={onSubmit}>
          <input name="phone" placeholder="Phone" className="border rounded px-3 py-2" required />
          <input name="college" placeholder="College/Organization" className="border rounded px-3 py-2" required />
          <div>
            <input name="teamName" placeholder="Team Name" className="border rounded px-3 py-2 w-full" required />
            <p className="text-xs text-gray-600 mt-1">Use your teams unique name for this event. One submission per team.</p>
          </div>
          <button disabled={!token} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">Register</button>
        </form>
      </div>
    </div>
  );
}
