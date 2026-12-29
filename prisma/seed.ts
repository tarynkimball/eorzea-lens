import type {
	Expansion,
	LocationCategory,
	ServerRegion,
} from "@/generated/prisma/browser";
import prisma from "../src/lib/prisma.server";
import { seedScenes } from "./scenes.seed";

const ffxivServers: {
	name: string;
	dataCenter: string;
	region: ServerRegion;
}[] = [
	// NA - Aether
	{ name: "Adamantoise", dataCenter: "Aether", region: "NA" },
	{ name: "Cactuar", dataCenter: "Aether", region: "NA" },
	{ name: "Faerie", dataCenter: "Aether", region: "NA" },
	{ name: "Gilgamesh", dataCenter: "Aether", region: "NA" },
	{ name: "Jenova", dataCenter: "Aether", region: "NA" },
	{ name: "Midgardsormr", dataCenter: "Aether", region: "NA" },
	{ name: "Sargatanas", dataCenter: "Aether", region: "NA" },
	{ name: "Siren", dataCenter: "Aether", region: "NA" },

	// NA - Crystal
	{ name: "Balmung", dataCenter: "Crystal", region: "NA" },
	{ name: "Brynhildr", dataCenter: "Crystal", region: "NA" },
	{ name: "Coeurl", dataCenter: "Crystal", region: "NA" },
	{ name: "Diabolos", dataCenter: "Crystal", region: "NA" },
	{ name: "Goblin", dataCenter: "Crystal", region: "NA" },
	{ name: "Malboro", dataCenter: "Crystal", region: "NA" },
	{ name: "Mateus", dataCenter: "Crystal", region: "NA" },
	{ name: "Zalera", dataCenter: "Crystal", region: "NA" },

	// NA - Dynamis
	{ name: "Halicarnassus", dataCenter: "Dynamis", region: "NA" },
	{ name: "Maduin", dataCenter: "Dynamis", region: "NA" },
	{ name: "Marilith", dataCenter: "Dynamis", region: "NA" },
	{ name: "Seraph", dataCenter: "Dynamis", region: "NA" },
	{ name: "Cuchulainn", dataCenter: "Dynamis", region: "NA" },
	{ name: "Golem", dataCenter: "Dynamis", region: "NA" },
	{ name: "Kraken", dataCenter: "Dynamis", region: "NA" },
	{ name: "Rafflesia", dataCenter: "Dynamis", region: "NA" },

	// NA - Primal
	{ name: "Behemoth", dataCenter: "Primal", region: "NA" },
	{ name: "Excalibur", dataCenter: "Primal", region: "NA" },
	{ name: "Exodus", dataCenter: "Primal", region: "NA" },
	{ name: "Famfrit", dataCenter: "Primal", region: "NA" },
	{ name: "Hyperion", dataCenter: "Primal", region: "NA" },
	{ name: "Lamia", dataCenter: "Primal", region: "NA" },
	{ name: "Leviathan", dataCenter: "Primal", region: "NA" },
	{ name: "Ultros", dataCenter: "Primal", region: "NA" },

	// EU - Chaos
	{ name: "Cerberus", dataCenter: "Chaos", region: "EU" },
	{ name: "Louisoix", dataCenter: "Chaos", region: "EU" },
	{ name: "Moogle", dataCenter: "Chaos", region: "EU" },
	{ name: "Omega", dataCenter: "Chaos", region: "EU" },
	{ name: "Phantom", dataCenter: "Chaos", region: "EU" },
	{ name: "Ragnarok", dataCenter: "Chaos", region: "EU" },
	{ name: "Sagittarius", dataCenter: "Chaos", region: "EU" },
	{ name: "Spriggan", dataCenter: "Chaos", region: "EU" },

	// EU - Light
	{ name: "Alpha", dataCenter: "Light", region: "EU" },
	{ name: "Lich", dataCenter: "Light", region: "EU" },
	{ name: "Odin", dataCenter: "Light", region: "EU" },
	{ name: "Phoenix", dataCenter: "Light", region: "EU" },
	{ name: "Raiden", dataCenter: "Light", region: "EU" },
	{ name: "Shiva", dataCenter: "Light", region: "EU" },
	{ name: "Twintania", dataCenter: "Light", region: "EU" },
	{ name: "Zodiark", dataCenter: "Light", region: "EU" },

	// JP - Elemental
	{ name: "Aegis", dataCenter: "Elemental", region: "JP" },
	{ name: "Atomos", dataCenter: "Elemental", region: "JP" },
	{ name: "Carbuncle", dataCenter: "Elemental", region: "JP" },
	{ name: "Garuda", dataCenter: "Elemental", region: "JP" },
	{ name: "Gungnir", dataCenter: "Elemental", region: "JP" },
	{ name: "Kujata", dataCenter: "Elemental", region: "JP" },
	{ name: "Tonberry", dataCenter: "Elemental", region: "JP" },
	{ name: "Typhon", dataCenter: "Elemental", region: "JP" },

	// JP - Gaia
	{ name: "Alexander", dataCenter: "Gaia", region: "JP" },
	{ name: "Bahamut", dataCenter: "Gaia", region: "JP" },
	{ name: "Durandal", dataCenter: "Gaia", region: "JP" },
	{ name: "Fenrir", dataCenter: "Gaia", region: "JP" },
	{ name: "Ifrit", dataCenter: "Gaia", region: "JP" },
	{ name: "Ridill", dataCenter: "Gaia", region: "JP" },
	{ name: "Tiamat", dataCenter: "Gaia", region: "JP" },
	{ name: "Ultima", dataCenter: "Gaia", region: "JP" },

	// JP - Mana
	{ name: "Anima", dataCenter: "Mana", region: "JP" },
	{ name: "Asura", dataCenter: "Mana", region: "JP" },
	{ name: "Chocobo", dataCenter: "Mana", region: "JP" },
	{ name: "Hades", dataCenter: "Mana", region: "JP" },
	{ name: "Ixion", dataCenter: "Mana", region: "JP" },
	{ name: "Masamune", dataCenter: "Mana", region: "JP" },
	{ name: "Pandaemonium", dataCenter: "Mana", region: "JP" },
	{ name: "Titan", dataCenter: "Mana", region: "JP" },

	// JP - Meteor
	{ name: "Belias", dataCenter: "Meteor", region: "JP" },
	{ name: "Mandragora", dataCenter: "Meteor", region: "JP" },
	{ name: "Ramuh", dataCenter: "Meteor", region: "JP" },
	{ name: "Shinryu", dataCenter: "Meteor", region: "JP" },
	{ name: "Unicorn", dataCenter: "Meteor", region: "JP" },
	{ name: "Valefor", dataCenter: "Meteor", region: "JP" },
	{ name: "Yojimbo", dataCenter: "Meteor", region: "JP" },
	{ name: "Zeromus", dataCenter: "Meteor", region: "JP" },

	// OCE - Materia
	{ name: "Bismarck", dataCenter: "Materia", region: "OCE" },
	{ name: "Ravana", dataCenter: "Materia", region: "OCE" },
	{ name: "Sephirot", dataCenter: "Materia", region: "OCE" },
	{ name: "Sophia", dataCenter: "Materia", region: "OCE" },
	{ name: "Zurvan", dataCenter: "Materia", region: "OCE" },
];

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
	const servers = await prisma.server.createMany({
		data: ffxivServers,
		skipDuplicates: true,
	});

	const locations = await prisma.location.createMany({
		data: ffxivLocations,
		skipDuplicates: true,
	});

	 await seedScenes(prisma, process.argv.includes("--reset-samples"));
	console.log(
		`Seeded ${servers.count} servers and ${locations.count} locations.`,
	);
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
