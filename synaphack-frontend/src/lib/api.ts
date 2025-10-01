const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

function formatError(err: any): string {
  if (!err) return 'Request failed';
  if (typeof err === 'string') return err;
  // Handle Zod's error.flatten() shape
  if (err.fieldErrors || err.formErrors) {
    const parts: string[] = [];
    if (Array.isArray(err.formErrors)) parts.push(...err.formErrors);
    if (err.fieldErrors && typeof err.fieldErrors === 'object') {
      for (const [field, msgs] of Object.entries(err.fieldErrors as Record<string, unknown>)) {
        if (Array.isArray(msgs)) {
          for (const m of msgs) if (typeof m === 'string') parts.push(`${field}: ${m}`);
        }
      }
    }
    return parts.join('; ') || 'Validation error';
  }
  try { return JSON.stringify(err); } catch { return 'Request failed'; }
}

export async function api<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch (e: any) {
    throw new Error(e?.message || 'Network error');
  }

  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      msg = body?.error ? formatError(body.error) : msg;
    } catch {
      // no-op
    }
    throw new Error(msg);
  }
  return res.json();
}
