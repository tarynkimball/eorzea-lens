"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { type ReactElement, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { tagOptions } from "../hooks/tag-options";
import { useLocations } from "../hooks/useLocations";
import { lastUploadKey, refreshAfterUpload } from "../hooks/useScene";
import { useServers } from "../hooks/useServers";
import { createScene, presignImageUpload } from "../server/scenes.function";
import type { CreateSceneImageInput } from "../types/scene";
import { ImageDropzone } from "./image-drop-zone";
import { ScenePicker } from "./scene-picker";
import { ScreenshotThumbnail } from "./screenshot-thumbnail";
import { TagInput } from "./tag-input";

const uploadFile = async (file: File): Promise<CreateSceneImageInput> => {
	const { uploadUrl, key, publicUrl } = await presignImageUpload({
		data: { fileName: file.name, mimeType: file.type },
	});
	const response = await fetch(uploadUrl, {
		method: "PUT",
		headers: { "Content-Type": file.type },
		body: file,
	});
	if (!response.ok) throw new Error("Image upload failed");
	return { key, url: publicUrl, mimeType: file.type, size: file.size };
};

const labelClassName =
	"text-[10px] font-sans tracking-widest uppercase text-muted-foreground";
const sceneSchema = z
	.object({
		title: z.string().trim().min(1, "Title is required"),
		description: z.string(),
		sceneType: z.enum(["OVERWORLD", "PHOTO_STUDIO"]),
		locationId: z.number().positive("Select a location"),
		serverId: z.number(),
		files: z
			.array(z.object({ id: z.string(), file: z.file() }))
			.min(1, "Select at least one image"),
	})
	.refine((data) => data.sceneType !== "PHOTO_STUDIO" || data.serverId > 0, {
		path: ["serverId"],
		message: "Select a server",
	});
type SceneForm = z.infer<typeof sceneSchema>;

export function NewSceneForm({
	open,
	setOpen,
}: {
	open: boolean;
	setOpen: (open: boolean) => void;
}): ReactElement {
	const {
		register,
		handleSubmit,
		setValue,
		watch,
		reset,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<SceneForm>({
		shouldFocusError: false,
		resolver: zodResolver(sceneSchema),
		defaultValues: {
			title: "",
			description: "",
			sceneType: "OVERWORLD",
			locationId: 0,
			serverId: 0,
			files: [],
		},
	});
	const [sceneType, locationId, files, serverId] = watch([
		"sceneType",
		"locationId",
		"files",
		"serverId",
	]);
	const pickerProps = (name: "locationId" | "serverId") => ({
		isRequired: true,
		isInvalid: !!errors[name],
		selectedKey: (name === "locationId" ? locationId : serverId) || null,
		onSelectionChange: (key: string | number | null) =>
			setValue(name, Number(key), { shouldValidate: true }),
	});
	const queryClient = useQueryClient();
	const { data: locations = [] } = useLocations(open);
	const { data: servers = [] } = useServers(
		open && sceneType === "PHOTO_STUDIO",
	);

	const [tags, setTags] = useState<string[]>([]);
	const districts = useMemo(
		() =>
			locations.filter((location) => location.category === "HOUSING_DISTRICT"),
		[locations],
	);

	const handleFileSelect = (selection: File[]) => {
		const additions = selection
			.filter((file) => file.type.startsWith("image/"))
			.map((file) => ({ id: crypto.randomUUID(), file }));
		if (!additions.length) return;
		setValue("files", [...files, ...additions], { shouldValidate: true });
	};

	const moveFile = (id: string, to: number) => {
		const from = files.findIndex((item) => item.id === id);
		if (isSubmitting || from < 0 || from === to || to < 0 || to >= files.length)
			return;
		const next = files.slice();
		const [moved] = next.splice(from, 1);
		next.splice(to, 0, moved);
		setValue("files", next, { shouldDirty: true });
	};

	const removeFile = (id: string) => {
		setValue(
			"files",
			files.filter((item) => item.id !== id),
			{ shouldValidate: true },
		);
		document.getElementById("images")?.focus();
	};

	const submit = handleSubmit(
		async ({ files, serverId, ...scene }) => {
			try {
				const images = await Promise.all(
					files.map(({ file }) => uploadFile(file)),
				);
				const saved = await createScene({
					data: {
						...scene,
						images,
						tags,
						serverId: scene.sceneType === "PHOTO_STUDIO" ? serverId : undefined,
					},
				});
				reset();

				setTags([]);
				void queryClient.invalidateQueries({ queryKey: tagOptions.queryKey });
				setOpen(false);
				queryClient.setQueryData(lastUploadKey, saved);
				refreshAfterUpload(queryClient);
			} catch {
				setError("root", {
					message:
						"Could not save the scene. Check your connection and try again.",
				});
			}
		},
		(invalid) => {
			const target = invalid.files
				? "images"
				: invalid.title
					? "title"
					: invalid.locationId
						? "location"
						: "server";
			document.getElementById(target)?.focus();
		},
	);
	const errorMessage =
		errors.files?.message ??
		errors.title?.message ??
		errors.locationId?.message ??
		errors.serverId?.message ??
		errors.root?.message;

	return (
		<div
			className="contents"
			onPaste={(event) => {
				const images = Array.from(event.clipboardData.files);
				if (images.some((file) => file.type.startsWith("image/"))) {
					event.preventDefault();
					handleFileSelect(images);
				}
			}}
		>
			<Dialog
				isOpen={open}
				onOpenChange={setOpen}
				className="max-w-2xl max-h-[92vh] overflow-y-auto p-0"
			>
				<DialogHeader className="px-6 pt-6 pb-4">
					<DialogTitle>Upload Screenshot</DialogTitle>
				</DialogHeader>
				<div className="px-6 pb-6 flex flex-col gap-5">
					<ImageDropzone onFilesSelected={handleFileSelect} />
					<span role="status" className="sr-only">
						{files.length} {files.length === 1 ? "screenshot" : "screenshots"}{" "}
						selected. {files.length > 0 && `Cover: ${files[0].file.name}`}
					</span>
					{files.length > 0 && (
						<ul
							aria-label="Selected screenshots"
							className="grid grid-cols-2 gap-3 sm:grid-cols-4"
						>
							{files.map(({ id, file }, index) => (
								<ScreenshotThumbnail
									key={id}
									id={id}
									index={index}
									count={files.length}
									disabled={isSubmitting}
									onMove={moveFile}
									file={file}
									onRemove={() => removeFile(id)}
								/>
							))}
						</ul>
					)}
					<div className="flex flex-col gap-1.5">
						<label htmlFor="title" className={labelClassName}>
							Title <span className="text-accent">*</span>
						</label>
						<Input
							id="title"
							required
							aria-invalid={!!errors.title}
							type="text"
							{...register("title")}
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<label htmlFor="description" className={labelClassName}>
							Description
						</label>
						<Textarea
							id="description"
							placeholder="Describe the location, lighting conditions, tips for other photographers…"
							{...register("description")}
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<label htmlFor="sceneType" className={labelClassName}>
							Scene Type
						</label>
						<select
							id="sceneType"
							value={sceneType}
							onChange={(e) => {
								const nextType = e.target.value;
								if (nextType !== "OVERWORLD" && nextType !== "PHOTO_STUDIO")
									return;
								setValue("sceneType", nextType);
								setValue("locationId", 0);
								if (nextType === "OVERWORLD") {
									setValue("serverId", 0);
								}
							}}
							className="h-10 rounded-md border border-input bg-background px-3 text-sm"
						>
							<option value="OVERWORLD">Overworld</option>
							<option value="PHOTO_STUDIO">Photo Studio</option>
						</select>
					</div>

					<div className="flex flex-col gap-1.5">
						<label htmlFor="location" className={labelClassName}>
							Location{" "}
							<span aria-hidden="true" className="text-accent">
								*
							</span>
						</label>
						{sceneType === "OVERWORLD" ? (
							<ScenePicker
								label="Location"
								options={locations}
								{...pickerProps("locationId")}
							/>
						) : (
							<Select
								aria-label="Residential location"
								{...pickerProps("locationId")}
								placeholder="Residential Locations"
							>
								<SelectTrigger
									id="location"
									className="data-[size=default]:h-10 rounded-md bg-background pl-3 dark:bg-background [&_svg]:text-foreground"
								>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectGroup>
										{districts.map((loc) => (
											<SelectItem key={loc.id} id={loc.id}>
												{loc.name}
											</SelectItem>
										))}
									</SelectGroup>
								</SelectContent>
							</Select>
						)}
					</div>

					{sceneType === "PHOTO_STUDIO" && (
						<div className="flex flex-col gap-1.5">
							<label htmlFor="server" className={labelClassName}>
								Server <span className="text-accent">*</span>
							</label>
							<ScenePicker
								label="Server"
								options={servers}
								{...pickerProps("serverId")}
							/>
						</div>
					)}

					<TagInput tags={tags} onChange={setTags} />
					{errorMessage && <p role="alert">{errorMessage}</p>}
					<Button
						onPress={() => void submit()}
						className="w-full"
						isDisabled={isSubmitting}
					>
						{isSubmitting ? "Saving scene…" : "Add Scene"}
					</Button>
				</div>
			</Dialog>
		</div>
	);
}
