import type { ReactElement } from "react";
import type { SceneWithRelations } from "../types/scene";

export type SceneLabelsProps = {
	scene: SceneWithRelations;
	activeTags: string[];
	onTagClick: (tag: string, location?: boolean) => void;
};

export function SceneLabels({
	scene,
	activeTags,
	onTagClick,
	compact = false,
}: SceneLabelsProps & { compact?: boolean }): ReactElement {
	const label = (name: string, text: string, location = false) => (
		<button
			type="button"
			key={name}
			aria-pressed={activeTags.includes(name)}
			onClick={() => onTagClick(name, location)}
			className="relative z-10 inline-flex min-h-6 items-center rounded-full border border-border bg-accent/10 text-accent hover:bg-accent/20 hover:border-accent/40 px-2.5 py-0.5 transition-all cursor-pointer"
		>
			{text}
		</button>
	);
	const tags = compact ? scene.tags.slice(0, 4) : scene.tags;
	const place = scene.location.name;
	return (
		<div
			className={`flex flex-wrap gap-1.5 font-sans ${compact ? "text-[10px]" : "text-[11px]"}`}
		>
			{label(place, compact ? place : (scene.addressText ?? place), true)}
			{tags.map(({ tag, label: text }) => label(tag.name, text ?? tag.name))}
			{tags.length < scene.tags.length && (
				<span className="text-muted-foreground py-0.5">
					+{scene.tags.length - tags.length}
				</span>
			)}
		</div>
	);
}
