export function parseTags(raw: string): string[] {
	return raw
		.split(",")
		.map((t) => t.trim())
		.filter(Boolean);
}

export function normalizeTag(tag: string): string {
	return tag.trim().toLowerCase();
}

export const uniqueTags = (tags: string[]): string[] => [
	...new Set(tags.map(normalizeTag).filter(Boolean)),
];
export const serializeTags = (tags: string[]): string =>
	uniqueTags(tags).join(",");
