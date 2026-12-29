import { createFileRoute } from "@tanstack/react-router";
import { useContext, useState } from "react";
import { GalleryFilters } from "@/features/scene/components/gallery-filters";
import { LightboxPhoto } from "@/features/scene/components/lightbox-photo";
import { PhotoCard } from "@/features/scene/components/photo-card";
import {
	matchesRules,
	nextRuleId,
	type Rule,
	toggleTagRule,
} from "@/features/scene/gallery-filters";
import { scenesQueryOptions, useScenes } from "@/features/scene/hooks/useScene";
import type { SceneWithRelations } from "@/features/scene/types/scene";
import { zoneTerms } from "@/features/scene/zones";
import { GallerySearch } from "./__root";

export const Route = createFileRoute("/")({
	loader: async ({ context: { queryClient } }) => {
		await queryClient.ensureQueryData(scenesQueryOptions());
	},
	component: Home,
});

function Home() {
	const { data: scenes } = useScenes();

	const [rules, setRules] = useState<Rule[]>([]);

	const searchQuery = useContext(GallerySearch).trim().toLowerCase();
	const [lightboxPhoto, setLightboxPhoto] = useState<SceneWithRelations | null>(
		null,
	);

	const activeTags = rules.flatMap((rule) =>
		rule.field === "Tags"
			? rule.values
			: rule.field === "Location" && rule.operator === "is"
				? [rule.value]
				: [],
	);
	const toggleTag = (tag: string, location = false) =>
		setRules((current) => {
			if (!location) return toggleTagRule(current, tag);
			const existing = current.find(
				(r) => r.field === "Location" && r.operator === "is" && r.value === tag,
			);
			return existing
				? current.filter((r) => r !== existing)
				: [
						...current,
						{
							field: "Location",
							operator: "is",
							value: tag,
							id: nextRuleId(current),
						},
					];
		});
	const filteredScenes =
		!searchQuery && !rules.length
			? scenes
			: scenes.filter((scene) => {
					if (!matchesRules(scene, rules)) return false;
					if (!searchQuery) return true;
					const contains = (value: string | null) =>
						value?.toLowerCase().includes(searchQuery);
					return (
						[
							scene.title,
							scene.description,
							scene.author,
							scene.addressText,
							...zoneTerms(scene.location),
						].some(contains) || scene.tags.some(({ tag }) => contains(tag.name))
					);
				});
	return (
		<main id="gallery" tabIndex={-1} className="flex-1 overflow-y-auto">
			<h1 className="sr-only">Eorzea Lens photography gallery</h1>
			<div className="max-w-7xl mx-auto px-6 pt-6 pb-16">
				<div className="flex flex-wrap items-center gap-2 mb-5">
					<GalleryFilters scenes={scenes} rules={rules} onChange={setRules} />
					<p
						role="status"
						aria-atomic="true"
						className="order-first text-muted-foreground text-xs"
					>
						{filteredScenes.length} screenshot
						{filteredScenes.length !== 1 ? "s" : ""}
					</p>
				</div>

				{/* Grid */}
				{filteredScenes.length === 0 ? (
					<div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
						<span className="text-4xl opacity-20">⬡</span>
						<p className="font-(family-name:--font-heading) text-base tracking-widest uppercase text-muted-foreground">
							No screenshots found
						</p>
						<p className="text-muted-foreground text-sm">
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
								activeTags={activeTags}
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
						activeTags={activeTags}
						onTagClick={toggleTag}
					/>
				)}
			</div>
		</main>
	);
}
