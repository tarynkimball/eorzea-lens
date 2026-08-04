import type { Expansion, LocationCategory } from "@/generated/prisma/browser";
import prisma from "../src/lib/prisma.server";

const ffxivLocations: {
	name: string;
	category: LocationCategory;
	expansion: Expansion;
}[] = [
	// Housing Districts
	{ name: "???", category: "UNKNOWN", expansion: "ARR" },
	{ name: "Mist", category: "HOUSING_DISTRICT", expansion: "ARR" },
	{ name: "The Lavender Beds", category: "HOUSING_DISTRICT", expansion: "ARR" },
	{ name: "The Goblet", category: "HOUSING_DISTRICT", expansion: "ARR" },
	{ name: "Shirogane", category: "HOUSING_DISTRICT", expansion: "STORMBLOOD" },
	{ name: "Empyreum", category: "HOUSING_DISTRICT", expansion: "ENDWALKER" },

	// A Realm Reborn - La Noscea
	{ name: "Middle La Noscea", category: "ZONE", expansion: "ARR" },
	{ name: "Lower La Noscea", category: "ZONE", expansion: "ARR" },
	{ name: "Eastern La Noscea", category: "ZONE", expansion: "ARR" },
	{ name: "Western La Noscea", category: "ZONE", expansion: "ARR" },
	{ name: "Upper La Noscea", category: "ZONE", expansion: "ARR" },
	{ name: "Outer La Noscea", category: "ZONE", expansion: "ARR" },

	// A Realm Reborn - Black Shroud
	{ name: "Central Shroud", category: "ZONE", expansion: "ARR" },
	{ name: "East Shroud", category: "ZONE", expansion: "ARR" },
	{ name: "South Shroud", category: "ZONE", expansion: "ARR" },
	{ name: "North Shroud", category: "ZONE", expansion: "ARR" },

	// A Realm Reborn - Thanalan
	{ name: "Central Thanalan", category: "ZONE", expansion: "ARR" },
	{ name: "Western Thanalan", category: "ZONE", expansion: "ARR" },
	{ name: "Eastern Thanalan", category: "ZONE", expansion: "ARR" },
	{ name: "Southern Thanalan", category: "ZONE", expansion: "ARR" },
	{ name: "Northern Thanalan", category: "ZONE", expansion: "ARR" },

	// A Realm Reborn
	{ name: "Coerthas Central Highlands", category: "ZONE", expansion: "ARR" },
	{ name: "Mor Dhona", category: "ZONE", expansion: "ARR" },

	// Heavensward
	{
		name: "Coerthas Western Highlands",
		category: "ZONE",
		expansion: "HEAVENSWARD",
	},
	{ name: "The Sea of Clouds", category: "ZONE", expansion: "HEAVENSWARD" },
	{ name: "Azys Lla", category: "ZONE", expansion: "HEAVENSWARD" },
	{
		name: "The Dravanian Forelands",
		category: "ZONE",
		expansion: "HEAVENSWARD",
	},
	{
		name: "The Dravanian Hinterlands",
		category: "ZONE",
		expansion: "HEAVENSWARD",
	},
	{ name: "The Churning Mists", category: "ZONE", expansion: "HEAVENSWARD" },

	// Stormblood
	{ name: "The Fringes", category: "ZONE", expansion: "STORMBLOOD" },
	{ name: "The Peaks", category: "ZONE", expansion: "STORMBLOOD" },
	{ name: "The Lochs", category: "ZONE", expansion: "STORMBLOOD" },
	{ name: "The Ruby Sea", category: "ZONE", expansion: "STORMBLOOD" },
	{ name: "Yanxia", category: "ZONE", expansion: "STORMBLOOD" },
	{ name: "The Azim Steppe", category: "ZONE", expansion: "STORMBLOOD" },

	// Shadowbringers
	{ name: "Lakeland", category: "ZONE", expansion: "SHADOWBRINGERS" },
	{ name: "Kholusia", category: "ZONE", expansion: "SHADOWBRINGERS" },
	{ name: "Amh Araeng", category: "ZONE", expansion: "SHADOWBRINGERS" },
	{ name: "Il Mheg", category: "ZONE", expansion: "SHADOWBRINGERS" },
	{
		name: "The Rak'tika Greatwood",
		category: "ZONE",
		expansion: "SHADOWBRINGERS",
	},
	{ name: "The Tempest", category: "ZONE", expansion: "SHADOWBRINGERS" },

	// Endwalker
	{ name: "Thavnair", category: "ZONE", expansion: "ENDWALKER" },
	{ name: "Garlemald", category: "ZONE", expansion: "ENDWALKER" },
	{ name: "Mare Lamentorum", category: "ZONE", expansion: "ENDWALKER" },
	{ name: "Elpis", category: "ZONE", expansion: "ENDWALKER" },
	{ name: "Ultima Thule", category: "ZONE", expansion: "ENDWALKER" },
	{ name: "Labyrinthos", category: "ZONE", expansion: "ENDWALKER" },
	{ name: "Ultima Thule", category: "ZONE", expansion: "ENDWALKER" },

	// Dawntrail
	{ name: "Urqopacha", category: "ZONE", expansion: "DAWNTRAIL" },
	{ name: "Kozama'uka", category: "ZONE", expansion: "DAWNTRAIL" },
	{ name: "Yak T'el", category: "ZONE", expansion: "DAWNTRAIL" },
	{ name: "Shaaloani", category: "ZONE", expansion: "DAWNTRAIL" },
	{ name: "Heritage Found", category: "ZONE", expansion: "DAWNTRAIL" },
	{ name: "Living Memory", category: "ZONE", expansion: "DAWNTRAIL" },
];

async function main() {
	const locations = await prisma.location.createMany({
		data: ffxivLocations,
		skipDuplicates: true,
	});

	console.log(`Seeded ${locations.count} locations.`);
}

main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (error: unknown) => {
		console.error(error);
		await prisma.$disconnect();
		process.exit(1);
	});
