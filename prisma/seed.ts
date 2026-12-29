import type {
	Expansion,
	LocationCategory,
	ServerRegion,
} from "@/generated/prisma/browser";
import prisma from "../src/lib/prisma.server";
import { seedScenes } from "./scenes.seed";

const worlds = (region: ServerRegion, dataCenter: string, names: string[]) =>
	names.map((name) => ({ name, region, dataCenter }));
const places = (
	region: string,
	expansion: Expansion,
	names: string[],
	category: LocationCategory = "ZONE",
) => names.map((name) => ({ name, category, expansion, region }));

const ffxivServers = [
	...worlds("NA", "Aether", [
		"Adamantoise",
		"Cactuar",
		"Faerie",
		"Gilgamesh",
		"Jenova",
		"Midgardsormr",
		"Sargatanas",
		"Siren",
	]),
	...worlds("NA", "Crystal", [
		"Balmung",
		"Brynhildr",
		"Coeurl",
		"Diabolos",
		"Goblin",
		"Malboro",
		"Mateus",
		"Zalera",
	]),
	...worlds("NA", "Dynamis", [
		"Halicarnassus",
		"Maduin",
		"Marilith",
		"Seraph",
		"Cuchulainn",
		"Golem",
		"Kraken",
		"Rafflesia",
	]),
	...worlds("NA", "Primal", [
		"Behemoth",
		"Excalibur",
		"Exodus",
		"Famfrit",
		"Hyperion",
		"Lamia",
		"Leviathan",
		"Ultros",
	]),
	...worlds("EU", "Chaos", [
		"Cerberus",
		"Louisoix",
		"Moogle",
		"Omega",
		"Phantom",
		"Ragnarok",
		"Sagittarius",
		"Spriggan",
	]),
	...worlds("EU", "Light", [
		"Alpha",
		"Lich",
		"Odin",
		"Phoenix",
		"Raiden",
		"Shiva",
		"Twintania",
		"Zodiark",
	]),
	...worlds("JP", "Elemental", [
		"Aegis",
		"Atomos",
		"Carbuncle",
		"Garuda",
		"Gungnir",
		"Kujata",
		"Tonberry",
		"Typhon",
	]),
	...worlds("JP", "Gaia", [
		"Alexander",
		"Bahamut",
		"Durandal",
		"Fenrir",
		"Ifrit",
		"Ridill",
		"Tiamat",
		"Ultima",
	]),
	...worlds("JP", "Mana", [
		"Anima",
		"Asura",
		"Chocobo",
		"Hades",
		"Ixion",
		"Masamune",
		"Pandaemonium",
		"Titan",
	]),
	...worlds("JP", "Meteor", [
		"Belias",
		"Mandragora",
		"Ramuh",
		"Shinryu",
		"Unicorn",
		"Valefor",
		"Yojimbo",
		"Zeromus",
	]),
	...worlds("OCE", "Materia", [
		"Bismarck",
		"Ravana",
		"Sephirot",
		"Sophia",
		"Zurvan",
	]),
];

const ffxivLocations = [
	...places(
		"La Noscea",
		"ARR",
		["Limsa Lominsa Upper Decks", "Limsa Lominsa Lower Decks"],
		"CITY",
	),
	...places("La Noscea", "ARR", ["Mist"], "HOUSING_DISTRICT"),
	...places("La Noscea", "ARR", [
		"Wolves' Den Pier",
		"Middle La Noscea",
		"Lower La Noscea",
		"Eastern La Noscea",
		"Western La Noscea",
		"Upper La Noscea",
		"Outer La Noscea",
	]),
	...places(
		"The Black Shroud",
		"ARR",
		["New Gridania", "Old Gridania"],
		"CITY",
	),
	...places(
		"The Black Shroud",
		"ARR",
		["The Lavender Beds"],
		"HOUSING_DISTRICT",
	),
	...places("The Black Shroud", "ARR", [
		"Central Shroud",
		"East Shroud",
		"South Shroud",
		"North Shroud",
	]),
	...places(
		"Thanalan",
		"ARR",
		["Ul'dah - Steps of Nald", "Ul'dah - Steps of Thal"],
		"CITY",
	),
	...places("Thanalan", "ARR", ["The Goblet"], "HOUSING_DISTRICT"),
	...places("Thanalan", "ARR", [
		"The Gold Saucer",
		"Western Thanalan",
		"Central Thanalan",
		"Eastern Thanalan",
		"Southern Thanalan",
		"Northern Thanalan",
	]),
	...places("Coerthas", "HEAVENSWARD", ["Foundation", "The Pillars"], "CITY"),
	...places("Coerthas", "SHADOWBRINGERS", ["The Firmament"]),
	...places("Coerthas", "ENDWALKER", ["Empyreum"], "HOUSING_DISTRICT"),
	...places("Coerthas", "ARR", ["Coerthas Central Highlands"]),
	...places("Coerthas", "HEAVENSWARD", ["Coerthas Western Highlands"]),
	...places("Mor Dhona", "ARR", ["Mor Dhona"]),
	...places("Abalathia's Spine", "HEAVENSWARD", [
		"The Sea of Clouds",
		"Azys Lla",
	]),
	...places("Dravania", "HEAVENSWARD", ["Idyllshire"], "CITY"),
	...places("Dravania", "HEAVENSWARD", [
		"The Dravanian Forelands",
		"The Dravanian Hinterlands",
		"The Churning Mists",
	]),
	...places("Gyr Abania", "STORMBLOOD", ["Rhalgr's Reach"], "CITY"),
	...places("Gyr Abania", "STORMBLOOD", [
		"The Fringes",
		"The Peaks",
		"The Lochs",
	]),
	...places("Hingashi", "STORMBLOOD", ["Kugane"], "CITY"),
	...places("Hingashi", "STORMBLOOD", ["Shirogane"], "HOUSING_DISTRICT"),
	...places("Othard", "STORMBLOOD", [
		"The Ruby Sea",
		"Yanxia",
		"The Doman Enclave",
		"The Azim Steppe",
	]),
	...places(
		"Norvrandt",
		"SHADOWBRINGERS",
		["The Crystarium", "Eulmore"],
		"CITY",
	),
	...places("Norvrandt", "SHADOWBRINGERS", [
		"Lakeland",
		"Kholusia",
		"Amh Araeng",
		"Il Mheg",
		"The Rak'tika Greatwood",
		"The Tempest",
	]),
	...places("The Northern Empty", "ENDWALKER", ["Old Sharlayan"], "CITY"),
	...places("The Northern Empty", "ENDWALKER", ["Labyrinthos"]),
	...places("Ilsabard", "ENDWALKER", ["Garlemald", "Thavnair"]),
	...places("Ilsabard", "ENDWALKER", ["Radz-at-Han"], "CITY"),
	...places("The Sea of Stars", "ENDWALKER", [
		"Mare Lamentorum",
		"Ultima Thule",
	]),
	...places("The World Unsundered", "ENDWALKER", ["Elpis"]),
	...places("Yok Tural", "DAWNTRAIL", ["Urqopacha", "Kozama'uka", "Yak T'el"]),
	...places("Xak Tural", "DAWNTRAIL", ["Shaaloani", "Heritage Found"]),
	...places("Unlost World", "DAWNTRAIL", ["Living Memory"]),
	...places("???", "ARR", ["Mordion Gaol"]),
	...places("???", "SHADOWBRINGERS", ["Gangos"]),
	...places("???", "ENDWALKER", ["The Omphalos", "Unnamed Island"]),
	...places("???", "ARR", ["???"], "UNKNOWN"),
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
