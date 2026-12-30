import { useVirtualizer } from "@tanstack/react-virtual";
import {
	type ComponentProps,
	memo,
	type ReactElement,
	type RefObject,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import type { SceneWithRelations } from "../types/scene";
import { PhotoCard } from "./photo-card";

const SceneCard = memo(PhotoCard);
const gap = 20;

type GridProps = Omit<ComponentProps<typeof PhotoCard>, "scene"> & {
	pages: { scenes: SceneWithRelations[] }[];
	scrollRef: RefObject<HTMLElement | null>;
	toolbarRef: RefObject<HTMLDivElement | null>;
};

export function GalleryGrid({
	pages,
	scrollRef,
	toolbarRef,
	...cardProps
}: GridProps): ReactElement {
	const gridRef = useRef<HTMLDivElement>(null);
	const [{ columns, margin, width }, setLayout] = useState({
		columns: 1,
		margin: 0,
		width: 0,
	});

	// The filter bar scrolls with the cards and changes height as rules wrap.
	useEffect(() => {
		const grid = gridRef.current;
		const toolbar = toolbarRef.current;
		const scroll = scrollRef.current;
		if (!grid || !toolbar || !scroll) return;
		const measure = () => {
			const columns =
				Number(getComputedStyle(grid).getPropertyValue("--columns")) || 1;
			const margin = grid.offsetTop;
			const width = grid.clientWidth;
			setLayout((old) =>
				old.columns === columns && old.margin === margin && old.width === width
					? old
					: { columns, margin, width },
			);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(toolbar);
		observer.observe(scroll);
		return () => observer.disconnect();
	}, [scrollRef, toolbarRef]);

	// Partial upload pages start a fresh row so visible cards keep their row keys.
	const groups = useMemo(
		() =>
			pages.flatMap(({ scenes }) => {
				const result: SceneWithRelations[][] = [];
				for (let i = 0; i < scenes.length; i += columns)
					result.push(scenes.slice(i, i + columns));
				return result;
			}),
		[pages, columns],
	);
	const rowKey = useCallback((index: number) => groups[index][0].id, [groups]);
	const cardWidth = (width - (columns - 1) * gap) / columns;
	useLayoutEffect(() => {
		scrollRef.current?.scrollTo({ top: 0 });
	}, [scrollRef]);
	const rows = useVirtualizer({
		anchorTo: "end",
		count: groups.length,
		getScrollElement: () => scrollRef.current,
		getItemKey: rowKey,
		estimateSize: () => (cardWidth * 10) / 16 + 200,
		scrollMargin: margin,
		gap,
		overscan: 1,
		directDomUpdates: true,
	});

	useLayoutEffect(() => {
		if (cardWidth > 0) rows.measure();
	}, [rows, cardWidth]);
	return (
		<div
			ref={gridRef}
			className="relative [--columns:1] sm:[--columns:2] lg:[--columns:3] xl:[--columns:4]"
		>
			<div ref={rows.containerRef}>
				{rows.getVirtualItems().map((row) => {
					return (
						<div
							key={row.key}
							ref={rows.measureElement}
							data-index={row.index}
							className="absolute top-0 left-0 grid w-full"
							style={{
								columnGap: gap,
								gridTemplateColumns: `repeat(${columns},minmax(0,1fr))`,
							}}
						>
							{groups[row.index].map((scene) => (
								<SceneCard key={scene.id} scene={scene} {...cardProps} />
							))}
						</div>
					);
				})}
			</div>
		</div>
	);
}
