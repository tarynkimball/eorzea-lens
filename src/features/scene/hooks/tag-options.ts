import { queryOptions } from "@tanstack/react-query";
import { getTagNamesFn } from "../server/scenes.function";

export const tagOptions = queryOptions({
	queryKey: ["tags"],
	queryFn: () => getTagNamesFn(),
});
