import type { Prisma } from "@/generated/prisma/client";

export interface CreateSceneImageInput {
	key: string;
	url: string;
	mimeType: string;
	size: number;
	altText?: string;
}

export interface CreateSceneInput {
	title: string;
	description?: string;
	images: CreateSceneImageInput[];
	tags: string[];
	locationId?: number;
}

export const sceneInclude = {
	images: {
		orderBy: { order: "asc" },
	},
	location: true,
	tags: {
		include: {
			tag: true,
		},
	},
} satisfies Prisma.SceneInclude;

export type SceneWithRelations = Prisma.SceneGetPayload<{
	include: typeof sceneInclude;
}>;
