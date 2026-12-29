import { useQuery } from "@tanstack/react-query";
import { getLocationsFn } from "../server/scenes.function";

export const useLocations = (enabled: boolean) => {
	return useQuery({
		queryKey: ["locations"],
		queryFn: () => getLocationsFn(),
		enabled,
		staleTime: 5 * 60 * 1000,
	});
};
