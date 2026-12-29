import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "vitest";
import type { Rule, TagRule, TextRule } from "./gallery-filters";
import {
	type GalleryInput,
	galleryInput,
	pageQuery,
	pageSize,
	summaryQuery,
} from "./server/gallery-query";

const db = new PGlite();
beforeAll(async () => {
	for (const dir of readdirSync("prisma/migrations")
		.filter((name) => /^\d/.test(name))
		.sort()) {
		await db.exec(
			readFileSync(`prisma/migrations/${dir}/migration.sql`, "utf8"),
		);
	}
	await db.exec(`
 INSERT INTO "Location"(id,name,category,region,expansion) VALUES
 (1,'Thavnair','ZONE','Ilsabard','ENDWALKER'),(2,'Mist','HOUSING_DISTRICT','La Noscea','ARR');
 INSERT INTO "Server"(id,name,region,"dataCenter") VALUES (1,'Malboro','NA','Crystal');
 INSERT INTO "Scene"(id,title,"updatedAt","locationId","createdAt")
 SELECT lpad(i::text,3,'0'),'Ocean '||i,now(),1,'2026-12-01' FROM generate_series(1,53) i;
 UPDATE "Scene" SET "locationId"=2,"serverId"=1,"sceneType"='PHOTO_STUDIO',author='Kai',
 description='100%_blue', "addressText"='Ward 7', title='  Hidden garden  ' WHERE id='001';
 INSERT INTO "Tag"(id,name) VALUES('a','red sky'),('b','sky');
 INSERT INTO "SceneTag"("sceneId","tagId") VALUES ('001','a'),('001','b'),('002','a');
 `);
}, 20000);
afterAll(() => db.close());

const query = async (
	search = "",
	rules: Rule[] = [],
	cursor: GalleryInput["cursor"] = null,
) => {
	const q = pageQuery(galleryInput.parse({ search, rules, cursor }));
	const summary = summaryQuery({ search, rules });
	const total = cursor
		? null
		: (await db.query<{ total: number }>(summary.text, summary.values)).rows[0]
				?.total;
	return (await db.query<{ id: string }>(q.text, q.values)).rows.map((row) => ({
		...row,
		total,
	}));
};
const rule = (
	field: TextRule["field"],
	value: string,
	operator: TextRule["operator"] = "is",
): TextRule => ({ id: 1, field, value, operator });
const count = async (...rules: Rule[]) =>
	(await query("", rules))[0]?.total ?? 0;

test("cursor pages have no gaps or duplicates when all timestamps tie", async () => {
	let cursor: GalleryInput["cursor"] = null;
	const ids: string[] = [];
	for (let i = 0; i < 3; i++) {
		const rows = await query("ocean", [], cursor);
		expect(rows[0].total).toBe(i === 0 ? 52 : null);
		expect(rows.length).toBe(i === 2 ? 4 : pageSize + 1);
		const page = rows.slice(0, pageSize);
		ids.push(...page.map((row) => row.id));
		cursor = {
			id: page[page.length - 1].id,
			createdAt: "2026-12-01T00:00:00.000Z",
		};
	}
	expect(new Set(ids).size).toBe(52);
	expect(ids.at(-1)).toBe("002");
	const newer = await query("ocean", [], {
		id: ids[48],
		createdAt: "2026-12-01T00:00:00.000Z",
		newer: true,
	});
	expect(
		newer
			.slice(0, pageSize)
			.map((row) => row.id)
			.reverse(),
	).toEqual(ids.slice(24, 48));
});
test("search covers every page and treats wildcard characters literally", async () => {
	for (const search of [
		"Kai",
		"GARDEN",
		"Ward 7",
		"%",
		"_",
		"La Noscea",
		"Mist",
		"a realm reborn",
		"arr",
	]) {
		expect((await query(search)).map((row) => row.id)).toEqual(["001"]);
	}
	expect((await query("red SKY")).length).toBe(2);
	expect((await query("EW"))[0].total).toBe(52);
	expect(await query("garden", [rule("Location", "Thavnair")])).toEqual([]);
});
test("all completed rules intersect across location, server, text and tag fields", async () => {
	const rules = [
		rule("Location", "Mist"),
		rule("Scene type", "Photo studio"),
		rule("Region", "NA"),
		rule("Data center", "Crystal"),
		rule("Server", "Malboro"),
		rule("Zone region", "La Noscea"),
		rule("Expansion", "A Realm Reborn"),
		rule("Tag", "red", "contains"),
		rule("Title", "hidden garden"),
		rule("Author", "  "),
	];
	expect(await count(...rules)).toBe(1);
	expect(await count(...rules, rule("Data center", "Aether"))).toBe(0);
	expect(await count(rule("Location", "EW", "contains"))).toBe(52);
	expect(await count()).toBe(53);
});
test("negative rules include missing values and exclude any matching tag", async () => {
	expect(await count(rule("Tag", "RED", "does not contain"))).toBe(51);
	expect(await count(rule("Tag", "red", "is not"))).toBe(53);
	expect(await count(rule("Author", "Kai", "is not"))).toBe(52);
	expect(await count(rule("Server", "Malboro", "is not"))).toBe(52);
});
test("tag modes distinguish partial matches and untagged scenes", async () => {
	const tags = (operator: TagRule["operator"], values = ["red sky", "sky"]) =>
		count({ id: -1, field: "Tags", operator, values });
	expect(await tags("include all of")).toBe(1);
	expect(await tags("include any of")).toBe(2);
	expect(await tags("exclude if any of")).toBe(51);
	expect(await tags("exclude if all")).toBe(52);
	expect(await tags("include any of", [""])).toBe(51);
});
test("invalid fields, operators and cursors are rejected", () => {
	const input = { search: "", rules: [], cursor: null };
	for (const patch of [{ field: "invalid" }, { operator: "invalid" }]) {
		expect(
			galleryInput.safeParse({
				...input,
				rules: [{ ...rule("Tag", "x"), ...patch }],
			}).success,
		).toBe(false);
	}
	expect(
		galleryInput.safeParse({
			...input,
			cursor: { id: "x", createdAt: "yesterday" },
		}).success,
	).toBe(false);
});
