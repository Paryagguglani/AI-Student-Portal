// Lightweight TF-IDF + cosine similarity implementation in pure TypeScript.
// Used for detecting textual overlap between a student's assignment and reference text.

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "if", "then", "so", "because",
  "as", "of", "at", "by", "for", "with", "about", "against", "between",
  "into", "through", "during", "before", "after", "above", "below",
  "to", "from", "up", "down", "in", "out", "on", "off", "over", "under",
  "again", "further", "once", "is", "am", "are", "was", "were", "be",
  "been", "being", "have", "has", "had", "having", "do", "does", "did",
  "doing", "will", "would", "should", "could", "ought", "i", "you", "he",
  "she", "it", "we", "they", "them", "what", "which", "who", "this",
  "that", "these", "those", "there", "here", "not", "no", "nor",
])

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
}

function termFrequency(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>()
  for (const token of tokens) {
    tf.set(token, (tf.get(token) ?? 0) + 1)
  }
  // Normalize by document length
  const total = tokens.length || 1
  for (const [key, value] of tf.entries()) {
    tf.set(key, value / total)
  }
  return tf
}

function inverseDocumentFrequency(docs: string[][]): Map<string, number> {
  const idf = new Map<string, number>()
  const N = docs.length
  const docFreq = new Map<string, number>()

  for (const doc of docs) {
    const unique = new Set(doc)
    for (const term of unique) {
      docFreq.set(term, (docFreq.get(term) ?? 0) + 1)
    }
  }

  for (const [term, df] of docFreq.entries()) {
    // Smooth IDF: log((1 + N) / (1 + df)) + 1
    idf.set(term, Math.log((1 + N) / (1 + df)) + 1)
  }
  return idf
}

function tfidfVector(tokens: string[], idf: Map<string, number>): Map<string, number> {
  const tf = termFrequency(tokens)
  const vec = new Map<string, number>()
  for (const [term, freq] of tf.entries()) {
    vec.set(term, freq * (idf.get(term) ?? 0))
  }
  return vec
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0
  let aMag = 0
  let bMag = 0

  for (const [, val] of a.entries()) aMag += val * val
  for (const [, val] of b.entries()) bMag += val * val

  for (const [term, val] of a.entries()) {
    const bVal = b.get(term)
    if (bVal !== undefined) dot += val * bVal
  }

  const denom = Math.sqrt(aMag) * Math.sqrt(bMag)
  return denom === 0 ? 0 : dot / denom
}

/**
 * Extract n-gram phrases (default 5-grams) from a piece of text.
 */
function ngrams(text: string, n = 5): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
  const grams: string[] = []
  for (let i = 0; i <= words.length - n; i++) {
    grams.push(words.slice(i, i + n).join(" "))
  }
  return grams
}

function findMatchedPhrases(source: string, reference: string, n = 5, limit = 8): string[] {
  const refSet = new Set(ngrams(reference, n))
  const srcGrams = ngrams(source, n)
  const matched = new Set<string>()
  for (const g of srcGrams) {
    if (refSet.has(g)) matched.add(g)
    if (matched.size >= limit) break
  }
  return Array.from(matched)
}

export interface PlagiarismResult {
  similarityScore: number // 0..1
  matchedPhrases: string[]
  sourceWordCount: number
  referenceWordCount: number
}

/**
 * Analyze two pieces of text for plagiarism using TF-IDF + cosine similarity,
 * and surface overlapping 5-gram phrases.
 */
export function analyzePlagiarism(source: string, reference: string): PlagiarismResult {
  const srcTokens = tokenize(source)
  const refTokens = tokenize(reference)

  const idf = inverseDocumentFrequency([srcTokens, refTokens])
  const srcVec = tfidfVector(srcTokens, idf)
  const refVec = tfidfVector(refTokens, idf)

  const similarityScore = cosineSimilarity(srcVec, refVec)
  const matchedPhrases = findMatchedPhrases(source, reference)

  return {
    similarityScore: Math.max(0, Math.min(1, similarityScore)),
    matchedPhrases,
    sourceWordCount: source.trim().split(/\s+/).filter(Boolean).length,
    referenceWordCount: reference.trim().split(/\s+/).filter(Boolean).length,
  }
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}
