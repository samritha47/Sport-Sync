export function splitIntoChunks(text, size = 900, overlap = 140) {
  const clean = text.replace(/\s+/g, ' ').trim();
  const chunks = [];
  for (let start = 0; start < clean.length; start += size - overlap) {
    const part = clean.slice(start, start + size).trim();
    if (part) chunks.push(part);
  }
  return chunks;
}

export function retrieveRelevant(chunks, question, limit = 4) {
  const terms = question.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
  if (!terms.length) return chunks.slice(0, limit);
  return chunks.map((chunk, index) => {
    const text = chunk.text.toLowerCase();
    const score = terms.reduce((sum, term) => sum + (text.split(term).length - 1), 0);
    return { ...chunk, index, score };
  }).filter(item => item.score > 0).sort((a,b) => b.score-a.score).slice(0,limit);
}
