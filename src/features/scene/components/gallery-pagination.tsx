import {
	type ReactElement,
	type RefObject,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import type { useScenes } from "../hooks/useScene";

type ScrollRef = RefObject<HTMLElement | null>;
const prefetchDistance = 600;

export function PageLoadFailure({
	scrollRef,
	retry,
	up = false,
}: {
	scrollRef: ScrollRef;
	retry: () => void;
	up?: boolean;
}): ReactElement | null {
	const [visible, setVisible] = useState(true);
	const request = useEffectEvent(retry);
	useEffect(() => {
		const scroll = scrollRef.current;
		if (!scroll) return;
		const timer = setTimeout(() => setVisible(false), 5000);
		const listeners = new AbortController();
		const options = { signal: listeners.signal, passive: true };
		const direction = up ? -1 : 1;
		let top = scroll.scrollTop;
		let touchY: number | undefined;

		const resume = () => {
			if (
				(up
					? scroll.scrollTop
					: scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop) >
				prefetchDistance
			)
				return;
			listeners.abort();
			request();
		};

		// At the bottom the scroll offset cannot change, but a wheel, swipe or key still can.
		scroll.addEventListener(
			"scroll",
			() => {
				if (direction * (scroll.scrollTop - top) > 0) resume();
				top = scroll.scrollTop;
			},
			options,
		);
		scroll.addEventListener(
			"wheel",
			(event) => {
				if (direction * event.deltaY > 0 && !event.ctrlKey) resume();
			},
			options,
		);
		scroll.addEventListener(
			"touchstart",
			(event) => {
				touchY =
					event.touches.length === 1 ? event.touches[0].clientY : undefined;
			},
			options,
		);
		scroll.addEventListener(
			"touchmove",
			(event) => {
				if (
					touchY !== undefined &&
					event.touches.length === 1 &&
					direction * (touchY - event.touches[0].clientY) > 10
				)
					resume();
			},
			options,
		);
		scroll.addEventListener(
			"keydown",
			(event) => {
				if (
					event.defaultPrevented ||
					event.repeat ||
					event.altKey ||
					event.metaKey ||
					event.ctrlKey
				)
					return;
				if (
					event.target instanceof Element &&
					event.target.closest("input,textarea,select,[contenteditable]")
				)
					return;
				if (
					(up
						? ["ArrowUp", "PageUp", "Home"]
						: ["ArrowDown", "PageDown", "End"]
					).includes(event.key) ||
					(event.key === " " &&
						event.shiftKey === up &&
						event.target === scroll)
				)
					resume();
			},
			options,
		);
		return () => {
			clearTimeout(timer);
			listeners.abort();
		};
	}, [scrollRef, up]);
	return visible ? (
		<div
			role="alert"
			className="pointer-events-none fixed bottom-6 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-lg border border-destructive/40 bg-popover px-4 py-3 text-sm text-popover-foreground shadow-lg"
		>
			Page failed to load. Scroll {up ? "up" : "down"} to retry.
		</div>
	) : null;
}

export function GalleryPagination({
	scrollRef,
	query,
	previousMarker,
}: {
	previousMarker?: ScrollRef;
	scrollRef: ScrollRef;
	query: ReturnType<typeof useScenes>["query"];
}): ReactElement | null {
	const marker = useRef<HTMLDivElement>(null);
	const {
		hasPreviousPage,
		fetchPreviousPage,
		hasNextPage,
		fetchNextPage,
		isError,
		fetchStatus,
	} = query;
	const idle = fetchStatus === "idle";
	useEffect(() => {
		if (isError || !idle) return;
		const top = previousMarker?.current;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					const fetch =
						entry.target === top ? fetchPreviousPage : fetchNextPage;
					void fetch({ cancelRefetch: false });
					break;
				}
			},
			{ root: scrollRef.current, rootMargin: `${prefetchDistance}px 0px` },
		);
		if (hasPreviousPage && top) observer.observe(top);
		if (hasNextPage && marker.current) observer.observe(marker.current);
		return () => observer.disconnect();
	}, [
		scrollRef,
		previousMarker,
		hasPreviousPage,
		fetchPreviousPage,
		hasNextPage,
		fetchNextPage,
		isError,
		idle,
	]);
	if (isError && idle)
		return (
			<PageLoadFailure
				up={query.isFetchPreviousPageError}
				key={query.errorUpdatedAt}
				scrollRef={scrollRef}
				retry={() => {
					if (query.isFetchPreviousPageError)
						void fetchPreviousPage({ cancelRefetch: false });
					else if (query.isFetchNextPageError)
						void fetchNextPage({ cancelRefetch: false });
					else void query.refetch({ cancelRefetch: false });
				}}
			/>
		);
	return hasNextPage ? (
		<div
			ref={marker}
			aria-live="polite"
			className="mt-6 h-6 text-center text-sm text-muted-foreground"
		>
			{query.isFetchingNextPage ? "Loading more…" : null}
		</div>
	) : null;
}
