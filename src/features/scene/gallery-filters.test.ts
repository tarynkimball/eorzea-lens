import { expect, test } from "vitest";
import { matchesRules, matchesValues, type Rule } from "./gallery-filters";

const location: Rule = {
	id: 1,
	field: "Location",
	operator: "is",
	value: "Thavnair",
};
const tag: Rule = { id: 2, field: "Tag", operator: "contains", value: "red" };
const photo = {
	location: {
		name: "Thavnair",
		region: "Ilsabard",
		expansion: "ENDWALKER" as const,
	},
	title: "",
	description: null,
	author: null,
	sceneType: "OVERWORLD" as const,
	server: null,
	tags: [],
};
test("all completed rules must match", () => {
	const red = { ...photo, tags: [{ tag: { name: "Red sky" } }] };
	expect(matchesRules(red, [location, tag])).toBe(true);
	expect(matchesRules(photo, [location, tag])).toBe(false);
	expect(
		matchesRules(
			{
				...red,
				location: {
					name: "Elpis",
					region: "The World Unsundered",
					expansion: "ENDWALKER",
				},
			},
			[location, tag],
		),
	).toBe(false);
	expect(matchesRules(photo, [location, { ...tag, value: "  " }])).toBe(true);
	expect(matchesRules(photo, [])).toBe(true);
});
test("negative rules exclude any matching tag and include untagged scenes", () => {
	const values = ["Blue", "Red sky"];
	expect(matchesValues(values, "does not contain", "RED")).toBe(false);
	expect(matchesValues(values, "is not", "red")).toBe(true);
	expect(matchesValues(values, "is not", "blue")).toBe(false);
	expect(matchesValues([], "does not contain", "red")).toBe(true);
	expect(matchesValues([], "is", "red")).toBe(false);
});

test("tag modes distinguish partial matches from all and none", () => {
	const scenes = [
		photo,
		{ ...photo, tags: [{ tag: { name: "red" } }] },
		{ ...photo, tags: [{ tag: { name: "red" } }, { tag: { name: "sky" } }] },
	];
	const filter = { id: -1, field: "Tags", values: ["red", "sky"] } as const;
	const results = (operator: import("./gallery-filters").TagRule["operator"]) =>
		scenes.map((scene) =>
			matchesRules(scene, [
				{ ...filter, values: [...filter.values], operator },
			]),
		);
	expect(results("include all of")).toEqual([false, false, true]);
	expect(results("include any of")).toEqual([false, true, true]);
	expect(results("exclude if any of")).toEqual([true, false, false]);
	expect(results("exclude if all")).toEqual([true, true, false]);
});

test("server geography and zone geography filter independently", () => {
	const studio = {
		...photo,
		sceneType: "PHOTO_STUDIO" as const,
		server: { name: "Malboro", region: "NA" as const, dataCenter: "Crystal" },
	};
	const rules: Rule[] = [
		{ id: 1, field: "Region", operator: "is", value: "NA" },
		{ id: 2, field: "Data center", operator: "is", value: "Crystal" },
		{ id: 3, field: "Zone region", operator: "is", value: "Ilsabard" },
		{ id: 4, field: "Expansion", operator: "is", value: "Endwalker" },
	];
	expect(matchesRules(studio, rules)).toBe(true);
	expect(matchesRules(photo, rules)).toBe(false);
	expect(
		matchesRules(
			{ ...studio, server: { ...studio.server, dataCenter: "Aether" } },
			rules,
		),
	).toBe(false);
	expect(
		matchesRules(photo, [{ ...location, operator: "contains", value: "EW" }]),
	).toBe(true);
});
