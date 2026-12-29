import { Upload } from "lucide-react";
import { type ReactElement, useState } from "react";
import { cn } from "@/lib/utils";

export function ImageDropzone({
	onFilesSelected,
	imagePreview,
}: {
	onFilesSelected: (files: File[]) => void;
	imagePreview?: string;
}): ReactElement {
	const [isDragging, setIsDragging] = useState(false);
	return (
		<section
			aria-label="Screenshot attachments"
			onDragOver={(event) => {
				event.preventDefault();
				setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={(event) => {
				event.preventDefault();
				setIsDragging(false);
				if (event.dataTransfer.files.length)
					onFilesSelected(Array.from(event.dataTransfer.files));
			}}
			className={cn(
				"flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center",
				isDragging ? "border-accent bg-accent/10" : "border-border",
			)}
		>
			{imagePreview ? (
				<img
					src={imagePreview}
					alt="Preview"
					className="max-h-56 w-full rounded-md object-cover"
				/>
			) : (
				<>
					<Upload aria-hidden="true" className="size-8 text-muted-foreground" />
					<p className="text-sm" id="attachment-help">
						Drop screenshots here or paste an image
					</p>
				</>
			)}
			<label className="relative cursor-pointer overflow-hidden rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted focus-within:ring-2 focus-within:ring-accent">
				{imagePreview ? "Change screenshot" : "Browse files"}
				<input
					id="images"
					type="file"
					multiple
					accept="image/*"
					aria-describedby={imagePreview ? undefined : "attachment-help"}
					className="absolute inset-0 size-full cursor-pointer opacity-0"
					onChange={(event) => {
						const input = event.currentTarget;
						if (input.files?.length) onFilesSelected(Array.from(input.files));
						input.value = "";
					}}
				/>
			</label>
			<p className="text-xs text-muted-foreground">
				Required · PNG · JPG · WEBP
			</p>
		</section>
	);
}
