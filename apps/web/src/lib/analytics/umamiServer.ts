/* =====================================================================
   Server-seitiges Umami-Tracking
   ---------------------------------------------------------------------
   Sendet ein Event direkt an die Umami-Collect-API (/api/send) — für
   verlässliche Conversions, die NICHT vom Browser-JS/Beacon abhängen
   (z. B. bestätigter Mailversand im Kontakt-Endpoint).

   - Original-User-Agent + Client-IP (X-Forwarded-For) werden weitergereicht,
     damit Umami das Event demselben Besucher/derselben Sitzung zuordnet wie
     die clientseitigen Events.
   - Nur für die Produktionsdomain aktiv (analog zu data-domains im Tracker),
     damit lokale/Preview-Aufrufe die Statistik nicht verfälschen.
   - Schlägt nie auf die eigentliche Anfrage durch: Fehler/Timeout werden
     verschluckt; 2,5s-Cap.
   ===================================================================== */

import { websiteId } from './website'

function env(name: string, fallback = '') {
  const value = (import.meta.env as Record<string, string | undefined>)[name] ?? process.env[name]
  return value || fallback
}

const UMAMI_HOST = env('UMAMI_HOST', 'https://analytics.crawlfoundry.com').replace(/\/+$/, '')
const UMAMI_WEBSITE_ID = env('UMAMI_WEBSITE_ID', websiteId)
const TRACKED_HOSTS = env('UMAMI_TRACKED_HOSTS', 'matthiasramahi.de,www.matthiasramahi.de')
  .split(',')
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean)

type ServerEvent = {
  name: string
  url?: string
  hostname?: string
  referrer?: string
  data?: Record<string, string | number | boolean>
}

export async function trackServerEvent(request: Request, event: ServerEvent): Promise<void> {
  try {
    if (!UMAMI_HOST || !UMAMI_WEBSITE_ID) return

    const hostname = (event.hostname || '').toLowerCase()
    // Nur Produktionsdomain tracken — verhindert Dev-/Preview-Rauschen.
    if (TRACKED_HOSTS.length && hostname && !TRACKED_HOSTS.includes(hostname)) return
    if (!hostname && TRACKED_HOSTS.length) return // ohne bekannten Host nicht senden

    const userAgent = request.headers.get('user-agent') || 'MatthiasRamahi-Server/1.0'
    const forwardedFor =
      request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || ''

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 2500)

    await fetch(`${UMAMI_HOST}/api/send`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        'user-agent': userAgent,
        ...(forwardedFor ? { 'x-forwarded-for': forwardedFor } : {}),
      },
      body: JSON.stringify({
        type: 'event',
        payload: {
          website: UMAMI_WEBSITE_ID,
          hostname,
          url: event.url || '/',
          referrer: event.referrer || '',
          name: event.name.slice(0, 50),
          data: event.data || {},
          language: 'de',
        },
      }),
    }).finally(() => clearTimeout(timeout))
  } catch {
    // Analytics darf die Anfrage niemals zum Scheitern bringen.
  }
}
