import { useQuery } from "@tanstack/react-query";
import { getServersFn } from "../server/scenes.function";

export const useServers = (enabled: boolean) => {
	return useQuery({
		queryKey: ["servers"],
		queryFn: () => getServersFn(),
		enabled,
		staleTime: 5 * 60 * 1000,
	});
};
