import { useState } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import type { Rule } from "../gallery-filters";
import { GalleryFilters } from "./gallery-filters";

function Gallery() {
	const [rules, setRules] = useState<Rule[]>([]);
	return (
		<GalleryFilters
			rules={rules}
			onChange={setRules}
			scenes={[
				{
					title: "Sea",
					location: {
						name: "Thavnair",
						region: "Ilsabard",
						expansion: "ENDWALKER" as const,
					},
					tags: [{ tag: { name: "blue" } }, { tag: { name: "sky" } }],
					sceneType: "OVERWORLD",
					description: null,
					author: null,
					server: null,
				},
			]}
		/>
	);
}
test("hovering previews choices and checked tags share one pill", async () => {
	await page.viewport(1024, 768);
	await render(<Gallery />);
	const open = page.getByRole("button", { name: "Add filter", exact: true });
	await open.click();
	await page.getByRole("button", { name: "Location" }).hover();
	await expect.element(page.getByText("Thavnair")).toBeVisible();
	await userEvent.keyboard("{Escape}");
	await expect
		.element(page.getByRole("region", { name: "Gallery filters" }))
		.not.toBeInTheDocument();
	await open.click();
	await page.getByRole("button", { name: "Tags", exact: true }).hover();
	for (const name of ["blue", "sky"])
		await page.getByRole("checkbox", { name }).click();
	await userEvent.keyboard("{Escape}");
	await page.getByText("2 tags").click();
	await page.getByRole("checkbox", { name: "blue" }).click();
	await page.getByRole("checkbox", { name: "sky" }).click();
	await expect
		.element(page.getByRole("region", { name: "Gallery filters" }))
		.not.toBeInTheDocument();
});

test("narrow screens can open the tag picker by tapping", async () => {
	await page.viewport(390, 800);
	await render(<Gallery />);
	await page.getByRole("button", { name: "Add filter" }).click();
	await page.getByRole("button", { name: "Tags", exact: true }).click();
	await expect
		.element(page.getByRole("checkbox", { name: "No tags" }))
		.toBeVisible();
});

test("filter fields stay fixed while operators and values remain editable", async () => {
	await page.viewport(1024, 768);
	await render(<Gallery />);
	await page.getByRole("button", { name: "Add filter" }).click();
	await page.getByRole("button", { name: "Location" }).click();
	await page.getByText("Thavnair").click();
	const bar = page.getByRole("region", { name: "Gallery filters" });
	await bar.getByText("Location").click();
	await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
	await bar.getByRole("button", { name: /Operator for/ }).click();
	await page.getByRole("button", { name: "is not", exact: true }).click();
	await bar.getByRole("button", { name: /Value for/ }).click();
	await expect
		.element(page.getByRole("dialog", { name: "Edit Location" }))
		.toBeVisible();
});

test.each(["Title", "Description"])(
	"%s only applies submitted text",
	async (field) => {
		await page.viewport(1024, 768);
		await render(<Gallery />);
		await page.getByRole("button", { name: "Add filter" }).click();
		await page.getByRole("button", { name: field, exact: true }).hover();
		await page
			.getByRole("button", { name: `Filter by ${field.toLowerCase()}…` })
			.click();
		const input = page.getByRole("textbox", { name: field });
		await expect.element(input).toHaveFocus();
		await input.fill(" sea ");
		await expect
			.element(page.getByRole("region", { name: "Gallery filters" }))
			.not.toBeInTheDocument();
		await page.getByRole("button", { name: "Apply" }).click();
		const value = page.getByRole("button", { name: "Value for filter 1: sea" });
		await value.click();
		await input.fill("other");
		await page.getByRole("button", { name: "Cancel" }).click();
		await expect.element(value).toBeVisible();
	},
);

test("server regions are available even without studio scenes", async () => {
	await page.viewport(1024, 768);
	await render(<Gallery />);
	await page.getByRole("button", { name: "Add filter" }).click();
	await page.getByRole("button", { name: "Region", exact: true }).click();
	for (const name of ["NA", "EU", "OCE", "JP"])
		await expect
			.element(page.getByRole("button", { name, exact: true }))
			.toBeVisible();
});
