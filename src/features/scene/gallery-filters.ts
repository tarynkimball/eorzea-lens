import type { World } from "./server-groups";
import type { Zone } from "./zones";

export type GalleryChoices = {
	locations: Zone[];
	servers: World[];
	authors: string[];
	tags: string[];
	sceneTypes: string[];
};
export const fields = [
	"Location",
	"Zone region",
	"Expansion",
	"Tag",
	"Title",
	"Description",
	"Author",
	"Scene type",
	"Server",
	"Data center",
	"Region",
] as const;
export const operators = [
	"is",
	"is not",
	"contains",
	"does not contain",
] as const;
type Field = (typeof fields)[number];
export type TextRule = {
	id: number;
	field: Field;
	operator: (typeof operators)[number];
	value: string;
};

export const tagOperators = [
	"include all of",
	"include any of",
	"exclude if any of",
	"exclude if all",
] as const;
export type TagRule = {
	id: number;
	field: "Tags";
	operator: (typeof tagOperators)[number];
	values: string[];
};
export type Rule = TextRule | TagRule;

export const nextRuleId = (rules: Rule[]): number =>
	rules.reduce((max, r) => Math.max(max, r.id), 0) + 1;

export const toggleTagRule = (rules: Rule[], name: string): Rule[] => {
	const current = rules.find((rule) => rule.field === "Tags");
	if (!current)
		return [
			...rules,
			{ id: -1, field: "Tags", operator: "include all of", values: [name] },
		];
	const values = current.values.includes(name)
		? current.values.filter((v) => v !== name)
		: [...current.values, name];
	return values.length
		? rules.map((rule) => (rule === current ? { ...current, values } : rule))
		: rules.filter((rule) => rule !== current);
};
