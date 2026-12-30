import {
	InfiniteQueryObserver,
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query";
import { useRef } from "react";
import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { scenesQueryOptions, useScenes } from "../hooks/useScene";
import { getScenesFn } from "../server/scenes.function";
import { GalleryPagination } from "./gallery-pagination";

vi.mock("../server/scenes.function", () => ({
	getScenesFn: vi.fn(),
	getGallerySummaryFn: async () => ({ total: 25, newestId: null }),
	getGalleryChoicesFn: vi.fn(),
}));
const cursor = { id: "last", createdAt: "2026-12-01T00:00:00.000Z" };
const initial = {
	summary: { total: 25, newestId: null },
	page: { scenes: [], previousCursor: null, nextCursor: cursor },
	choices: {
		locations: [],
		tags: [],
		authors: [],
		servers: [],
		sceneTypes: [],
	},
};
function Gallery({ search }: { search: string }) {
	const scrollRef = useRef<HTMLElement>(null);
	const { query } = useScenes(search, [], initial);
	return (
		<main ref={scrollRef}>
			<p>Pages: {query.data?.pages.length ?? 0}</p>
			<GalleryPagination scrollRef={scrollRef} query={query} />
		</main>
	);
}

test.each(["", "mist"])(
	"a failed page waits for a downward gesture before retrying (search '%s')",
	async (search) => {
		const getPage = vi.mocked(getScenesFn).mockReset();
		const client = new QueryClient();
		const response = { scenes: [], nextCursor: null, previousCursor: null };
		const failure = new AbortController();
		const pending = new Promise<never>((_, reject) => {
			failure.signal.addEventListener("abort", () =>
				reject(new Error("Failed request")),
			);
		});
		getPage.mockReturnValueOnce(pending).mockResolvedValueOnce(response);
		await render(
			<QueryClientProvider client={client}>
				<Gallery search={search} />
			</QueryClientProvider>,
		);
		const main = page.getByRole("main").element();
		const toast = page.getByRole("alert");
		await expect.poll(() => getPage.mock.calls.length).toBe(1);
		await expect.element(toast).not.toBeInTheDocument();
		failure.abort();
		await expect
			.element(toast)
			.toHaveTextContent("Page failed to load. Scroll down to retry.");
		await expect.element(page.getByRole("button")).not.toBeInTheDocument();
		await client.invalidateQueries();
		main.dispatchEvent(new WheelEvent("wheel", { deltaY: -50 }));
		await new Promise((resolve) => requestAnimationFrame(resolve));
		expect(getPage).toHaveBeenCalledTimes(1);
		main.dispatchEvent(new WheelEvent("wheel", { deltaY: 50 }));
		main.dispatchEvent(new WheelEvent("wheel", { deltaY: 50 }));
		await expect
			.element(page.getByText(search ? "Pages: 1" : "Pages: 2"))
			.toBeVisible();
		await expect.element(toast).not.toBeInTheDocument();
		expect(getPage).toHaveBeenCalledTimes(2);
		for (const [request] of getPage.mock.calls)
			expect(request.data).toEqual({
				search,
				rules: [],
				cursor: search ? null : cursor,
			});
	},
);

test("a 10,000-scene traversal retains ten pages and recovers evicted pages", async () => {
	const client = new QueryClient();
	const size = 24,
		total = 10000;
	const at = (index: number) => ({ ...cursor, id: String(index) });
	vi.mocked(getScenesFn)
		.mockReset()
		.mockImplementation(async ({ data }) => {
			const start = data.cursor
				? Number(data.cursor.id) + (data.cursor.newer ? -size : 1)
				: 0;
			return {
				scenes: [],
				previousCursor: start ? { ...at(start), newer: true } : null,
				nextCursor: start + size < total ? at(start + size - 1) : null,
			};
		});
	const observer = new InfiniteQueryObserver(client, scenesQueryOptions());
	await observer.refetch();
	let result = observer.getCurrentResult();
	let pages = 1;
	while (result.hasNextPage) {
		result = await observer.fetchNextPage();
		expect(result.data?.pages.length).toBe(Math.min(++pages, 10));
	}
	expect(pages).toBe(Math.ceil(total / size));
	while (result.hasPreviousPage) {
		result = await observer.fetchPreviousPage();
		expect(result.data?.pages.length).toBe(10);
		pages--;
	}
	expect(pages).toBe(10);
	expect(result.data?.pages[0].nextCursor?.id).toBe("23");
	client.clear();
});
