import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import {
	createScene,
	getLocationsFn,
	getServersFn,
	presignImageUpload,
} from "../server/scenes.function";
import { NewSceneDialog } from "./new-scene-dialog";

vi.mock("../server/scenes.function", () => ({
	getLocationsFn: vi.fn(async () => [
		{
			id: 1,
			name: "Elpis",
			region: "The World Unsundered",
			expansion: "ENDWALKER",
			category: "ZONE",
		},
		{
			id: 2,
			name: "Thavnair",
			region: "Ilsabard",
			expansion: "ENDWALKER",
			category: "ZONE",
		},
		{
			id: 3,
			name: "The Tempest",
			region: "Norvrandt",
			expansion: "SHADOWBRINGERS",
			category: "ZONE",
		},
	]),
	getTagNamesFn: async () => ["purple", "blossoms", "forest"],
	getServersFn: vi.fn(async () => [
		{ id: 1, name: "Malboro", dataCenter: "Crystal", region: "NA" },
		{ id: 2, name: "Balmung", dataCenter: "Crystal", region: "NA" },
		{ id: 3, name: "Cactuar", dataCenter: "Aether", region: "NA" },
		{ id: 4, name: "Masamune", dataCenter: "Mana", region: "JP" },
	]),
	getScenesFn: vi.fn(),
	getGalleryChoicesFn: vi.fn(),
	presignImageUpload: vi.fn(),
	createScene: vi.fn(),
}));

const renderUpload = async () => {
	await render(
		<QueryClientProvider client={new QueryClient()}>
			<NewSceneDialog />
		</QueryClientProvider>,
	);
	return page.getByRole("button", { name: "Upload", exact: true });
};

const openUpload = async () => {
	const upload = await renderUpload();
	await upload.click();
	return upload;
};
test("empty submissions show validation feedback before uploading", async () => {
	await openUpload();
	await page.getByRole("button", { name: "Add Scene" }).click();
	await expect
		.element(page.getByRole("alert"))
		.toHaveTextContent("Select at least one image");
	await expect.element(page.getByLabelText("Browse files")).toHaveFocus();
	expect(presignImageUpload).not.toHaveBeenCalled();
	expect(createScene).not.toHaveBeenCalled();
});

test("studio servers filter by region, data center and name before keyboard selection", async () => {
	await openUpload();
	await page.getByLabelText("Scene Type").selectOptions("PHOTO_STUDIO");
	const input = page.getByPlaceholder(/Search server/);
	await input.click();
	await expect.element(page.getByText("NA · Aether")).toBeVisible();
	const options = page.getByRole("listbox").getByRole("option");
	for (const [term, count] of [
		["na", 3],
		["Crystal", 2],
		["malboro", 1],
	] as const) {
		await input.fill(term);
		await expect.poll(() => options.all().length).toBe(count);
	}
	await userEvent.keyboard("{ArrowDown}{Enter}");
	await expect.element(input).toHaveValue("Malboro · Crystal · NA");
});

test("Tab commits a tag without trapping focus and Escape returns to Upload", async () => {
	const upload = await openUpload();
	await expect
		.element(page.getByRole("dialog", { name: "Upload Screenshot" }))
		.toBeVisible();
	const tags = page.getByLabelText("Tags");
	await tags.fill("landscape");
	await userEvent.tab();
	await expect
		.element(page.getByRole("button", { name: "Add Scene" }))
		.toHaveFocus();
	await expect
		.element(page.getByRole("button", { name: "Remove landscape" }))
		.toBeVisible();
	await userEvent.tab({ shift: true });
	await expect.element(tags).toHaveFocus();
	await userEvent.keyboard("{Escape}");
	await expect.element(upload).toHaveFocus();
});

test("adds single and multiple screenshots in order and removes individual previews", async () => {
	await openUpload();
	const input = document.querySelector<HTMLInputElement>("#images");
	if (!input) throw new Error("Missing file picker");
	const image = (name: string) =>
		new File(
			['<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'],
			name,
			{ type: "image/svg+xml" },
		);
	const names = () =>
		Array.from(
			document.querySelectorAll<HTMLImageElement>(
				'ul[aria-label="Selected screenshots"] img',
			),
			(img) => img.alt,
		);
	await userEvent.upload(input, image("first.svg"));
	expect(names()).toEqual(["Preview of first.svg"]);
	await userEvent.upload(input, [image("second.svg"), image("third.svg")]);
	expect(names()).toEqual([
		"Preview of first.svg",
		"Preview of second.svg",
		"Preview of third.svg",
	]);
	await Promise.all(
		Array.from(
			document.querySelectorAll<HTMLImageElement>(
				'ul[aria-label="Selected screenshots"] img',
			),
			(img) => img.decode(),
		),
	);
	const thumbnails = page
		.getByRole("list", { name: "Selected screenshots" })
		.getByRole("listitem");
	await userEvent.dragAndDrop(thumbnails.nth(2), thumbnails.first());
	expect(names()).toEqual([
		"Preview of third.svg",
		"Preview of first.svg",
		"Preview of second.svg",
	]);
	expect(thumbnails.first().element().textContent).toContain("Cover");
	await page.getByRole("button", { name: "Move third.svg later" }).click();
	expect(names()).toEqual([
		"Preview of first.svg",
		"Preview of third.svg",
		"Preview of second.svg",
	]);
	await page.getByRole("button", { name: "Remove second.svg" }).click();
	expect(names()).toEqual(["Preview of first.svg", "Preview of third.svg"]);
});

test("pasting a screenshot adds a preview without opening the file picker", async () => {
	await openUpload();
	const picker = page.getByLabelText("Browse files").element();
	const click = vi.fn((event: Event) => event.preventDefault());
	picker.addEventListener("click", click);
	await page.getByText("Drop screenshots here or paste an image").click();
	const clipboardData = new DataTransfer();
	clipboardData.items.add(
		new File(["image"], "pasted.png", { type: "image/png" }),
	);
	page
		.getByLabelText(/Title/)
		.element()
		.dispatchEvent(
			new ClipboardEvent("paste", { bubbles: true, clipboardData }),
		);
	await expect
		.element(page.getByRole("img", { name: "Preview of pasted.png" }))
		.toBeVisible();
	expect(click).not.toHaveBeenCalled();
});

test("location search keeps focus while replacing a selection one letter at a time", async () => {
	await openUpload();
	const zone = page.getByPlaceholder("Select a zone");
	await zone.click();
	await userEvent.keyboard("elp{ArrowDown}{Enter}");
	await expect.element(zone).toHaveValue("Elpis");
	const field = zone.element();
	if (!(field instanceof HTMLInputElement))
		throw new Error("Missing location input");
	field.select();
	await userEvent.keyboard("t");
	await expect
		.element(page.getByRole("option", { name: "The Tempest" }))
		.toBeVisible();
	await expect.element(zone).toHaveFocus();
	await userEvent.keyboard("hav");
	await expect.element(zone).toHaveValue("thav");
	await expect
		.element(page.getByRole("option", { name: "Thavnair" }))
		.toBeVisible();
	await userEvent.keyboard("{ArrowDown}{Enter}");
	await expect.element(zone).toHaveValue("Thavnair");
});

test("closing suggestions leaves the upload dialog usable and dismissible", async () => {
	const upload = await openUpload();
	const zone = page.getByPlaceholder("Select a zone");
	await zone.click();
	await userEvent.keyboard("t");
	const toggle = document.querySelector<HTMLButtonElement>(
		'[data-slot="combobox-trigger"]',
	);
	if (!toggle) throw new Error("Missing dropdown toggle");
	await userEvent.click(toggle);
	await expect.element(zone).toHaveAttribute("aria-expanded", "false");
	await userEvent.keyboard("hav");
	await expect.element(zone).toHaveValue("thav");
	await expect.element(zone).toHaveAttribute("aria-expanded", "true");
	await userEvent.keyboard("{Escape}");
	await expect.element(zone).toHaveAttribute("aria-expanded", "false");
	await expect.element(zone).toHaveFocus();
	await userEvent.keyboard("{Escape}");
	await expect.element(upload).toHaveFocus();
});

test("opening all location groups with the arrow before filtering keeps the dialog responsive", async () => {
	await openUpload();
	const zone = page.getByPlaceholder("Select a zone");
	await zone.click();
	await page.getByRole("button", { name: "Open suggestions" }).click();
	await expect
		.element(page.getByRole("option", { name: "Elpis" }))
		.toBeVisible();
	await userEvent.keyboard("t");
	await expect
		.element(page.getByRole("option", { name: "The Tempest" }))
		.toBeVisible();
	await userEvent.keyboard("hav");
	await expect.element(zone).toHaveValue("thav");
	await page.getByRole("option", { name: "Thavnair" }).click();
	await expect.element(zone).toHaveValue("Thavnair");
	await page.getByRole("button", { name: "Close", exact: true }).click();
	await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
});

test("tags support pointer and keyboard suggestions alongside custom values", async () => {
	await openUpload();
	const input = page.getByLabelText("Tags");
	await input.fill("URP");
	await page.getByRole("option", { name: "purple" }).click();
	await expect.element(input).toHaveFocus();
	await input.fill("pur");
	await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
	await userEvent.keyboard("{Enter}blo{ArrowDown}{Enter}");
	for (const name of ["purple", "pur", "blossoms"]) {
		await expect
			.element(
				page.getByRole("button", { name: `Remove ${name}`, exact: true }),
			)
			.toBeVisible();
	}
});

test("empty Backspace selects the final tag before removing it", async () => {
	await openUpload();
	const input = page.getByLabelText("Tags");
	await input.click();
	await userEvent.keyboard("sky,sea,x{Backspace}");
	const last = page.getByRole("button", { name: "Remove sea" });
	const chip = last.element().parentElement;
	expect(chip?.getAttribute("data-selected")).toBe("false");
	await userEvent.keyboard("{Backspace>3/}");
	expect(chip?.getAttribute("data-selected")).toBe("true");
	await userEvent.keyboard("{Backspace}");
	await expect.element(last).not.toBeInTheDocument();
	await expect
		.element(page.getByRole("button", { name: "Remove sky" }))
		.toBeVisible();
	await expect.element(input).toHaveFocus();
});

test("zone suggestions group by region and match expansion names and abbreviations", async () => {
	await openUpload();
	const zone = page.getByPlaceholder("Select a zone");
	await zone.click();
	await zone.fill("Endwalker");
	await expect.element(page.getByText("Ilsabard")).toBeVisible();
	await expect.element(page.getByText("The World Unsundered")).toBeVisible();
	await zone.fill("ShB");
	await expect.element(page.getByText("Norvrandt")).toBeVisible();
	await userEvent.keyboard("{ArrowDown}{Enter}");
	await expect.element(zone).toHaveValue("The Tempest");
});

test("upload loads picker data on demand and keeps a dismissed draft", async () => {
	vi.mocked(getLocationsFn).mockClear();
	vi.mocked(getServersFn).mockClear();
	const upload = await renderUpload();
	expect(getLocationsFn).not.toHaveBeenCalled();
	expect(getServersFn).not.toHaveBeenCalled();
	await upload.click();
	const title = page.getByLabelText(/Title/i);
	await title.fill("Moonlit garden");
	expect(getLocationsFn).toHaveBeenCalledTimes(1);
	expect(getServersFn).not.toHaveBeenCalled();
	await userEvent.keyboard("{Escape}");
	await upload.click();
	await expect.element(title).toHaveValue("Moonlit garden");
	await page.getByLabelText("Scene Type").selectOptions("PHOTO_STUDIO");
	await expect.poll(() => vi.mocked(getServersFn).mock.calls.length).toBe(1);
	expect(getLocationsFn).toHaveBeenCalledTimes(1);
});
