import type { Server } from "@/generated/prisma/client";

export type World = Pick<Server, "name" | "region" | "dataCenter">;

const regionOrder = { NA: 0, EU: 1, OCE: 2, JP: 3 };

export const groupServers = <T extends World>(
	servers: T[],
): Map<string, T[]> => {
	const groups = new Map<string, T[]>();
	for (const server of [...servers].sort(
		(a, b) =>
			regionOrder[a.region] - regionOrder[b.region] ||
			a.dataCenter.localeCompare(b.dataCenter) ||
			a.name.localeCompare(b.name),
	)) {
		const label = `${server.region} · ${server.dataCenter}`;
		const group = groups.get(label);
		if (group) group.push(server);
		else groups.set(label, [server]);
	}
	return groups;
};
