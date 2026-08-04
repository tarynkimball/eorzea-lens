export function parseTags(raw: string): string[] {
  return raw
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
}

export function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase()
}

export function serializeTags(tags: string[]): string {
  return tags
    .map(normalizeTag)
    .filter(Boolean)
    // de-dupe while preserving order
    .filter((tag, i, arr) => arr.indexOf(tag) === i)
    .join(',')
}
