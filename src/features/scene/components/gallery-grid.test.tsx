import { useRef, useState } from "react";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { SceneWithRelations } from "../types/scene";
import { GalleryGrid } from "./gallery-grid";
import "@/styles.css";

const createdAt = new Date(0);
const scenes = Array.from({ length: 301 }, (_, index): SceneWithRelations => {
	const id = String(index);
	return {
		id,
		title: `Scene ${id}`,
		createdAt,
		updatedAt: createdAt,
		description: index % 2 ? "A longer caption with some extra detail." : null,
		author: null,
		credit: null,
		addressText: null,
		locationKey: null,
		locationKind: null,
		mapId: null,
		x: null,
		y: null,
		sceneType: "OVERWORLD",
		serverId: null,
		server: null,
		locationId: 1,
		location: {
			id: 1,
			name: "Thavnair",
			region: "Ilsabard",
			category: "ZONE",
			expansion: "ENDWALKER",
		},
		tags: [],
		images: [
			{
				id,
				sceneId: id,
				key: id,
				url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
				thumbUrl: null,
				mimeType: "image/svg+xml",
				altText: null,
				size: 1,
				order: 0,
				createdAt,
			},
		],
	};
});

function Gallery({ onOpen }: { onOpen: (scene: SceneWithRelations) => void }) {
	const scrollRef = useRef<HTMLElement>(null);
	const toolbarRef = useRef<HTMLDivElement>(null);
	const [items, setItems] = useState(() => scenes.slice(0, 24));
	const [upload, setUpload] = useState(false);
	return (
		<>
			<button type="button" onClick={() => setUpload(true)}>
				Upload
			</button>
			<button type="button" onClick={() => setItems(scenes)}>
				Append
			</button>
			<button type="button" onClick={() => setItems(scenes.slice(0, 100))}>
				Filter
			</button>
			<main
				ref={scrollRef}
				style={{ position: "relative", height: 550, overflowY: "auto" }}
			>
				<div ref={toolbarRef} style={{ height: 60 }} />
				<GalleryGrid
					key={items.length === 100 ? "filtered" : "all"}
					scrollRef={scrollRef}
					toolbarRef={toolbarRef}
					pages={
						upload
							? [{ scenes: [scenes[300]] }, { scenes: items }]
							: [{ scenes: items }]
					}
					onOpen={onOpen}
					activeTags={[]}
					onTagClick={vi.fn()}
				/>
			</main>
		</>
	);
}

test("only nearby rows mount, reflow on resize and reset on filtering", async () => {
	await page.viewport(1400, 800);
	const onOpen = vi.fn();
	await render(<Gallery onOpen={onOpen} />);
	const main = page.getByRole("main").element();
	const firstRow = () =>
		main.querySelector('[data-index="0"]')?.childElementCount;
	await expect.poll(firstRow).toBe(4);
	await page.viewport(390, 800);
	await expect.poll(firstRow).toBe(1);
	main.scrollTop = main.scrollHeight;
	await expect
		.element(page.getByRole("button", { name: "View Scene 23", exact: true }))
		.toBeInTheDocument();
	const height = main.scrollHeight;
	await page.getByRole("button", { name: "Append" }).click();
	await expect.poll(() => main.scrollHeight).toBeGreaterThan(height);
	expect(main.scrollTop).toBeGreaterThan(1000);
	main.scrollTop = main.scrollHeight;
	const last = page.getByRole("button", {
		name: "View Scene 300",
		exact: true,
	});
	await expect.element(last).toBeInTheDocument();
	expect(firstRow()).toBeUndefined();
	expect(main.querySelectorAll("h2").length).toBeLessThan(10);
	await last.click();
	expect(onOpen).toHaveBeenCalledWith(scenes[300]);
	await page.getByRole("button", { name: "Filter" }).click();
	await expect.poll(() => main.scrollTop).toBe(0);
	await expect.poll(firstRow).toBe(1);
	await expect.element(last).not.toBeInTheDocument();
});

test("a matching upload above the current page preserves the visible row", async () => {
	await page.viewport(1400, 800);
	await render(<Gallery onOpen={vi.fn()} />);
	const main = page.getByRole("main").element();
	await expect
		.poll(() => main.querySelector('[data-index="0"]')?.childElementCount)
		.toBe(4);
	main.scrollTop = 350;
	const card = page.getByRole("button", { name: "View Scene 4", exact: true });
	await expect.element(card).toBeVisible();
	const top = card.element().getBoundingClientRect().top;
	await page.getByRole("button", { name: "Upload" }).click();
	await expect.poll(() => main.scrollTop).toBeGreaterThan(500);
	expect(
		Math.abs(card.element().getBoundingClientRect().top - top),
	).toBeLessThan(1);
	main.scrollTop = 0;
	await expect
		.element(page.getByRole("button", { name: "View Scene 300", exact: true }))
		.toBeVisible();
});
