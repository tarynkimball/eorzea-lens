import { expect, test } from "vitest";
import { type CreateSceneInput, validateSceneCreationInput } from "./scene";

const overworld: CreateSceneInput = {
	title: "Sunrise",
	sceneType: "OVERWORLD",
	locationId: 1,
	tags: [],
	images: [
		{ key: "sky.png", url: "/sky.png", mimeType: "image/png", size: 10 },
	],
};
const studio = {
	...overworld,
	sceneType: "PHOTO_STUDIO" as const,
	locationCategory: "HOUSING_DISTRICT",
	serverId: 2,
};

test("overworld scenes need no server", () => {
	expect(() => validateSceneCreationInput(overworld)).not.toThrow();
});
test("a studio can use a residential location and server", () => {
	expect(() => validateSceneCreationInput(studio)).not.toThrow();
});

test.each<[Parameters<typeof validateSceneCreationInput>[0], string]>([
	[{ ...overworld, title: "  " }, "Title is required"],
	[{ ...overworld, images: [] }, "At least one image is required"],
	[{ ...overworld, locationId: undefined }, "Location is required"],
	[
		{ ...studio, serverId: undefined },
		"A server is required for photo studio scenes.",
	],
	[
		{ ...studio, locationCategory: "CITY" },
		"Photo studio scenes must use a residential location.",
	],
])("rejects invalid input %#", (input, message) => {
	expect(() => validateSceneCreationInput(input)).toThrow(message);
});
