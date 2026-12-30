import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import {
	memo,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { GalleryFilters } from "@/features/scene/components/gallery-filters";
import { GalleryGrid } from "@/features/scene/components/gallery-grid";
import {
	GalleryPagination,
	PageLoadFailure,
} from "@/features/scene/components/gallery-pagination";
import { LightboxPhoto } from "@/features/scene/components/lightbox-photo";
import {
	nextRuleId,
	type Rule,
	toggleTagRule,
} from "@/features/scene/gallery-filters";
import {
	galleryChoicesOptions,
	gallerySummaryOptions,
	lastUploadKey,
	scenesQueryOptions,
	useScenes,
} from "@/features/scene/hooks/useScene";
import type { SceneWithRelations } from "@/features/scene/types/scene";

import { GallerySearch } from "./__root";

const Filters = memo(GalleryFilters);

export const Route = createFileRoute("/")({
	loader: async ({ context: { queryClient } }) => {
		const [pages, choices, summary] = await Promise.all([
			queryClient.ensureInfiniteQueryData(scenesQueryOptions()),
			queryClient.ensureQueryData(galleryChoicesOptions),
			queryClient.ensureQueryData(gallerySummaryOptions()),
		]);
		return { page: pages.pages[0], choices, summary };
	},
	component: Home,
	errorComponent: GalleryLoadError,
});

function GalleryLoadError() {
	const scrollRef = useRef<HTMLElement>(null);
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	return (
		<main
			id="gallery"
			ref={scrollRef}
			tabIndex={-1}
			className="flex-1 overflow-y-auto p-6 text-center"
		>
			{loading ? (
				"Loading screenshots…"
			) : (
				<>
					<p>Unable to load screenshots. Scroll down to retry.</p>
					<PageLoadFailure
						scrollRef={scrollRef}
						retry={() => {
							setLoading(true);
							void router.invalidate().finally(() => setLoading(false));
						}}
					/>
				</>
			)}
		</main>
	);
}

function Home() {
	const scrollRef = useRef<HTMLElement>(null);
	const toolbarRef = useRef<HTMLDivElement>(null);

	const client = useQueryClient();
	const { data: upload } = useQuery<SceneWithRelations | null>({
		queryKey: lastUploadKey,
		queryFn: skipToken,
	});
	const dismiss = () => client.setQueryData(lastUploadKey, null);
	const [rules, setRules] = useState<Rule[]>([]);

	const searchQuery = useContext(GallerySearch).trim().toLowerCase();
	const { query, choices, pages, loaded, total, previousMarker, windowKey } =
		useScenes(searchQuery, rules, Route.useLoaderData());
	const [lightboxPhoto, setLightboxPhoto] = useState<SceneWithRelations | null>(
		null,
	);

	const activeTags = useMemo(
		() =>
			rules.flatMap((rule) =>
				rule.field === "Tags"
					? rule.values
					: rule.field === "Location" && rule.operator === "is"
						? [rule.value]
						: [],
			),
		[rules],
	);
	const toggleTag = useCallback(
		(tag: string, location = false) =>
			setRules((current) => {
				if (!location) return toggleTagRule(current, tag);
				const existing = current.find(
					(r) =>
						r.field === "Location" && r.operator === "is" && r.value === tag,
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
			}),
		[],
	);
	return (
		<main
			ref={scrollRef}
			id="gallery"
			tabIndex={-1}
			className="relative flex-1 overflow-y-auto [overflow-anchor:none]"
		>
			<h1 className="sr-only">Eorzea Lens photography gallery</h1>
			<div className="max-w-7xl mx-auto px-6 pt-6 pb-16">
				<div
					ref={toolbarRef}
					className="flex flex-wrap items-center gap-2 mb-5"
				>
					<Filters choices={choices} rules={rules} onChange={setRules} />
					<p
						role="status"
						aria-atomic="true"
						className="order-first text-muted-foreground text-xs"
					>
						{query.isPending
							? "Loading screenshots…"
							: query.isLoadingError
								? "Unable to load screenshots"
								: total === undefined
									? `${loaded} loaded`
									: `${total} screenshot${total === 1 ? "" : "s"}`}
					</p>
				</div>

				<div ref={previousMarker} aria-live="polite" className="relative h-px">
					<span className="absolute bottom-0 text-xs text-muted-foreground">
						{query.isFetchingPreviousPage ? "Loading newer scenes…" : null}
					</span>
				</div>
				{query.isPending || query.isLoadingError ? null : loaded === 0 ? (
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
					<GalleryGrid
						key={windowKey}
						pages={pages}
						scrollRef={scrollRef}
						toolbarRef={toolbarRef}
						onOpen={setLightboxPhoto}
						activeTags={activeTags}
						onTagClick={toggleTag}
					/>
				)}
				<GalleryPagination
					previousMarker={previousMarker}
					scrollRef={scrollRef}
					query={query}
				/>
				{upload && (
					<div
						role="status"
						className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-lg border bg-popover px-4 py-3 text-sm shadow-lg"
					>
						Scene saved.{" "}
						<button
							type="button"
							className="underline"
							onClick={() => {
								setLightboxPhoto(upload);
								dismiss();
							}}
						>
							View upload
						</button>{" "}
						<button
							type="button"
							className="ml-3"
							aria-label="Dismiss"
							onClick={dismiss}
						>
							×
						</button>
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
