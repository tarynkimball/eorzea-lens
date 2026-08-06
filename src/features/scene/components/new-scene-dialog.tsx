"use client";
import { useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxChipsInput,
	ComboboxCollection,
	ComboboxContent,
	ComboboxGroup,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxSeparator,
	ComboboxValue,
	useComboboxAnchor,
} from "@/components/ui/combobox";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Location } from "@/generated/prisma/client";
import { useLocations } from "../hooks/useLocations";
import { createScene, presignImageUpload } from "../server/scenes.function";
import type { CreateSceneImageInput } from "../types/scene";
import ImageDropzone from "./image-drop-zone";

export default function NewSceneDialog() {
	const queryClient = useQueryClient();
	const { data: locations } = useLocations();
	console.log(locations);
	const [open, setOpen] = useState(false);

	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [files, setFiles] = useState<File[]>([]);
	const [submitting, setSubmitting] = useState(false);

	const locationGroups = useMemo(() => {
		const map = new Map<string, Location[]>();
		for (const item of locations) {
			const existing = map.get(item.expansion);
			if (existing) {
				existing.push(item);
			} else {
				map.set(item.expansion, [item]);
			}
		}
		return Array.from(map.entries()).map(([expansion, items]) => ({
			expansion,
			items,
		}));
	}, [locations]);

	function handleFileSelect(files: FileList) {
		setFiles(Array.from(files));
	}

	async function uploadFile(file: File): Promise<CreateSceneImageInput> {
		try {
			const { uploadUrl, key, publicUrl } = await presignImageUpload({
				data: { fileName: file.name, mimeType: file.type },
			});

			const res = await fetch(uploadUrl, {
				method: "PUT",
				headers: { "Content-Type": file.type },
				body: file,
			});

			if (!res.ok) {
				const bodyText = await res.text().catch(() => "");
				throw new Error(
					`Failed to upload ${file.name}: ${res.status} ${res.statusText}${bodyText ? ` - ${bodyText}` : ""}`,
				);
			}

			return {
				key,
				url: publicUrl,
				mimeType: file.type,
				size: file.size,
			};
		} catch (err) {
			console.error("uploadFile failed", { fileName: file.name, error: err });
			throw new Error(
				`Failed to upload ${file.name}: ${err instanceof Error ? err.message : String(err)}`,
			);
		}
	}

	async function handleSubmit(e: React.FormEvent) {
		//TODO: Make this a form and use react-hook-form for validation
		e.preventDefault();

		if (!title.trim()) {
			console.log("No title");
			return;
		}
		if (files.length === 0) {
			console.log("No Files selected");
			return;
		}

		setSubmitting(true);
		try {
			const uploadedImages = await Promise.all(files.map(uploadFile));

			await createScene({
				data: {
					title: title.trim(),
					description: description || undefined,
					images: uploadedImages,
					tags: [],
				},
			}).then((_scene) => {
				setOpen(false);
				queryClient.invalidateQueries({ queryKey: ["scenes"] });
			});
		} catch (err) {
			console.error("Scene creation failed", err);
		} finally {
			setSubmitting(false);
		}
	}

	const anchor = useComboboxAnchor();

	return (
		<>
			<Button size="sm" onClick={() => setOpen(true)}>
				<Upload className="h-3.5 w-3.5" /> Upload
			</Button>
			<Dialog
				isOpen={open}
				onOpenChange={setOpen}
				showCloseButton={false}
				className="max-w-2xl max-h-[92vh] overflow-y-auto p-0"
			>
				<DialogHeader className="px-6 pt-6 pb-4">
					<DialogTitle>Upload Screenshot</DialogTitle>
				</DialogHeader>
				<div className="px-6 pb-6 flex flex-col gap-5">
					<ImageDropzone onFilesSelected={handleFileSelect} />
					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="title"
							className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
						>
							Title <span className="text-accent">*</span>
						</label>
						<Input
							id="title"
							type="text"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="description"
							className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
						>
							Description
						</label>
						<Textarea
							id="description"
							placeholder="Describe the location, lighting conditions, tips for other photographers…"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
						/>
					</div>

					{/* Tags */}
					<div className="flex flex-col gap-3">
						<label
							htmlFor="tag"
							className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
						>
							Tags
						</label>
						{/* Custom tag input */}
						<div className="flex gap-2">
							<Combobox aria-label="Tags" multiple items={locationGroups}>
								<ComboboxChips ref={anchor} className="w-full max-w-xs">
									<ComboboxValue>
										{(values) => (
											<React.Fragment>
												{values.map((value: string) => (
													<ComboboxChip key={value}>{value}</ComboboxChip>
												))}
												<ComboboxChipsInput />
											</React.Fragment>
										)}
									</ComboboxValue>
								</ComboboxChips>
								<ComboboxContent>
									<ComboboxList>
										{(group, index) => (
											<ComboboxGroup key={group.value} items={group.items}>
												<ComboboxLabel>{group.value}</ComboboxLabel>
												<ComboboxCollection>
													{(item) => (
														<ComboboxItem key={item} value={item}>
															{item}
														</ComboboxItem>
													)}
												</ComboboxCollection>
												{index < locations.length - 1 && <ComboboxSeparator />}
											</ComboboxGroup>
										)}
									</ComboboxList>
								</ComboboxContent>
							</Combobox>
						</div>
					</div>

					<Button
						onClick={handleSubmit}
						className="w-full"
						disabled={submitting}
					>
						Add Scene
					</Button>
				</div>
			</Dialog>
		</>
	);
}
