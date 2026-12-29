import { statSync } from "node:fs";
import { z } from "zod";
import type { PrismaClient } from "../src/generated/prisma/client";
import { normalizeTag } from "../src/lib/utils/tags";
import data from "./scenes.seed.json";

const sceneSchema = z.object({
	id: z.uuid(),
	title: z.string(),
	locationName: z.string(),
	addressText: z.string(),
	location: z.object({
		kind: z.literal("zone"),
		locationId: z.string(),
		mapId: z.string(),
		x: z.number(),
		y: z.number(),
	}),
	tags: z.array(z.string()),
	notes: z.string(),
	credit: z.string().nullable(),
	author: z.string(),
	publishedAt: z.iso.datetime(),
	photos: z
		.array(
			z.object({
				id: z.uuid(),
				alt: z.string(),
				thumbUrl: z.string(),
				displayUrl: z.string(),
			}),
		)
		.min(1),
});
export type SeedScene = z.infer<typeof sceneSchema>;
export const sampleScenes: SeedScene[] = sceneSchema.array().parse(data);

export async function seedScenes(db: PrismaClient, reset = false) {
	await db.$transaction(async (tx) => {
		if (reset)
			await tx.scene.deleteMany({
				where: { id: { in: sampleScenes.map((scene) => scene.id) } },
			});
		for (const scene of sampleScenes) {
			const createdAt = new Date(scene.publishedAt);
			const { location } = scene;
			await tx.scene.upsert({
				where: { id: scene.id },
				update: {},
				create: {
					id: scene.id,
					title: scene.title,
					description: scene.notes,
					author: scene.author,
					credit: scene.credit,
					createdAt,
					addressText: scene.addressText,
					mapId: location.mapId,
					locationKey: location.locationId,
					locationKind: location.kind,
					x: location.x,
					y: location.y,
					location: { connect: { name: scene.locationName } },
					tags: {
						create: scene.tags.map((label) => {
							const name = normalizeTag(label);
							return {
								label,
								tag: { connectOrCreate: { where: { name }, create: { name } } },
							};
						}),
					},
					images: {
						create: scene.photos.map((photo, order) => {
							const asset = (path: string) =>
								statSync(new URL(`../public${path}`, import.meta.url));
							asset(photo.thumbUrl);
							return {
								id: photo.id,
								order,
								createdAt,
								key: photo.displayUrl.slice(1),
								url: photo.displayUrl,
								thumbUrl: photo.thumbUrl,
								altText: photo.alt,
								mimeType: "image/webp",
								size: asset(photo.displayUrl).size,
							};
						}),
					},
				},
			});
		}
	});
}
