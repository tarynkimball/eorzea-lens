import { queryOptions, useQuery } from "@tanstack/react-query";
import { getScenesFn } from "../server/scenes.function";

export const scenesQueryOptions = () =>
	queryOptions({
		queryKey: ["scenes"],
		queryFn: () => getScenesFn(),
		initialData: [],
	});

export const useScenes = () => {
	return useQuery(scenesQueryOptions());
};
