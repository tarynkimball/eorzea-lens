import {
	AlignLeft,
	Camera,
	Check,
	ChevronRight,
	Globe,
	Layers,
	ListFilter,
	MapIcon,
	MapPin,
	Network,
	Plus,
	Server,
	Tag,
	Type,
	User,
	X,
} from "lucide-react";
import {
	type KeyboardEvent,
	type ReactElement,
	useMemo,
	useState,
} from "react";
import { Dialog } from "react-aria-components";
import { Button } from "@/components/ui/button";
import { DialogTitle, Dialog as Modal } from "@/components/ui/dialog";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import type { GalleryChoices } from "../gallery-filters";
import {
	fields,
	nextRuleId,
	operators,
	type Rule,
	type TextRule,
	tagOperators,
	toggleTagRule,
} from "../gallery-filters";
import { groupServers } from "../server-groups";
import { expansions, groupZones, zoneTerms } from "../zones";

const icons = {
	Location: MapPin,
	Region: Globe,
	"Data center": Network,
	"Zone region": MapIcon,
	Expansion: Layers,
	Tag,
	Title: Type,
	Description: AlignLeft,
	Author: User,
	"Scene type": Camera,
	Server,
};
const focusSearch = (input: HTMLInputElement | null) => input?.focus();
const segment =
	"h-7 border-0 min-w-0 rounded-none px-2 text-[13px] font-normal";
const navigateOptions = (event: KeyboardEvent<HTMLButtonElement>) => {
	const { key, currentTarget: button } = event;
	if (key !== "ArrowDown" && key !== "ArrowUp") return;
	event.preventDefault();
	const target =
		key === "ArrowDown"
			? button.nextElementSibling
			: (button.previousElementSibling ??
				button.parentElement?.previousElementSibling);
	if (target instanceof HTMLElement) target.focus();
};

function OperatorPicker<T extends string>({
	label,
	options,
	current,
	choose,
}: {
	label: string;
	options: readonly T[];
	current: T;
	choose: (value: T) => void;
}): ReactElement {
	const name = `Operator for ${label}: ${current}`;
	return (
		<PopoverTrigger>
			<Button
				variant="ghost"
				aria-label={name}
				className={`${segment} text-muted-foreground`}
			>
				{current}
			</Button>
			<Popover placement="bottom start" className={panel}>
				<Dialog aria-label={name} className="outline-none">
					{({ close }) => (
						<>
							{options.map((option) => (
								<button
									key={option}
									type="button"
									className={row}
									onKeyDown={navigateOptions}
									onClick={() => {
										choose(option);
										close();
									}}
								>
									{option}
									{option === current && (
										<Check aria-hidden size={14} className="ml-auto" />
									)}
								</button>
							))}
						</>
					)}
				</Dialog>
			</Popover>
		</PopoverTrigger>
	);
}
const fieldIcon = (field: TextRule["field"]) => {
	const Icon = icons[field];
	return <Icon aria-hidden className="shrink-0 text-muted-foreground" />;
};

type Props = {
	choices: GalleryChoices;
	rules: Rule[];
	onChange: (rules: Rule[]) => void;
};
type Field = TextRule["field"];
const panel =
	"w-56 rounded-xl border border-foreground/10 bg-popover p-1.5 shadow-xl";
const row =
	"flex w-full cursor-pointer items-center gap-2 rounded-lg border-0 px-2 py-2 text-left text-sm hover:bg-foreground/10 focus-visible:bg-foreground/10";
const searchStyle = "mb-1 h-9 w-full border-b bg-transparent px-2 text-sm";

function Dot({ name }: { name: string }): ReactElement {
	const hue = Array.from(name).reduce(
		(hash, c) => (hash * 31 + c.charCodeAt(0)) % 360,
		0,
	);
	return (
		<span
			aria-hidden
			className="inline-block size-2.5 shrink-0 rounded-full"
			style={{ backgroundColor: `hsl(${hue} 70% 65%)` }}
		/>
	);
}

type ValuesProps = Props & {
	field: Field;
	close: () => void;
	select: (rule: Omit<TextRule, "id">) => void;
	focus: boolean;
};
function Values({
	field,
	choices,
	rules,
	onChange,
	select,
	close,
	focus,
}: ValuesProps): ReactElement {
	const [query, setQuery] = useState("");
	const term = query.trim();
	const tags = field === "Tag";
	const selected = rules.find((r) => r.field === "Tags")?.values ?? [];
	const needle = term.toLowerCase();
	const zones = useMemo(
		() => new Map(choices.locations.map((zone) => [zone.name, zone])),
		[choices.locations],
	);
	const groups = useMemo(() => {
		if (field === "Location")
			return groupZones(choices.locations).map(({ id, items }) => ({
				label: id,
				options: items.map((item) => item.name),
			}));
		if (field === "Server")
			return Array.from(groupServers(choices.servers), ([label, items]) => ({
				label,
				options: items.map((item) => item.name),
			}));
		if (field === "Region")
			return [{ label: "", options: ["NA", "EU", "OCE", "JP"] }];
		const values = {
			"Zone region": choices.locations.map((zone) => zone.region),
			Expansion: choices.locations.map((zone) => expansions[zone.expansion][0]),
			"Data center": choices.servers.map((server) => server.dataCenter),
			"Scene type": choices.sceneTypes,
			Tag: choices.tags,
			Author: choices.authors,
			Title: [],
			Description: [],
		}[field];
		const names = [...new Set(values)].sort((a, b) => a.localeCompare(b));
		return [{ label: "", options: tags ? ["", ...names] : names }];
	}, [choices, field, tags]);
	const matches = groups
		.map(({ label, options }) => ({
			label,
			values: options.filter((v) => {
				const zone = field === "Location" ? zones.get(v) : undefined;
				return zone
					? zoneTerms(zone).some((term) => term.toLowerCase().includes(needle))
					: (v || "No tags").toLowerCase().includes(needle);
			}),
		}))
		.filter((group) => group.values.length);
	const apply = (value: string, operator: TextRule["operator"]) => {
		select({ field, value, operator });
		close();
	};
	return (
		<>
			<input
				ref={focus ? focusSearch : undefined}
				className={searchStyle}
				aria-label={`Filter ${field} values`}
				placeholder="Filter…"
				value={query}
				onChange={(e) => setQuery(e.target.value)}
				onKeyDown={(e) => {
					if (e.key === "ArrowDown") {
						e.preventDefault();
						e.currentTarget.nextElementSibling
							?.querySelector<HTMLElement>("input,button")
							?.focus();
					}
					if (e.key === "Enter" && term && !e.nativeEvent.isComposing) {
						e.preventDefault();
						apply(term, "contains");
					}
				}}
			/>
			<div className="max-h-[min(42vh,16rem)] overflow-y-auto">
				{term && (
					<button
						type="button"
						className={row}
						onClick={() => apply(term, "contains")}
					>
						<span className="truncate">Contains “{term}”</span>
					</button>
				)}
				{matches.map(({ label, values }) => (
					<fieldset key={label} className="min-w-0">
						{label && (
							<legend className="px-2 py-1.5 text-xs text-muted-foreground">
								{label}
							</legend>
						)}
						{values.map((value) =>
							tags ? (
								<label key={value} className={row}>
									<input
										className="accent-primary"
										type="checkbox"
										checked={selected.includes(value)}
										onChange={() => onChange(toggleTagRule(rules, value))}
									/>
									{value ? <Dot name={value} /> : <Tag aria-hidden size={14} />}
									<span className="truncate">{value || "No tags"}</span>
								</label>
							) : (
								<button
									key={value}
									type="button"
									className={row}
									onClick={() => apply(value, "is")}
								>
									{fieldIcon(field)}
									<span className="truncate">{value}</span>
								</button>
							),
						)}
					</fieldset>
				))}
				{!matches.length && !term && (
					<p className="p-2 text-muted-foreground">No values available</p>
				)}
			</div>
		</>
	);
}

function AddFilter({
	plus = false,
	edit,
	...props
}: Props & { plus?: boolean; edit: (draft: TextRule) => void }): ReactElement {
	const [query, setQuery] = useState("");
	const [active, setActive] = useState<{
		field: Field;
		side: string;
		top: number;
		focus: boolean;
	} | null>(null);
	const label = plus ? "Add another filter" : "Add filter";
	const show = (field: Field, target: HTMLElement, focus: boolean) => {
		const box = target.getBoundingClientRect();
		const offset = target.offsetTop - (target.parentElement?.scrollTop ?? 0);
		const side =
			box.left >= 232
				? "right-full"
				: window.innerWidth - box.right >= 232
					? "left-full"
					: "inset-x-0";
		if (!focus && side === "inset-x-0") return;
		setActive({
			field,
			side,
			focus,
			top:
				side === "inset-x-0"
					? 0
					: Math.max(
							0,
							Math.min(
								offset - 6,
								window.innerHeight - 340 - (box.top - offset),
							),
						),
		});
	};
	return (
		<PopoverTrigger
			onOpenChange={() => {
				setActive(null);
				setQuery("");
			}}
		>
			<Button
				variant="ghost"
				aria-label={label}
				className={
					plus
						? "size-7 rounded-full border-0 p-0 text-muted-foreground hover:bg-foreground/10"
						: "ml-auto size-8 rounded-full border-0 bg-foreground/5 p-0 text-muted-foreground hover:bg-foreground/10"
				}
			>
				{plus ? <Plus aria-hidden /> : <ListFilter aria-hidden />}
			</Button>
			<Popover
				placement={plus ? "bottom start" : "bottom end"}
				className={`${panel} overflow-visible!`}
			>
				<Dialog aria-label={label} className="relative outline-none">
					{({ close }) => (
						<>
							<input
								ref={focusSearch}
								className={searchStyle}
								placeholder="Add Filter…"
								aria-label="Search filters"
								value={query}
								onChange={(e) => {
									setQuery(e.target.value);
									setActive(null);
								}}
								onKeyDown={(e) => {
									const first =
										e.currentTarget.nextElementSibling?.querySelector("button");
									if (e.key === "ArrowDown") {
										e.preventDefault();
										first?.focus();
									}
									if (e.key === "Enter") first?.click();
								}}
							/>
							<div className="max-h-[55vh] overflow-y-auto">
								{fields
									.filter((field) =>
										field.toLowerCase().includes(query.toLowerCase()),
									)
									.map((field) => (
										<button
											key={field}
											type="button"
											className={`${row} aria-expanded:bg-foreground/10`}
											aria-expanded={active?.field === field}
											onMouseEnter={(e) => show(field, e.currentTarget, false)}
											onClick={(e) => show(field, e.currentTarget, true)}
											onKeyDown={(e) => {
												if (e.key === "ArrowRight")
													show(field, e.currentTarget, true);
												navigateOptions(e);
											}}
										>
											{fieldIcon(field)}
											{field === "Tag" ? "Tags" : field}
											<ChevronRight
												aria-hidden
												size={14}
												className="ml-auto opacity-50"
											/>
										</button>
									))}
							</div>
							{active && (
								<div
									className={`absolute z-10 ${panel} ${active.side}`}
									style={{ top: active.top }}
								>
									{active.side === "inset-x-0" && (
										<button
											type="button"
											className={row}
											onClick={() => setActive(null)}
										>
											← Filters
										</button>
									)}
									{active.field === "Title" ||
									active.field === "Description" ? (
										<button
											type="button"
											className={row}
											ref={
												active.focus ? (button) => button?.focus() : undefined
											}
											onClick={() => {
												close();
												edit({
													field: active.field,
													value: "",
													operator: "contains",
													id: nextRuleId(props.rules),
												});
											}}
										>
											Filter by {active.field.toLowerCase()}…
										</button>
									) : (
										<Values
											key={active.field}
											{...props}
											field={active.field}
											close={close}
											focus={active.focus}
											select={(rule) =>
												props.onChange([
													...props.rules,
													{ ...rule, id: nextRuleId(props.rules) },
												])
											}
										/>
									)}
								</div>
							)}
						</>
					)}
				</Dialog>
			</Popover>
		</PopoverTrigger>
	);
}

export function GalleryFilters(props: Props): ReactElement {
	const { rules, onChange } = props;
	const [draft, setDraft] = useState<TextRule | null>(null);
	return (
		<>
			<AddFilter edit={setDraft} {...props} />
			{rules.length > 0 && (
				<section
					aria-label="Gallery filters"
					className="order-last flex min-w-0 basis-full flex-wrap items-center gap-1.5 rounded-lg bg-foreground/5 p-3"
				>
					{rules.map((rule, index) => {
						const update = (replacement: Rule) =>
							onChange(rules.map((r) => (r === rule ? replacement : r)));
						const remove = () => onChange(rules.filter((r) => r !== rule));
						const label = `filter ${index + 1}`;
						const tags = rule.field === "Tags";
						const summary = tags
							? rule.values.length === 1
								? rule.values[0] || "No tags"
								: `${rule.values.length} tags`
							: rule.value;
						return (
							<div
								key={rule.id}
								className="inline-flex max-w-full flex-wrap items-center rounded-lg border border-foreground/10 [&>*+*]:border-l! [&>*+*]:border-foreground/10!"
							>
								<span className="px-2 text-[13px]">{rule.field}</span>
								{tags ? (
									<OperatorPicker
										label={label}
										options={tagOperators}
										current={rule.operator}
										choose={(operator) => update({ ...rule, operator })}
									/>
								) : (
									<OperatorPicker
										label={label}
										options={operators}
										current={rule.operator}
										choose={(operator) => update({ ...rule, operator })}
									/>
								)}
								{rule.field === "Title" || rule.field === "Description" ? (
									<Button
										variant="ghost"
										className={`${segment} max-w-52`}
										aria-label={`Value for ${label}: ${summary}`}
										onPress={() => setDraft(rule)}
									>
										<span className="truncate">{summary}</span>
									</Button>
								) : !tags &&
									(rule.operator === "contains" ||
										rule.operator === "does not contain") ? (
									<input
										className="h-7 w-28 bg-transparent px-2 text-[13px]"
										aria-label={`Value for ${label}`}
										value={rule.value}
										onChange={(e) => update({ ...rule, value: e.target.value })}
										onBlur={() => {
											if (!rule.value.trim()) remove();
										}}
									/>
								) : (
									<PopoverTrigger>
										<Button
											variant="ghost"
											className={`${segment} max-w-52`}
											aria-label={`Value for ${label}: ${summary}`}
										>
											{tags ? (
												<span className="flex -space-x-0.5">
													{rule.values
														.slice(0, 3)
														.map((name) =>
															name ? (
																<Dot key={name} name={name} />
															) : (
																<Tag key={name} aria-hidden />
															),
														)}
												</span>
											) : (
												fieldIcon(rule.field)
											)}
											<span className="truncate">{summary}</span>
										</Button>
										<Popover className={panel}>
											<Dialog aria-label={`Edit ${rule.field}`}>
												{({ close }) => (
													<Values
														{...props}
														field={tags ? "Tag" : rule.field}
														close={close}
														focus
														select={(value) =>
															update({ ...value, id: rule.id })
														}
													/>
												)}
											</Dialog>
										</Popover>
									</PopoverTrigger>
								)}
								<Button
									variant="ghost"
									className="size-7 rounded-l-none border-0 p-0 text-muted-foreground"
									aria-label={`Remove ${label}`}
									onPress={remove}
								>
									<X aria-hidden />
								</Button>
							</div>
						);
					})}
					<AddFilter edit={setDraft} {...props} plus />
					<Button
						variant="ghost"
						className="ml-auto border-0 text-xs"
						onPress={() => onChange([])}
					>
						Clear
					</Button>
				</section>
			)}
			{draft && (
				<Modal
					isOpen
					onOpenChange={(open) => {
						if (!open) setDraft(null);
					}}
					showCloseButton={false}
					className="sm:max-w-lg p-8"
				>
					<DialogTitle>Filter by {draft.field.toLowerCase()}…</DialogTitle>
					<form
						className="grid gap-6"
						onSubmit={(event) => {
							event.preventDefault();
							const value = draft.value.trim();
							if (!value) return;
							const next = { ...draft, value };
							onChange(
								rules.some((r) => r.id === draft.id)
									? rules.map((r) => (r.id === draft.id ? next : r))
									: [...rules, next],
							);
							setDraft(null);
						}}
					>
						<input
							ref={focusSearch}
							aria-label={draft.field}
							className="h-9 w-full rounded-md border bg-background px-3 focus:outline-none focus:ring-2 focus:ring-primary"
							value={draft.value}
							onChange={(e) => setDraft({ ...draft, value: e.target.value })}
						/>
						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="secondary"
								className="rounded-full px-4"
								onPress={() => setDraft(null)}
							>
								Cancel
							</Button>
							<Button
								type="submit"
								className="rounded-full px-4"
								isDisabled={!draft.value.trim()}
							>
								Apply
							</Button>
						</div>
					</form>
				</Modal>
			)}
		</>
	);
}
