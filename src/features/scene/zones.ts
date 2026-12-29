import type { Location } from "@/generated/prisma/client";

export type Zone = Pick<Location, "name" | "region" | "expansion">;

export const expansions = {
	ARR: ["A Realm Reborn", "ARR"],
	HEAVENSWARD: ["Heavensward", "HW"],
	STORMBLOOD: ["Stormblood", "SB"],
	SHADOWBRINGERS: ["Shadowbringers", "ShB"],
	ENDWALKER: ["Endwalker", "EW"],
	DAWNTRAIL: ["Dawntrail", "DT"],
} as const;

export const zoneTerms = (zone: Zone): string[] => [
	zone.name,
	zone.region,
	...expansions[zone.expansion],
];

export const groupZones = <T extends Zone>(
	zones: T[],
): { id: string; items: T[] }[] => {
	const groups = new Map<string, T[]>();
	for (const zone of zones) {
		const group = groups.get(zone.region);
		if (group) group.push(zone);
		else groups.set(zone.region, [zone]);
	}
	return Array.from(groups, ([id, items]) => ({
		id,
		items: items.sort((a, b) => a.name.localeCompare(b.name)),
	})).sort((a, b) => a.id.localeCompare(b.id));
};
