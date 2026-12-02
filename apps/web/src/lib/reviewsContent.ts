// Echte Kundenrezensionen (Google), zentral gepflegt.
// Diese Datei ist die EINZIGE Quelle für das On-Page-Bewertungs-Widget
// (NativeReviews.astro) und das schema.org Review/aggregateRating-Markup.
//
// WICHTIG — Ehrlichkeit/Google-Policy:
//  * Nur echte, tatsächlich abgegebene Bewertungen eintragen. Nichts erfinden,
//    keine Anzahl/Sterne aufblähen. Das Markup wird sonst zu Spam und riskiert
//    eine manuelle Abstrafung.
//  * Das Widget rendert nur dort, wo es im HTML sichtbar ist — Markup und
//    sichtbarer Inhalt bleiben deckungsgleich (Google-Vorgabe).
//
// Solange `reviews` leer ist, rendert die Komponente NICHTS und es wird kein
// Markup ausgegeben. Sobald hier echte Einträge stehen, erscheint das Widget
// automatisch auf Startseite, allen 6 Fotografie-Hauptseiten und allen
// lokalen / Suchbegriff-Seiten.

// Google-Bewertungslink (g.page) — Ziel für alle „Auf Google bewerten"-CTAs.
export const googleReviewUrl = 'https://g.page/r/CX0tbKvX5WvpEBM/review'

export type Review = {
  /** Anzeigename oder Initialen, z. B. "Sebastian K." */
  author: string
  /** Sternebewertung 1–5 (deine sind alle 5) */
  rating: number
  /** Optionaler Wortlaut der Rezension (leer bei reinen Sternebewertungen) */
  text?: string
  /** Optionales Datum als "YYYY-MM" oder "YYYY-MM-DD" (nur setzen, wenn exakt bekannt, für datePublished) */
  date?: string
  /** Optionales lesbares Datumslabel aus Google, z. B. "vor einem Jahr" */
  dateLabel?: string
  /** Optional: Ort des Kunden, z. B. "Düsseldorf" */
  location?: string
  /** Quelle der Bewertung, Default "Google" */
  source?: string
}

// === Echte, verifizierte Google-Rezensionen ==================================
export const reviews: Review[] = [
  {
    author: 'M. M.',
    rating: 5,
    text: 'Matthias hat von uns unheimlich schöne Fotos geschossen. Er war geduldig, hat sich Zeit gelassen und uns die Möglichkeit gegeben, unsere Wünsche einfließen zu …',
    dateLabel: 'vor einem Jahr',
    source: 'Google',
  },
  {
    author: 'Tralalelo Tralala Oder',
    rating: 5,
    text: 'Ich habe Herrn Ramahi für ein Familien-Fotoshooting im letzten Herbst engagiert – es war ein Geschenk zum Geburtstag meiner Mutter. Vom ersten Kontakt bis zur finalen Übergabe der Bilder war alles absolut professionell und gleichzeitig herzlich.',
    source: 'Google',
  },
  {
    author: 'Sara M.',
    rating: 5,
    text: 'Wer auf der Suche nach hochwertiger und authentischer Fotografie ist, sollte sich diese Seite auf jeden Fall ansehen. Man merkt, dass hier nicht einfach nur „geknipst“ wird, sondern mit echter Leidenschaft fotografiert wird. Absolute Empfehlung :)',
    source: 'Google',
  },
  {
    author: 'Kim Marie Borger',
    rating: 5,
    source: 'Google',
  },
]
// =============================================================================

const round1 = (value: number) => Math.round(value * 10) / 10

/** Aggregat (Schnitt + Anzahl) aus den echten Einträgen — nicht manuell setzen. */
export const reviewsAggregate = (() => {
  if (reviews.length === 0) return null
  const sum = reviews.reduce((total, review) => total + review.rating, 0)
  return {
    ratingValue: round1(sum / reviews.length),
    reviewCount: reviews.length,
    bestRating: 5,
    worstRating: 1,
  }
})()

/** Komma-formatierter Schnitt für die deutsche Anzeige, z. B. "5,0". */
export const formattedAverage = reviewsAggregate
  ? reviewsAggregate.ratingValue.toFixed(1).replace('.', ',')
  : ''

export const hasReviews = reviews.length > 0
