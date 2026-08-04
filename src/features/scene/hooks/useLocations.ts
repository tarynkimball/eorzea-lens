import { useQuery } from "@tanstack/react-query";
import { getLocationsFn } from "../server/scenes.function";

export const useLocations = () => {
	return useQuery({
		queryKey: ["locations"],
		queryFn: () => getLocationsFn(),
		initialData: [],
	});
};
