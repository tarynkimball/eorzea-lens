import { useQuery } from "@tanstack/react-query";
import { getServersFn } from "../server/scenes.function";

export const useServers = () => {
	return useQuery({
		queryKey: ["servers"],
		queryFn: () => getServersFn(),
		initialData: [],
	});
};
