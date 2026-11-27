/* Checking typed answers: forgiving about case, punctuation, small typos and (optionally) articles. */

/** Lower-case, unify apostrophes, drop bracketed notes like "(m)" and punctuation, collapse spaces. */
export const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[!?.,;:…«»"¿¡]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Remove accents: "élève" → "eleve", "cœur" → "coeur". */
export const removeAccents = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae');

// Leading articles (and English "to") per language; each list includes the English ones for the other side.
const LEADING_ARTICLES = {
  fr: /^(le |la |les |l'|un |une |des |du |de la |de l'|the |a |an |to )/,
  es: /^(el |la |los |las |lo |un |una |unos |unas |the |a |an |to )/,
};

/** Edit distance between two strings; anything over 2 apart is reported as 9 (we only care about small typos). */
export function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let previous = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const substitution = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, substitution);
    }
    previous = row;
  }
  return previous[b.length];
}

/** One typo is allowed in words of 4+ letters, two in words of 9+. */
const isTypo = (distance, length) => (distance === 1 && length >= 4) || (distance === 2 && length >= 9);

/** The answer-checking language for a subject: 'fr', 'es' or null (no article rules). */
export function articleLanguage(subject) {
  if (subject?.kind === 'french') return 'fr';
  const language = (subject?.speech_lang || '').slice(0, 2);
  return language in LEADING_ARTICLES ? language : null;
}

/**
 * Grade a typed answer against the expected one. Alternatives separated by "/" or ";" all count.
 *
 * `articles` controls how le / la / the / to… are treated:
 *   'ignore'  missing or extra articles are fine (answering in English for the French subject)
 *   'check'   a wrong or missing article is "close" rather than right (answering in French)
 *   null      no special treatment (other subjects)
 * and `language` ('fr' or 'es') says which articles those are.
 *
 * Returns 'right', 'accent' (right apart from accents), 'article', 'typo', 'wrong' or 'blank'.
 */
export function gradeAnswer(input, expected, { articles = null, language = 'fr' } = {}) {
  const article = LEADING_ARTICLES[language] ?? LEADING_ARTICLES.fr;
  const withoutArticle = (text) => text.replace(article, '').trim();
  const answer = normalize(input);
  if (!answer) return 'blank';
  const alternatives = [expected, ...expected.split(/\s*[/;]\s*/)].map(normalize).filter(Boolean);
  const plainAnswer = removeAccents(answer);
  let best = 'wrong';

  for (const alternative of alternatives) {
    if (answer === alternative) return 'right';
    if (articles === 'ignore' && withoutArticle(answer) === withoutArticle(alternative)) return 'right';

    const plainAlternative = removeAccents(alternative);
    if (plainAnswer === plainAlternative) {
      best = 'accent';
    } else if (best === 'wrong' && articles && withoutArticle(plainAnswer) === withoutArticle(plainAlternative)) {
      best = 'article';
    } else if (best === 'wrong') {
      const target = articles ? withoutArticle(plainAlternative) : plainAlternative;
      const distance = Math.min(
        editDistance(plainAnswer, plainAlternative),
        editDistance(articles ? withoutArticle(plainAnswer) : plainAnswer, target),
      );
      if (isTypo(distance, target.length)) best = 'typo';
    }
  }
  return best;
}

export const VERDICTS = {
  right: ['v-right', 'Correct!'],
  accent: ['v-close', 'Almost: check the accents.'],
  article: ['v-close', 'Right word, but remember the article.'],
  typo: ['v-close', 'Close, just a small typo.'],
  wrong: ['v-wrong', 'Not quite.'],
  blank: ['v-wrong', 'No problem. Here’s the answer.'],
};
