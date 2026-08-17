import type { Prisma } from "@/generated/prisma/client";

export type SceneType = "PHOTO_STUDIO" | "OVERWORLD";
export type ServerRegion = "NA" | "EU" | "JP";

export interface CreateSceneImageInput {
	key: string;
	url: string;
	mimeType: string;
	size: number;
	altText?: string;
}

export interface ServerRecord {
	id: number;
	name: string;
	dataCenter: string;
	region: ServerRegion;
}

export interface CreateSceneInput {
	title: string;
	description?: string;
	images: CreateSceneImageInput[];
	tags: string[];
	sceneType?: SceneType;
	locationId?: number;
	serverId?: number;
}

export function validateSceneCreationInput(
	data: CreateSceneInput & { locationCategory?: string },
) {
	if (!data.title.trim()) {
		throw new Error("Title is required");
	}
	if (data.images.length === 0) {
		throw new Error("At least one image is required");
	}
	if (data.locationId == null) {
		throw new Error("Location is required");
	}
	if (data.sceneType === "PHOTO_STUDIO") {
		if (data.locationCategory && data.locationCategory !== "HOUSING_DISTRICT") {
			throw new Error("Photo studio scenes must use a residential location.");
		}
		if (!data.serverId) {
			throw new Error("A server is required for photo studio scenes.");
		}
	}
}

export const sceneInclude = {
	images: {
		orderBy: { order: "asc" },
	},
	location: true,
	server: true,
	tags: {
		include: {
			tag: true,
		},
	},
} satisfies Prisma.SceneInclude;

export type SceneWithRelations = Prisma.SceneGetPayload<{
	include: typeof sceneInclude;
}>;
