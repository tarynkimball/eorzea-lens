"use client";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import * as React from "react";
import {
	ComboBox as ComboBoxPrimitive,
	ComboBoxStateContext,
	composeRenderProps,
	Header as HeaderPrimitive,
	type HeaderProps,
	ListBoxItem as ListBoxItemPrimitive,
	type ListBoxItemProps,
	ListBox as ListBoxPrimitive,
	type ListBoxProps,
	ListBoxSection as ListBoxSectionPrimitive,
	type ListBoxSectionProps,
	PopoverContext,
} from "react-aria-components";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

function ComboboxInput({
	className,
	children,
	disabled = false,
	showTrigger = true,

	...props
}: React.ComponentProps<"input"> & {
	showTrigger?: boolean;
}) {
	const state = React.useContext(ComboBoxStateContext);
	const inputRef = React.useRef<HTMLInputElement>(null);

	// Keep the text box as the keyboard target while the suggestions mount.
	React.useLayoutEffect(() => {
		const input = inputRef.current;
		if (!state?.isOpen || !input) return;
		input.focus({ preventScroll: true });
		const dialog = input.closest('[data-slot="dialog-content"]');
		const group = input.closest('[data-slot="input-group"]');
		if (dialog && group) {
			const bounds = dialog.getBoundingClientRect();
			const field = group.getBoundingClientRect();
			const below = bounds.bottom - field.bottom;
			group.toggleAttribute(
				"data-open-above",
				below < 220 && field.top - bounds.top > below,
			);
		}
	}, [state?.isOpen]);

	return (
		<InputGroup className={cn("w-auto", className)}>
			<InputGroupInput
				onKeyDownCapture={(event) => {
					if (
						state?.isOpen &&
						event.key === "Escape" &&
						!event.nativeEvent.isComposing
					) {
						event.stopPropagation();
						event.preventDefault();
						state.toggle();
					}
				}}
				ref={inputRef}
				disabled={disabled}
				{...props}
			/>
			<InputGroupAddon>
				{showTrigger && (
					<button
						type="button"
						tabIndex={-1}
						data-slot="combobox-trigger"
						aria-label={
							state?.isOpen ? "Close suggestions" : "Open suggestions"
						}
						aria-expanded={state?.isOpen}
						aria-haspopup="listbox"
						disabled={disabled}
						className="grid size-6 cursor-pointer place-items-center rounded-md"
						onMouseDown={(event) => event.preventDefault()}
						onClick={() => {
							inputRef.current?.focus({ preventScroll: true });
							state?.toggle(null, "manual");
						}}
					>
						<ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
					</button>
				)}
			</InputGroupAddon>
			{children}
		</InputGroup>
	);
}

// Keep the list inside the dialog's focus scope. The collection builder also
// renders these children without a state provider to register the options.
function ComboboxInlineContent({
	children,
}: {
	children: React.ReactNode;
}): React.ReactElement | null {
	const state = React.useContext(ComboBoxStateContext);
	const popover = React.useContext(PopoverContext);
	if (!state) return <>{children}</>;
	if (!state.isOpen) return null;
	return (
		<section
			ref={popover && "ref" in popover ? popover.ref : undefined}
			data-slot="combobox-content"
			className="absolute inset-x-0 top-full z-50 mt-1.5 [[data-open-above]+&]:top-auto [[data-open-above]+&]:bottom-full [[data-open-above]+&]:mb-1.5 overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10"
		>
			{children}
		</section>
	);
}

function ComboboxList<T extends object>({
	className,
	...props
}: ListBoxProps<T>) {
	return (
		<ListBoxPrimitive
			data-slot="combobox-list"
			className={cn(
				"group/combobox-content no-scrollbar max-h-[inherit] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
				className,
			)}
			{...props}
		/>
	);
}

function ComboboxItem<T extends object>({
	className,
	children,
	...props
}: ListBoxItemProps<T>) {
	return (
		<ListBoxItemPrimitive
			data-slot="combobox-item"
			textValue={typeof children === "string" ? children : undefined}
			className={cn(
				"relative flex w-full cursor-default items-center gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-focused:bg-accent data-focused:text-foreground not-data-[variant=destructive]:data-focused:**:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				className,
			)}
			{...props}
		>
			{composeRenderProps(children, (children, { isSelected }) => (
				<>
					{children}
					<span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
						{isSelected ? <CheckIcon className="pointer-events-none" /> : null}
					</span>
				</>
			))}
		</ListBoxItemPrimitive>
	);
}

function ComboboxGroup<T extends object>({
	className,
	...props
}: ListBoxSectionProps<T>) {
	return (
		<ListBoxSectionPrimitive
			data-slot="combobox-group"
			className={cn(className)}
			{...props}
		/>
	);
}

function ComboboxLabel({ className, ...props }: HeaderProps) {
	return (
		<HeaderPrimitive
			data-slot="combobox-label"
			className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
			{...props}
		/>
	);
}

function ComboboxEmpty({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="combobox-empty"
			className={cn(
				"hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
				className,
			)}
			{...props}
		/>
	);
}

export {
	ComboBoxPrimitive as Combobox,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInlineContent,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
};
