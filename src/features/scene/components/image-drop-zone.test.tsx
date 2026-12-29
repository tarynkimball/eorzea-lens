import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { ImageDropzone } from "./image-drop-zone";

async function setup(imagePreview?: string) {
	const selected = vi.fn<(files: File[]) => void>();
	const screen = await render(
		<ImageDropzone onFilesSelected={selected} imagePreview={imagePreview} />,
	);
	const zone = screen.getByRole("region", {
		name: "Screenshot attachments",
	});
	return { screen, zone, selected };
}

test.each(["browse", "drop"])(
	"%s passes both files in order once",
	async (method) => {
		const { zone, selected } = await setup();
		const files = ["b.png", "a.png"].map(
			(name) => new File(["image"], name, { type: "image/png" }),
		);
		if (method === "browse") {
			const input = zone.element().querySelector("input[type=file]");
			if (!input) throw new Error("Missing file input");
			await userEvent.upload(input, files);
		} else {
			const dataTransfer = new DataTransfer();
			for (const file of files) dataTransfer.items.add(file);
			zone
				.element()
				.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer }));
		}
		expect(selected).toHaveBeenCalledTimes(1);
		expect(Array.from(selected.mock.calls[0][0], (file) => file.name)).toEqual([
			"b.png",
			"a.png",
		]);
	},
);

test("empty drops leave the upload prompt in place", async () => {
	const { zone, selected } = await setup();
	zone.element().dispatchEvent(
		new DragEvent("drop", {
			bubbles: true,
			dataTransfer: new DataTransfer(),
		}),
	);
	expect(selected).not.toHaveBeenCalled();
	expect(zone.element().textContent).toContain(
		"Drop screenshots here or paste an image",
	);
});

test("a supplied preview replaces the upload prompt", async () => {
	const { screen, zone } = await setup(
		"data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
	);
	await expect
		.element(screen.getByRole("img", { name: "Preview" }))
		.toBeVisible();
	expect(zone.element().textContent).not.toContain(
		"Drop screenshots here or paste an image",
	);
});
