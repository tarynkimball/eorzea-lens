import { prisma } from "@/lib/prisma.server";
import { sceneInclude } from "../types/scene";

export async function getScenes() {
	const scenes = await prisma.scene.findMany({
		include: sceneInclude,
		orderBy: { createdAt: "desc" },
	});
	return scenes;
}

export async function getScene(sceneId: string) {
	const scene = await prisma.scene.findUnique({
		where: { id: sceneId },
		include: {
			images: { orderBy: { order: "asc" } },
			tags: { include: { tag: true } },
		},
	});
	if (!scene) {
		throw new Error("Scene not found");
	}
	return scene;
}

export async function getLocations() {
	const locations = await prisma.location.findMany({
		orderBy: { name: "asc" },
	});
	return locations;
}

export async function getServers() {
	const servers = await prisma.server.findMany({
		orderBy: [{ region: "asc" }, { name: "asc" }],
	});
	return servers;
}
