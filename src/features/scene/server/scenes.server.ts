import { prisma } from "@/lib/prisma.server";
import type { GalleryChoices } from "../gallery-filters";
import { sceneInclude } from "../types/scene";
import {
	type GalleryInput,
	pageQuery,
	pageSize,
	summaryQuery,
} from "./gallery-query";

export const getScenes = async (input: GalleryInput) => {
	// Read the IDs and their relations from one snapshot, including during concurrent uploads.
	return prisma.$transaction(
		async (tx) => {
			const rows = await tx.$queryRaw<{ id: string }[]>(pageQuery(input));
			const scenes = await tx.scene.findMany({
				where: { id: { in: rows.slice(0, pageSize).map((row) => row.id) } },
				include: sceneInclude,
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
			});
			const newer = input.cursor?.newer;
			const more = rows.length > pageSize;
			const first = scenes[0],
				last = scenes.at(-1);
			return {
				scenes,
				previousCursor:
					first && (newer ? more : input.cursor)
						? {
								id: first.id,
								createdAt: first.createdAt.toISOString(),
								newer: true,
							}
						: null,
				nextCursor:
					last && (newer || more)
						? { id: last.id, createdAt: last.createdAt.toISOString() }
						: null,
			};
		},
		{ isolationLevel: "RepeatableRead" },
	);
};

export const getGallerySummary = async (
	filters: Omit<GalleryInput, "cursor">,
) => {
	const rows = await prisma.$queryRaw<{ id: string; total: number }[]>(
		summaryQuery(filters),
	);
	const head = rows.at(0);
	return { total: head?.total ?? 0, newestId: head?.id ?? null };
};

export const getGalleryChoices = async (): Promise<GalleryChoices> => {
	const [locations, servers, authors, tags, types] = await Promise.all([
		prisma.location.findMany({
			where: { scenes: { some: {} } },
			select: { name: true, region: true, expansion: true },
		}),
		prisma.server.findMany({
			where: { scenes: { some: {} } },
			select: { name: true, region: true, dataCenter: true },
		}),
		prisma.scene.groupBy({ by: ["author"], where: { author: { not: null } } }),
		prisma.tag.findMany({
			where: { scenes: { some: {} } },
			select: { name: true },
		}),
		prisma.scene.groupBy({ by: ["sceneType"] }),
	]);
	return {
		locations,
		servers,
		authors: authors.flatMap(({ author }) => (author ? [author] : [])),
		tags: tags.map((tag) => tag.name),
		sceneTypes: types.map(({ sceneType }) =>
			sceneType === "PHOTO_STUDIO" ? "Photo studio" : "Overworld",
		),
	};
};

export async function getLocations() {
	return prisma.location.findMany({
		orderBy: { name: "asc" },
	});
}

export async function getServers() {
	return prisma.server.findMany({
		orderBy: [{ region: "asc" }, { name: "asc" }],
	});
}

export const getTagNames = async (): Promise<string[]> => {
	const tags = await prisma.tag.findMany({
		select: { name: true },
		orderBy: { name: "asc" },
	});
	return tags.map(({ name }) => name);
};
