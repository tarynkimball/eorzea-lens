import type { SceneWithRelations } from "./types/scene";

export function sceneImageAlt(
	scene: Pick<SceneWithRelations, "title" | "description"> & {
		location: { name: string };
	},
	image: { altText: string | null },
) {
	const description =
		scene.description?.trim() || image.altText?.trim() || scene.title.trim();
	const pause = /[.!?…]$/u.test(description) ? "" : ".";
	return `${description}${pause} Location: ${scene.location.name}.`;
}
