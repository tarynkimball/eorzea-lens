import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { fields, operators, type Rule, tagOperators } from "../gallery-filters";
import { expansions } from "../zones";

export const pageSize = 24;
const text = z.string().max(1000);
export const galleryFilters = z.object({
	search: text.trim(),
	rules: z
		.array(
			z.union([
				z.object({
					id: z.int(),
					field: z.enum(fields),
					operator: z.enum(operators),
					value: text,
				}),
				z.object({
					id: z.int(),
					field: z.literal("Tags"),
					operator: z.enum(tagOperators),
					values: z.array(text).min(1).max(100),
				}),
			]),
		)
		.max(32),
});
export const galleryInput = galleryFilters.extend({
	cursor: z
		.object({
			newer: z.boolean().optional(),
			id: z.string().min(1).max(128),
			createdAt: z.iso.datetime(),
		})
		.nullable(),
});
export type GalleryInput = z.infer<typeof galleryInput>;

const sql = Prisma.sql;
const expansionLabel = (i: 0 | 1) =>
	sql`CASE l.expansion::text ${Prisma.join(
		Object.entries(expansions).map(
			([key, labels]) => sql`WHEN ${key} THEN ${labels[i]}`,
		),
		" ",
	)} END`;
const columns = {
	Title: sql`s.title`,
	Description: sql`s.description`,
	Author: sql`s.author`,
	Location: sql`l.name`,
	"Zone region": sql`l.region`,
	Expansion: expansionLabel(0),
	Server: sql`w.name`,
	Region: sql`w.region::text`,
	"Data center": sql`w."dataCenter"`,
	"Scene type": sql`CASE WHEN s."sceneType"='PHOTO_STUDIO' THEN 'Photo studio' ELSE 'Overworld' END`,
	Tag: sql`t.name`,
};
const locationTerms = [
	columns.Location,
	columns["Zone region"],
	columns.Expansion,
	expansionLabel(1),
];
// Literal substring matching keeps %, _ and backslashes searchable.
const contains = (column: Prisma.Sql, value: string) =>
	sql`strpos(lower(${column}),lower(${value})) > 0`;
const hasTag = (predicate: Prisma.Sql) => sql`EXISTS (
 SELECT 1 FROM "SceneTag" st JOIN "Tag" t ON t.id=st."tagId"
 WHERE st."sceneId"=s.id AND ${predicate})`;
const anyOf = (terms: Prisma.Sql[]) => sql`(${Prisma.join(terms, " OR ")})`;

const ruleQuery = (rule: Rule): Prisma.Sql => {
	if (rule.field === "Tags") {
		const tests = rule.values.map((value) =>
			value === ""
				? sql`NOT ${hasTag(sql`TRUE`)}`
				: hasTag(sql`t.name=${value}`),
		);
		const all =
			rule.operator === "include all of" || rule.operator === "exclude if all";
		const match = sql`(${Prisma.join(tests, all ? " AND " : " OR ")})`;
		return rule.operator.startsWith("exclude") ? sql`NOT ${match}` : match;
	}
	const value = rule.value.trim();
	if (!value) return sql`TRUE`;
	const column = columns[rule.field];
	const exact = rule.operator === "is" || rule.operator === "is not";
	let match = exact
		? sql`lower(btrim(${column}))=lower(${value})`
		: contains(column, value);
	if (rule.field === "Location" && !exact)
		match = anyOf(locationTerms.map((term) => contains(term, value)));
	if (rule.field === "Tag") match = hasTag(match);
	// Missing authors, descriptions and worlds satisfy negative rules.
	return rule.operator === "is not" || rule.operator === "does not contain"
		? sql`(${match}) IS NOT TRUE`
		: match;
};

const matchingScenes = ({
	search,
	rules,
	cursor,
}: GalleryInput): Prisma.Sql => {
	const conditions = rules.map(ruleQuery);
	if (search)
		conditions.push(
			anyOf([
				...[
					columns.Title,
					columns.Description,
					columns.Author,
					sql`s."addressText"`,
					...locationTerms,
				].map((column) => contains(column, search)),
				hasTag(contains(columns.Tag, search)),
			]),
		);
	if (cursor)
		conditions.push(
			sql`(s."createdAt",s.id) ${cursor.newer ? sql`>` : sql`<`} (${cursor.createdAt}::timestamp,${cursor.id})`,
		);
	return sql`FROM "Scene" s JOIN "Location" l ON l.id=s."locationId"
 LEFT JOIN "Server" w ON w.id=s."serverId"
 ${conditions.length ? sql`WHERE ${Prisma.join(conditions, " AND ")}` : Prisma.empty}`;
};

// Walk the index in reverse to get the nearest newer records, not the newest page.
export const pageQuery = (input: GalleryInput): Prisma.Sql => {
	const order = input.cursor?.newer ? sql`ASC` : sql`DESC`;
	return sql`SELECT s.id ${matchingScenes(input)}
 ORDER BY s."createdAt" ${order},s.id ${order} LIMIT ${pageSize + 1}`;
};

export const summaryQuery = (
	filters: Omit<GalleryInput, "cursor">,
): Prisma.Sql =>
	sql`SELECT s.id, count(*) OVER()::int AS total ${matchingScenes({ ...filters, cursor: null })}
 ORDER BY s."createdAt" DESC,s.id DESC LIMIT 1`;
