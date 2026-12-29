import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { type ReactElement, useCallback, useState } from "react";

const dragType = "application/x-eorzea-screenshot";

type ScreenshotThumbnailProps = {
	file: File;
	id: string;
	index: number;
	count: number;
	disabled: boolean;
	onMove: (id: string, to: number) => void;
	onRemove: () => void;
};

export function ScreenshotThumbnail({
	file,
	id,
	index,
	count,
	disabled,
	onMove,
	onRemove,
}: ScreenshotThumbnailProps): ReactElement {
	const [target, setTarget] = useState(false);
	const movable = count > 1 && !disabled;
	const showPreview = useCallback(
		(image: HTMLImageElement | null) => {
			if (!image) return;
			const url = URL.createObjectURL(file);
			image.src = url;
			return () => URL.revokeObjectURL(url);
		},
		[file],
	);

	return (
		<li
			draggable={movable}
			onDragStart={(event) => {
				event.dataTransfer.effectAllowed = "move";
				event.dataTransfer.setData(dragType, id);
			}}
			onDragOver={(event) => {
				if (!movable || !event.dataTransfer.types.includes(dragType)) return;
				event.preventDefault();
				event.dataTransfer.dropEffect = "move";
				setTarget(true);
			}}
			onDragLeave={(event) => {
				if (
					!(
						event.relatedTarget instanceof Node &&
						event.currentTarget.contains(event.relatedTarget)
					)
				)
					setTarget(false);
			}}
			onDrop={(event) => {
				event.preventDefault();
				setTarget(false);
				onMove(event.dataTransfer.getData(dragType), index);
			}}
			onDragEnd={() => setTarget(false)}
			className="min-w-0 rounded-lg border border-border bg-card p-2 [&[draggable=true]]:cursor-grab data-[target=true]:ring-2 data-[target=true]:ring-accent"
			data-target={target}
		>
			<div className="relative h-24 overflow-hidden rounded-md bg-muted">
				<img
					ref={showPreview}
					alt={`Preview of ${file.name}`}
					draggable={false}
					className="pointer-events-none absolute inset-0 size-full object-contain"
				/>
				{index === 0 && (
					<span className="pointer-events-none absolute top-1 left-1 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
						Cover
					</span>
				)}
			</div>
			<div className="mt-2 flex items-center gap-2">
				<p
					className="min-w-0 flex-1 truncate text-xs text-muted-foreground"
					title={file.name}
				>
					{file.name}
				</p>
				<button
					type="button"
					aria-label={`Remove ${file.name}`}
					disabled={disabled}
					onClick={onRemove}
					className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					<X className="size-4" aria-hidden="true" />
				</button>
			</div>
			{count > 1 && (
				<div className="flex items-center justify-between text-muted-foreground">
					<button
						type="button"
						className="grid size-7 place-items-center rounded hover:bg-muted aria-disabled:opacity-30"
						aria-label={`Move ${file.name} earlier`}
						aria-disabled={disabled || index === 0}
						onClick={() => onMove(id, index - 1)}
					>
						<ArrowLeft size={15} aria-hidden="true" />
					</button>
					<span className="text-xs tabular-nums" aria-live="polite">
						{index + 1} / {count}
					</span>
					<button
						type="button"
						className="grid size-7 place-items-center rounded hover:bg-muted aria-disabled:opacity-30"
						aria-label={`Move ${file.name} later`}
						aria-disabled={disabled || index === count - 1}
						onClick={() => onMove(id, index + 1)}
					>
						<ArrowRight size={15} aria-hidden="true" />
					</button>
				</div>
			)}
		</li>
	);
}
