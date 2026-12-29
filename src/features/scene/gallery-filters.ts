import type { World } from "./server-groups";
import type { SceneWithRelations } from "./types/scene";
import { expansions, type Zone, zoneTerms } from "./zones";

export type FilterScene = Pick<
	SceneWithRelations,
	"title" | "description" | "author" | "sceneType"
> & {
	location: Zone;
	tags: { tag: { name: string } }[];
	server: World | null;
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

export const fieldValues = (scene: FilterScene, field: Field): string[] => {
	switch (field) {
		case "Location":
			return [scene.location.name];
		case "Tag":
			return scene.tags.map(({ tag }) => tag.name);
		case "Title":
			return [scene.title];
		case "Description":
			return scene.description ? [scene.description] : [];
		case "Author":
			return scene.author ? [scene.author] : [];
		case "Scene type":
			return [
				scene.sceneType === "PHOTO_STUDIO" ? "Photo studio" : "Overworld",
			];
		case "Zone region":
			return [scene.location.region];
		case "Expansion":
			return [expansions[scene.location.expansion][0]];
		case "Region":
			return scene.server ? [scene.server.region] : [];
		case "Data center":
			return scene.server ? [scene.server.dataCenter] : [];
		case "Server":
			return scene.server ? [scene.server.name] : [];
	}
};

export const matchesValues = (
	values: string[],
	operator: TextRule["operator"],
	value: string,
): boolean => {
	const term = value.trim().toLowerCase();
	const exact = operator === "is" || operator === "is not";
	const found = values.some((v) =>
		exact ? v.trim().toLowerCase() === term : v.toLowerCase().includes(term),
	);
	return operator === "is not" || operator === "does not contain"
		? !found
		: found;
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

export const matchesRules = (scene: FilterScene, rules: Rule[]): boolean =>
	rules.every((rule) => {
		if (rule.field !== "Tags")
			return (
				!rule.value.trim() ||
				matchesValues(
					rule.field === "Location" && rule.operator.includes("contain")
						? zoneTerms(scene.location)
						: fieldValues(scene, rule.field),
					rule.operator,
					rule.value,
				)
			);
		const tags = fieldValues(scene, "Tag");
		const has = (value: string) =>
			value === "" ? tags.length === 0 : tags.includes(value);
		switch (rule.operator) {
			case "include all of":
				return rule.values.every(has);
			case "include any of":
				return rule.values.some(has);
			case "exclude if any of":
				return !rule.values.some(has);
			default:
				return !rule.values.every(has);
		}
	});
