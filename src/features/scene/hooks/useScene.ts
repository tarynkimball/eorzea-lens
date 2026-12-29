import {
	hashKey,
	type InfiniteData,
	infiniteQueryOptions,
	type QueryClient,
	queryOptions,
	useInfiniteQuery,
	useQuery,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { GalleryChoices, Rule } from "../gallery-filters";
import type { GalleryInput } from "../server/gallery-query";
import {
	getGalleryChoicesFn,
	getGallerySummaryFn,
	getScenesFn,
} from "../server/scenes.function";

export const galleryKey = ["scenes"] as const;

const pagesKey = [...galleryKey, "pages"] as const;
const summaryKey = [...galleryKey, "summary"] as const;
export const lastUploadKey = ["lastUpload"] as const;
const policy = {
	staleTime: 300000,
	retry: false,
	networkMode: "always",
	refetchOnWindowFocus: false,
	refetchOnReconnect: false,
} as const;
export const gallerySummaryOptions = (search = "", rules: Rule[] = []) =>
	queryOptions({
		...policy,
		queryKey: [...summaryKey, search, rules],
		queryFn: ({ signal }) =>
			getGallerySummaryFn({ data: { search, rules }, signal }),
	});
export const scenesQueryOptions = (
	search = "",
	rules: Rule[] = [],
	newestId?: string | null,
) =>
	infiniteQueryOptions({
		queryKey: [...pagesKey, search, rules],
		initialPageParam: null as GalleryInput["cursor"],
		queryFn: ({ pageParam, signal }) =>
			getScenesFn({ data: { search, rules, cursor: pageParam }, signal }),
		getNextPageParam: (page) => page.nextCursor,
		...policy,
		maxPages: 10,
		getPreviousPageParam: (page) => {
			if (page.previousCursor) return page.previousCursor;
			// A matching upload can make a previously complete first page scrollable.
			const first = page.scenes[0];
			return newestId && first && first.id !== newestId
				? {
						id: first.id,
						createdAt: first.createdAt.toISOString(),
						newer: true,
					}
				: null;
		},
		// Only explicit fetchNextPage/refetch calls can resume a failed query.
		enabled: (query) => query.state.status !== "error",
	});

export const galleryChoicesOptions = queryOptions({
	queryKey: [...galleryKey, "choices"],
	queryFn: () => getGalleryChoicesFn(),
	retry: false,
	networkMode: "always",
	staleTime: 60000,
});

type InitialGallery = {
	summary: Awaited<ReturnType<typeof getGallerySummaryFn>>;
	page: Awaited<ReturnType<typeof getScenesFn>>;
	choices: GalleryChoices;
};

export const useScenes = (
	term: string,
	rules: Rule[],
	initial: InitialGallery,
) => {
	const [search, setSearch] = useState(term);
	useEffect(() => {
		const timer = setTimeout(() => setSearch(term), 200);
		return () => clearTimeout(timer);
	}, [term]);
	const { data: choices } = useQuery({
		...galleryChoicesOptions,
		initialData: initial.choices,
	});
	const previousMarker = useRef<HTMLDivElement>(null);
	const summary = useQuery({
		...gallerySummaryOptions(search, rules),
		initialData: !search && !rules.length ? initial.summary : undefined,
	});
	const options = scenesQueryOptions(search, rules, summary.data?.newestId);
	const query = useInfiniteQuery({
		...options,
		initialData:
			!search && !rules.length
				? { pages: [initial.page], pageParams: [null] }
				: undefined,
	});
	const pages = query.data?.pages ?? [];
	const loaded = pages.reduce((total, page) => total + page.scenes.length, 0);
	return {
		query,
		choices,
		pages,
		loaded,
		total: summary.data?.total,
		previousMarker,
		windowKey: hashKey(options.queryKey),
	};
};

// Keep the active cursor window intact. Empty galleries have no anchor to preserve.
export const refreshAfterUpload = (client: QueryClient): void => {
	void client.invalidateQueries({ queryKey: galleryChoicesOptions.queryKey });
	void client.invalidateQueries({ queryKey: summaryKey });
	void client.invalidateQueries({
		queryKey: pagesKey,
		type: "inactive",
		refetchType: "none",
	});
	for (const [queryKey, data] of client.getQueriesData<
		InfiniteData<InitialGallery["page"]>
	>({ queryKey: pagesKey, type: "active" })) {
		if (!data?.pages[0]?.scenes.length)
			void client.invalidateQueries({ queryKey });
	}
};
