import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

type Event = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location?: string | null;
};

export function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Event[]>('/events')
      .then(setEvents)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading events...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Upcoming Hackathons</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((e) => (
          <div key={e.id} className="rounded border bg-white p-4 shadow-sm">
            <h2 className="font-medium text-lg">{e.title}</h2>
            <p className="text-sm text-gray-600">{new Date(e.startDate).toLocaleString()} → {new Date(e.endDate).toLocaleString()}</p>
            {e.location && <p className="text-sm">{e.location}</p>}
            <p className="mt-2 line-clamp-3 text-sm">{e.description}</p>
            <Link to={`/events/${e.id}`} className="mt-3 inline-block rounded bg-blue-600 px-3 py-1 text-white">Apply</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
