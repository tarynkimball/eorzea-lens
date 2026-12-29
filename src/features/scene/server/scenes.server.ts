import { prisma } from "@/lib/prisma.server";
import { sceneInclude } from "../types/scene";

export async function getScenes() {
	return prisma.scene.findMany({
		include: sceneInclude,
		orderBy: { createdAt: "desc" },
	});
}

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
