import { HttpErrorResponse } from '@angular/common/http';

export function formatApiError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (typeof body === 'string' && body) return body;
    if (body && typeof body === 'object') {
      if (typeof body.detail === 'string') return body.detail;
      const parts: string[] = [];
      for (const [field, messages] of Object.entries(body)) {
        if (Array.isArray(messages)) {
          parts.push(`${field}: ${messages.join(', ')}`);
        } else if (typeof messages === 'string') {
          parts.push(`${field}: ${messages}`);
        }
      }
      if (parts.length) return parts.join('; ');
    }
    if (err.status === 0) return 'Network error. Is the backend running?';
    return `Request failed (${err.status}).`;
  }
  return 'Unexpected error.';
}
