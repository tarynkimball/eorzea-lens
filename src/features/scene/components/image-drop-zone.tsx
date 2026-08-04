import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export default function ImageDropzone({
	onFilesSelected,
	imagePreview,
}: {
	onFilesSelected: (files: FileList) => void;
	imagePreview?: string;
}) {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);

	const openFileDialog = () => fileInputRef.current?.click();

	const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
		e.preventDefault();
		setIsDragging(false);
		if (e.dataTransfer.files?.length) {
			onFilesSelected(e.dataTransfer.files);
		}
	};

	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files?.length) {
			onFilesSelected(e.target.files);
		}
	};

	return (
		<button
			type="button"
			aria-label="Upload screenshot. Drag and drop an image here, or click to browse files."
			onClick={openFileDialog}
			onDragOver={(e) => {
				e.preventDefault();
				setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={handleDrop}
			className={cn(
				"w-full rounded-lg border-2 border-dashed cursor-pointer transition-all text-center",
				"focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
				isDragging
					? "border-accent/70 bg-accent/8"
					: "border-border hover:border-accent/40 hover:bg-muted/30",
				"py-8 px-4",
			)}
		>
			{imagePreview ? (
				<div className="flex flex-col items-center gap-1.5">
					<img
						src={imagePreview}
						alt="Preview"
						className="w-full max-h-56 object-cover rounded-md"
					/>
					<span className="text-muted-foreground text-[11px]">
						Click to change
					</span>
				</div>
			) : (
				<div className="flex flex-col items-center gap-2">
					<Upload
						className="h-8 w-8 text-muted-foreground/40"
						aria-hidden="true"
					/>
					<p className="text-foreground text-sm">
						Drop screenshot or click to browse
					</p>
					<p className="text-muted-foreground text-xs">PNG · JPG · WEBP</p>
				</div>
			)}

			<input
				ref={fileInputRef}
				id="images"
				type="file"
				accept="image/*"
				multiple
				onChange={handleFileSelect}
				className="sr-only"
				tabIndex={-1}
				aria-hidden="true"
			/>
		</button>
	);
}
