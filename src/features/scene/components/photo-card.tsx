import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { SceneWithRelations } from "../types/scene";

export default function PhotoCard({
	scene,
	onOpen,
	onTagClick,
}: {
	scene: SceneWithRelations;
	onOpen: () => void;
	onTagClick: (tag: string) => void;
}) {
	return (
		<Card
			onClick={onOpen}
			className="cursor-pointer overflow-hidden hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20 hover:border-accent/30 transition-all duration-200 group"
		>
			{/* Image */}
			<div className="relative aspect-16/10 bg-muted overflow-hidden">
				<img
					src={scene.images[0].url}
					alt={scene.title}
					className={cn(
						"w-full h-full object-cover transition-all duration-500 group-hover:scale-[1.02]",
					)}
				/>
				{/* <div className="absolute inset-0 bg-gradient-to-t from-card/60 to-transparent pointer-events-none" /> */}
			</div>

			<CardHeader className="pb-2">
				<CardTitle className="text-foreground text-sm leading-snug line-clamp-1">
					{scene.title}
				</CardTitle>
			</CardHeader>

			<CardContent className="pt-0 flex flex-col gap-2.5">
				{scene.description && (
					<p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">
						{scene.description}
					</p>
				)}

				{/* Tags */}
				<div className="flex flex-wrap gap-1.5">
					{scene.location ? (
						<span className="inline-flex items-center rounded-full border border-border bg-accent/10 text-accent hover:bg-accent/20 hover:border-accent/40 px-2.5 py-0.5 text-[10px] font-sans transition-all cursor-pointer">
							{scene.location.name}
						</span>
					) : (
						<span />
					)}
					{scene.tags.slice(0, 4).map((tag) => (
						<button
							type="button"
							key={tag.tagId}
							onClick={(e) => {
								e.stopPropagation();
								onTagClick(tag.tag.id);
							}}
							className="inline-flex items-center rounded-full border border-border bg-accent/10 text-accent hover:bg-accent/20 hover:border-accent/40 px-2.5 py-0.5 text-[10px] font-sans transition-all cursor-pointer"
						>
							{tag.tag.name}
						</button>
					))}
					{scene.tags.length > 4 && (
						<span className="text-muted-foreground text-[10px] font-sans py-0.5">
							+{scene.tags.length - 4}
						</span>
					)}
				</div>

				<Separator className="opacity-30" />

				<div className="flex items-center justify-between">
					{/* {photo.photographer ? (
						<button
							onClick={(e) => {
								e.stopPropagation();
								onUserClick(photo.photographer!);
							}}
 							className="text-muted-foreground text-[11px] font-sans hover:text-accent transition-colors cursor-pointer"						>
							{photo.photographer}
						</button>
					) : (
						<span />
					)} */}
					<span className="text-muted-foreground/60 text-[10px] font-sans">
						{scene.createdAt.toLocaleDateString("en-US", {
							year: "numeric",
							month: "short",
							day: "numeric",
						})}
					</span>
				</div>
			</CardContent>
		</Card>
	);
}
