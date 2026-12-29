import { type ReactElement, useMemo, useState } from "react";
import { useFilter } from "react-aria-components";
import {
	Combobox,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInlineContent,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
} from "@/components/ui/combobox";
import type { Location, Server } from "@/generated/prisma/client";
import { groupServers } from "../server-groups";
import { groupZones, zoneTerms } from "../zones";

const pickerClassName =
	"scene-picker h-10 w-full rounded-md bg-background dark:bg-background [&>input]:pl-3 [&_button]:border-0 [&_button]:bg-transparent [&_svg]:text-foreground";

type PickerSource =
	| { label: "Location"; options: Location[] }
	| { label: "Server"; options: Server[] };
type PickerProps = PickerSource & {
	isRequired: boolean;
	isInvalid: boolean;
	selectedKey: number | null;
	onSelectionChange: (key: string | number | null) => void;
};
type Group = {
	id: string;
	items: { id: number; name: string; label?: string }[];
};

export function ScenePicker({
	label,
	options,
	...selection
}: PickerProps): ReactElement {
	const [query, setQuery] = useState("");
	const { contains } = useFilter({ sensitivity: "base" });
	// Filter the data before rendering React Aria sections so keyboard focus stays in the input.
	const groups = useMemo((): Group[] => {
		const term = query.trim();
		if (label === "Location") {
			return groupZones(
				options.filter((zone) =>
					zoneTerms(zone).some((value) => contains(value, term)),
				),
			);
		}
		const region = term.toUpperCase();
		const exactRegion = options.some((server) => server.region === region);
		const worlds = options
			.map((server) => ({
				...server,
				label: `${server.name} · ${server.dataCenter} · ${server.region}`,
			}))
			.filter((server) =>
				exactRegion ? server.region === region : contains(server.label, term),
			);
		return Array.from(groupServers(worlds), ([id, items]) => ({ id, items }));
	}, [label, options, query, contains]);
	const studio = label === "Server";
	return (
		<Combobox
			className="relative"
			aria-label={label}
			menuTrigger={studio ? "focus" : "input"}
			allowsEmptyCollection
			{...selection}
			items={groups}
			onOpenChange={(open, trigger) => {
				if (!open || trigger === "manual") setQuery("");
			}}
		>
			<ComboboxInput
				id={studio ? "server" : "location"}
				onInput={(event) => setQuery(event.currentTarget.value)}
				className={pickerClassName}
				placeholder={
					studio ? "Search server, data center, or region…" : "Select a zone"
				}
			/>
			<ComboboxInlineContent>
				<section
					aria-label={`${label} suggestions`}
					className="max-h-[inherit]"
				>
					<ComboboxList
						className="max-h-52"
						renderEmptyState={() => (
							<ComboboxEmpty>
								{studio ? "No servers found." : "No zone found."}
							</ComboboxEmpty>
						)}
					>
						{(group: Group) => (
							<ComboboxGroup
								key={group.id}
								id={group.id}
								className="border-b border-border last:border-0"
							>
								<ComboboxLabel>{group.id}</ComboboxLabel>
								{group.items.map((item) => (
									<ComboboxItem
										key={item.id}
										id={item.id}
										textValue={item.label ?? item.name}
									>
										{item.name}
									</ComboboxItem>
								))}
							</ComboboxGroup>
						)}
					</ComboboxList>
				</section>
			</ComboboxInlineContent>
		</Combobox>
	);
}
