import { createServerFn } from "@tanstack/react-start";
import {
	buildImageKey,
	getPresignedUploadUrl,
	getPublicUrl,
} from "@/features/s3/server/s3";
import type { PresignUploadRequest } from "@/features/s3/types/s3";
import { prisma } from "@/lib/prisma.server";
import { normalizeTag } from "@/lib/utils/tags";
import type { CreateSceneInput } from "../types/scene";
import { getLocations, getScenes } from "./scenes.server";

export const getScenesFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const scenes = await getScenes();

		return scenes;
	},
);

export const presignImageUpload = createServerFn({ method: "POST" })
	.validator((data: PresignUploadRequest & { sceneId?: string }) => data)
	.handler(async ({ data }) => {
		try {
			const scopeId = data.sceneId ?? "new";
			const key = buildImageKey(scopeId, data.fileName);
			const uploadUrl = await getPresignedUploadUrl(key, data.mimeType);
			return {
				uploadUrl,
				key,
				publicUrl: getPublicUrl(key),
			};
		} catch (error) {
			console.error("presignImageUpload failed", { data, error });
			throw error instanceof Error
				? error
				: new Error("Failed to generate upload URL");
		}
	});

export const createScene = createServerFn({ method: "POST" })
	.validator((data: CreateSceneInput) => data)
	.handler(async ({ data }) => {
		if (!data.title.trim()) {
			throw new Error("Title is required");
		}
		if (data.images.length === 0) {
			throw new Error("At least one image is required");
		}

		const normalizedTags = data.tags
			.map(normalizeTag)
			.filter(Boolean)
			.filter((tag, index, arr) => arr.indexOf(tag) === index);

		try {
			const scene = await prisma.$transaction(async (tx) => {
				const locationId =
					data.locationId ??
					(
						await tx.location.findFirst({
							where: { name: "???" },
							select: { id: true },
							orderBy: { id: "asc" },
						})
					)?.id;

				if (!locationId) {
					throw new Error(
						"No location found. Seed locations first or provide a locationId.",
					);
				}

				const created = await tx.scene.create({
					data: {
						title: data.title.trim(),
						description: data.description?.trim() || null,
						location: { connect: { id: locationId } },
						tags: {
							create: normalizedTags.map((name) => ({
								tag: {
									connectOrCreate: {
										where: { name },
										create: { name },
									},
								},
							})),
						},
						images: {
							create: data.images.map((img, i) => ({
								key: img.key,
								url: img.url,
								mimeType: img.mimeType,
								size: img.size,
								altText: img.altText,
								order: i,
							})),
						},
					},
					include: {
						images: { orderBy: { order: "asc" } },
						tags: { include: { tag: true } },
					},
				});

				return created;
			});

			return scene;
		} catch (error) {
			console.error("createScene failed", {
				title: data.title,
				tags: normalizedTags,
				locationId: data.locationId,
				error,
			});
			throw error instanceof Error
				? error
				: new Error("Failed to create scene");
		}
	});

export const getLocationsFn = createServerFn({ method: "GET" }).handler(
	async () => {
		return await getLocations();
	},
);
