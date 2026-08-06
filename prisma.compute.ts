import { defineComputeConfig } from "@prisma/compute-sdk/config";

export default defineComputeConfig({
	app: {
		name: "eorzea-lens",
		framework: "tanstack-start",
		env: ".env",
	},
});
