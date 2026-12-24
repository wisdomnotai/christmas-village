import { inject } from '@vercel/analytics';

inject({
  // Remove ?from=...&to=... so names and notes aren't recorded in page addresses
  beforeSend: (event) => ({ ...event, url: event.url.split('?')[0] }),
});