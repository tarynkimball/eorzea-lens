import { expect, test } from "vitest";
import { sceneImageAlt } from "./image-alt";

const scene = { title: "Canopy", location: { name: "Elpis" } };

test.each([
	[
		" A flowering tree. ",
		"Original caption",
		"A flowering tree. Location: Elpis.",
	],
	["A flowering tree", null, "A flowering tree. Location: Elpis."],
	["   ", "Original caption", "Original caption. Location: Elpis."],
	[null, null, "Canopy. Location: Elpis."],
])(
	"describes the image and location, case %#",
	(description, altText, expected) => {
		expect(sceneImageAlt({ ...scene, description }, { altText })).toBe(
			expected,
		);
	},
);
