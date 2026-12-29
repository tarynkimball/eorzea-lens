import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { type KeyboardEvent, type ReactElement, useRef, useState } from "react";
import { normalizeTag } from "@/lib/utils/tags";
import { tagOptions } from "../hooks/tag-options";

type TagInputProps = { tags: string[]; onChange: (tags: string[]) => void };

export function TagInput({ tags, onChange }: TagInputProps): ReactElement {
	const { data: names = [] } = useQuery(tagOptions);
	const input = useRef<HTMLInputElement>(null);
	const [text, setText] = useState("");
	const [armed, setArmed] = useState<string | null>(null);
	const [highlight, setHighlight] = useState<string | null>(null);
	const [dismissed, setDismissed] = useState(false);
	const query = normalizeTag(text);
	const selected = new Set(tags.map(normalizeTag));
	const matches =
		query && !dismissed
			? names
					.filter(
						(name) =>
							!selected.has(normalizeTag(name)) &&
							normalizeTag(name).includes(query),
					)
					.slice(0, 5)
			: [];
	const open = matches.length > 0;
	const active = highlight && matches.includes(highlight) ? highlight : null;
	const clearSelection = () => {
		setArmed(null);
		setHighlight(null);
	};
	const remove = (name: string) => {
		onChange(tags.filter((t) => t !== name));
		clearSelection();
	};
	const add = (value: string) => {
		const name = value.trim();
		if (name && !selected.has(normalizeTag(name))) onChange([...tags, name]);
		setText("");
		clearSelection();
	};
	const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.nativeEvent.isComposing) return;
		const { key } = event;
		if (key === "Backspace" && !text && tags.length) {
			event.preventDefault();
			if (event.repeat) return;
			const last = tags[tags.length - 1];
			if (armed === last) remove(last);
			else setArmed(last);
			return;
		}
		if (key === "Escape" && (open || armed)) {
			event.preventDefault();
			event.stopPropagation();
			setDismissed(true);
			clearSelection();
			return;
		}
		setArmed(null);
		if (open && (key === "ArrowDown" || key === "ArrowUp")) {
			event.preventDefault();
			const direction = key === "ArrowDown" ? 1 : -1;
			const start = active ? matches.indexOf(active) : direction === 1 ? -1 : 0;
			setHighlight(
				matches[(start + direction + matches.length) % matches.length],
			);
			return;
		}
		if (key === "Enter" || key === ",") {
			event.preventDefault();
			add(active ?? text);
		}
	};
	return (
		<div className="flex flex-col gap-1.5">
			<label
				htmlFor="tags"
				className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
			>
				Tags
			</label>
			<span id="tag-help" className="sr-only">
				Use the arrow keys to choose a suggestion. Enter, comma or Tab adds a
				tag. With an empty field, press Backspace twice to remove the last tag.
			</span>
			<div className="relative">
				<fieldset
					className="scene-tags flex min-h-10 min-w-0 cursor-text flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5"
					onMouseDown={(event) => {
						if (event.target !== event.currentTarget) return;
						event.preventDefault();
						event.currentTarget.querySelector("input")?.focus();
					}}
				>
					{tags.map((tag) => (
						<div
							key={tag}
							data-selected={armed === tag}
							className="data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground inline-flex max-w-full cursor-default items-center gap-1 rounded-md bg-muted pl-2 pr-0.5 text-xs font-medium"
						>
							<span className="truncate" title={tag}>
								{tag}
							</span>
							<button
								type="button"
								onClick={() => {
									remove(tag);
									input.current?.focus();
								}}
								className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
								aria-label={`Remove ${tag}`}
							>
								<X className="h-3 w-3" />
							</button>
						</div>
					))}
					<input
						id="tags"
						aria-describedby="tag-help"
						ref={input}
						role="combobox"
						aria-autocomplete="list"
						aria-expanded={open}
						aria-controls={open ? "tag-options" : undefined}
						aria-activedescendant={
							active ? `tag-option-${matches.indexOf(active)}` : undefined
						}
						value={text}
						onChange={(e) => {
							setText(e.target.value);
							setDismissed(false);
							clearSelection();
						}}
						onKeyDown={handleKey}
						onBlur={() => add(text)}
						onClick={() => setArmed(null)}
						placeholder="Add a tag"
						className="h-6 min-w-0 flex-[1_1_7.5rem] border-0 bg-transparent p-0 text-sm placeholder:text-muted-foreground"
					/>
				</fieldset>
				<span role="status" className="sr-only">
					{armed && `${armed} selected. Press Backspace again to remove.`}
				</span>
				{open && (
					<div
						id="tag-options"
						role="listbox"
						aria-label="Suggested tags"
						className="absolute bottom-full mb-1.5 z-50 max-h-40 w-full overflow-y-auto rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10"
					>
						{matches.map((name, index) => (
							<button
								type="button"
								tabIndex={-1}
								role="option"
								key={name}
								id={`tag-option-${index}`}
								aria-selected={active === name}
								className="block w-full text-left cursor-pointer truncate rounded-md px-2 py-1 hover:bg-muted aria-selected:bg-accent aria-selected:text-accent-foreground"
								onMouseDown={(e) => e.preventDefault()}
								onClick={() => add(name)}
							>
								{name}
							</button>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
