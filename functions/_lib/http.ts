export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/** Parses a JSON or form-encoded body into a plain object. */
export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get('Content-Type') ?? '';
  try {
    if (type.includes('application/json')) {
      const data = await request.json();
      return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
    }
    if (type.includes('form')) {
      const fd = await request.formData();
      const o: Record<string, unknown> = {};
      fd.forEach((v, k) => (o[k] = typeof v === 'string' ? v : ''));
      return o;
    }
  } catch {
    return null;
  }
  return null;
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function whatsappLink(number: string | undefined, message: string): string {
  const clean = (number ?? '').replace(/\D/g, '');
  return `${clean ? `https://wa.me/${clean}` : 'https://wa.me/'}?text=${encodeURIComponent(message)}`;
}
