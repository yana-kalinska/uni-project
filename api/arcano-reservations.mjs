import { createHash } from 'node:crypto';
import { Resend } from 'resend';

const madridDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' });
const allowedTimes = new Set(['19:00', '20:00', '21:00', '22:00']);

function json(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  }).end(JSON.stringify(data));
}

export default function handleReservation(request, response) {
  return reservation(request, response, process.env);
}

export async function reservation(request, response, env) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return json(response, 405, { error: 'Use POST.' });
  }
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    return json(response, 415, { error: 'Expected JSON.' });
  }

  let details;
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > 4096) {
        return json(response, 413, { error: 'Request too large.' });
      }
      chunks.push(chunk);
    }
    details = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return json(response, 400, { error: 'Invalid JSON.' });
  }

  const { date, time, guests, email } = details ?? {};
  const evening = typeof date === 'string' ? new Date(`${date}T12:00:00Z`) : new Date(NaN);
  if (
    typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(evening.getTime()) || evening.toISOString().slice(0, 10) !== date ||
    date < madridDate.format(new Date()) ||
    !allowedTimes.has(time) || typeof guests !== 'string' || !/^(?:1 guest|[2-6] guests)$/.test(guests) ||
    typeof email !== 'string' || email.length > 254 || !/^[^\s@,<>;]+@[^\s@,<>;]+\.[^\s@,<>;]+$/.test(email)
  ) {
    return json(response, 400, { error: 'Enter valid reservation details and an email address.' });
  }

  const apiKey = env.RESEND_API_KEY;
  const from = env.RESEND_FROM || 'Arcano Reservations <onboarding@resend.dev>';
  if (!apiKey) {
    return json(response, 503, { code: 'email_not_configured', error: 'Email is temporarily unavailable.' });
  }

  const formattedDate = evening.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
  const templateId = env.RESEND_TEMPLATE_ID;
  const content = templateId ? {
    template: {
      id: templateId,
      variables: { DATE: formattedDate, TIME: time, GUESTS: guests }
    }
  } : {
    subject: 'Your Arcano reservation details',
    text: [
      'Here are the details you selected for your evening at Arcano.',
      '',
      `Date: ${formattedDate}`,
      `Time: ${time} (Barcelona local time)`,
      `Party: ${guests}`,
      '',
      'This email is part of a university design study. No table has been booked.'
    ].join('\n')
  };
  const message = { from, to: [email], ...content };
  const idempotencyKey = createHash('sha256').update(JSON.stringify(message)).digest('hex');

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send(message, {
      idempotencyKey: `arcano-reservation/${idempotencyKey}`,
      signal: AbortSignal.timeout(10000)
    });
    if (!error && data?.id) {
      console.info('Resend accepted reservation email %s.', data.id);
      return json(response, 200, { ok: true });
    }
    if (error?.statusCode === 403 && /\bonboarding@resend\.dev\b/i.test(from) &&
        /only send testing emails/i.test(error.message ?? '')) {
      return json(response, 403, { code: 'test_recipient', error: 'Use your Resend account email with the test sender.' });
    }
    console.error('Resend did not accept the email (HTTP %s).', error?.statusCode ?? 'unknown');
  } catch {
    console.error('Resend request failed.');
  }
  return json(response, 502, { error: 'Could not send the confirmation email.' });
}
