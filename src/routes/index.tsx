import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import LightboxPhoto from "@/features/scene/components/lightbox-photo";
import PhotoCard from "@/features/scene/components/photo-card";
import { scenesQueryOptions, useScenes } from "@/features/scene/hooks/useScene";
import type { SceneWithRelations } from "@/features/scene/types/scene";

export const Route = createFileRoute("/")({
	// loader: async () => getScenesFn(),
	loader: async ({ context: { queryClient } }) => {
		await queryClient.ensureQueryData(scenesQueryOptions());
	},
	component: Home,
});

function Home() {
	const { data: scenes } = useScenes();
	const [activeTags, setActiveTags] = useState<string[]>([]);
	//TODO: implement searching in the hook +api
	const [searchQuery, _] = useState("");
	const [lightboxPhoto, setLightboxPhoto] = useState<SceneWithRelations | null>(
		null,
	);

	const toggleTag = (tag: string) =>
		setActiveTags((prev) =>
			prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
		);

	const filteredScenes = scenes.filter((scene) => {
		const q = searchQuery.toLowerCase();
		const matchesSearch =
			!q ||
			scene.title.toLowerCase().includes(q) ||
			scene.description?.toLowerCase().includes(q);
		return matchesSearch;
	});
	return (
		<main className="flex-1 overflow-y-auto">
			<div className="max-w-7xl mx-auto px-6 pt-6 pb-16">
				{/* Result count */}
				<div className="flex items-center gap-2 mb-5">
					<p className="text-muted-foreground/70 text-xs">
						{filteredScenes.length} screenshot
						{filteredScenes.length !== 1 ? "s" : ""}
					</p>
					{activeTags.length > 0 && (
						<>
							<Separator orientation="vertical" className="h-3 opacity-30" />
							<div className="flex flex-wrap gap-1">
								{activeTags.map((t) => (
									<Badge key={t} variant="active" className="text-[10px]">
										{t}
									</Badge>
								))}
							</div>
						</>
					)}
				</div>

				{/* Grid */}
				{filteredScenes.length === 0 ? (
					<div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
						<span className="text-4xl opacity-20">⬡</span>
						<p className="font-(family-name:--font-heading) text-base tracking-widest uppercase text-muted-foreground">
							No screenshots found
						</p>
						<p className="text-muted-foreground/60 text-sm">
							Try adjusting your filters or search
						</p>
					</div>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
						{filteredScenes.map((scene) => (
							<PhotoCard
								key={scene.id}
								scene={scene}
								onOpen={() => setLightboxPhoto(scene)}
								onTagClick={toggleTag}
							/>
						))}
					</div>
				)}
				{lightboxPhoto && (
					<LightboxPhoto
						scene={lightboxPhoto}
						isOpen={!!lightboxPhoto}
						setIsOpen={(open) => {
							if (!open) setLightboxPhoto(null);
						}}
						onTagClick={toggleTag}
					/>
				)}
			</div>
		</main>
	);
}
