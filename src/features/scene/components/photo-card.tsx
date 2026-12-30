import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { sceneImageAlt } from "../image-alt";
import { SceneLabels, type SceneLabelsProps } from "./scene-labels";

const dateFormat = new Intl.DateTimeFormat("en-US", {
	year: "numeric",
	month: "short",
	day: "numeric",
});
export function PhotoCard({
	scene,
	onOpen,
	activeTags,
	onTagClick,
}: SceneLabelsProps & { onOpen: (scene: SceneLabelsProps["scene"]) => void }) {
	return (
		<Card className="relative isolate cursor-pointer overflow-hidden hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-accent/30 transition-all duration-200 group">
			<button
				type="button"
				className="absolute inset-0 z-10 cursor-pointer rounded-xl"
				aria-label={`View ${scene.title}`}
				aria-haspopup="dialog"
				onClick={() => onOpen(scene)}
			/>
			<div className="relative aspect-16/10 bg-muted overflow-hidden">
				<img
					loading="lazy"
					decoding="async"
					src={scene.images[0].thumbUrl ?? scene.images[0].url}
					alt={sceneImageAlt(scene, scene.images[0])}
					className="w-full h-full object-cover transition-all duration-500 group-hover:scale-[1.02]"
				/>
			</div>

			<CardHeader className="pb-2">
				<CardTitle className="text-foreground text-sm leading-snug line-clamp-1">
					<h2>{scene.title}</h2>
				</CardTitle>
			</CardHeader>

			<CardContent className="pt-0 flex flex-col gap-2.5">
				{scene.description && (
					<p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">
						{scene.description}
					</p>
				)}

				<SceneLabels
					compact
					scene={scene}
					activeTags={activeTags}
					onTagClick={onTagClick}
				/>
				<Separator className="opacity-30" />

				<div className="flex items-center justify-between">
					{scene.author && (
						<span className="text-muted-foreground text-[11px]">
							{scene.author}
						</span>
					)}
					<span className="text-muted-foreground text-[10px] font-sans">
						{dateFormat.format(scene.createdAt)}
					</span>
				</div>
			</CardContent>
		</Card>
	);
}
