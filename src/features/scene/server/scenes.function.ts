import { createServerFn } from "@tanstack/react-start";
import {
	buildImageKey,
	getPresignedUploadUrl,
	getPublicUrl,
} from "@/features/s3/server/s3";
import type { PresignUploadRequest } from "@/features/s3/types/s3";
import { prisma } from "@/lib/prisma.server";
import { normalizeTag } from "@/lib/utils/tags";
import {
	type CreateSceneInput,
	validateSceneCreationInput,
} from "../types/scene";
import { getLocations, getScenes, getServers } from "./scenes.server";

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
		const normalizedTags = data.tags
			.map(normalizeTag)
			.filter(Boolean)
			.filter((tag, index, arr) => arr.indexOf(tag) === index);

		try {
			validateSceneCreationInput(data);

			const scene = await prisma.$transaction(async (tx) => {
				const location = data.locationId
					? await tx.location.findUnique({
							where: { id: data.locationId },
							select: { id: true, category: true },
						})
					: null;

				if (!location) {
					throw new Error("Location not found");
				}

				if (data.sceneType === "PHOTO_STUDIO") {
					if (location.category !== "HOUSING_DISTRICT") {
						throw new Error(
							"Photo studio scenes must use a residential location.",
						);
					}
					if (!data.serverId) {
						throw new Error("A server is required for photo studio scenes.");
					}
				}

				const created = await tx.scene.create({
					data: {
						title: data.title.trim(),
						description: data.description?.trim() || null,
						sceneType: data.sceneType ?? "OVERWORLD",
						server: data.serverId
							? { connect: { id: data.serverId } }
							: undefined,
						location: { connect: { id: location.id } },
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
						server: true,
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
				sceneType: data.sceneType,
				serverId: data.serverId,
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

export const getServersFn = createServerFn({ method: "GET" }).handler(
	async () => {
		return await getServers();
	},
);
