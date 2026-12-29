"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { type ReactElement, useMemo, useState } from "react";
import { useFilter } from "react-aria-components";
import { useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/ui/button";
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
import { scenesQueryOptions } from "../hooks/useScene";
import { useServers } from "../hooks/useServers";
import { createScene, presignImageUpload } from "../server/scenes.function";
import { groupServers } from "../server-groups";
import type { CreateSceneImageInput, SceneType } from "../types/scene";
import { groupZones, zoneTerms } from "../zones";
import { ImageDropzone } from "./image-drop-zone";
import { ScreenshotThumbnail } from "./screenshot-thumbnail";
import { TagInput } from "./tag-input";

const labelClassName =
	"text-[10px] font-sans tracking-widest uppercase text-muted-foreground";
const pickerClassName =
	"scene-picker h-10 w-full rounded-md bg-background dark:bg-background [&>input]:pl-3 [&_button]:border-0 [&_button]:bg-transparent [&_svg]:text-foreground";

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

export function NewSceneDialog(): ReactElement {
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
	const { data: locations = [] } = useLocations();
	const { data: servers = [] } = useServers();
	const [open, setOpen] = useState(false);

	const [tags, setTags] = useState<string[]>([]);
	const selectableLocations = useMemo(() => {
		if (sceneType === "PHOTO_STUDIO") {
			return locations.filter(
				(location) => location.category === "HOUSING_DISTRICT",
			);
		}
		return locations;
	}, [locations, sceneType]);

	// Filter before grouping so opening the full list and typing never mixes
	// React Aria section nodes with React Stately's filtered childNodes objects.
	const [zoneQuery, setZoneQuery] = useState("");
	const { contains } = useFilter({ sensitivity: "base" });
	const locationGroups = useMemo(() => {
		return groupZones(
			locations.filter((item) =>
				zoneTerms(item).some((term) => contains(term, zoneQuery.trim())),
			),
		);
	}, [locations, zoneQuery, contains]);
	const regionCodes = useMemo(
		() => new Set(servers.map((server) => server.region.toLowerCase())),
		[servers],
	);
	const [serverQuery, setServerQuery] = useState("");
	const serverGroups = useMemo(() => {
		const term = serverQuery.trim().toLowerCase();
		const options = servers
			.map((server) => ({
				...server,
				label: `${server.name} · ${server.dataCenter} · ${server.region}`,
			}))
			.filter((server) =>
				regionCodes.has(term)
					? server.region.toLowerCase() === term
					: server.label.toLowerCase().includes(term),
			);
		return Array.from(groupServers(options), ([id, items]) => ({ id, items }));
	}, [servers, regionCodes, serverQuery]);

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

	const submit = handleSubmit(
		async ({ files, serverId, ...scene }) => {
			try {
				const images = await Promise.all(
					files.map(({ file }) => uploadFile(file)),
				);
				await createScene({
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
				await queryClient.invalidateQueries({
					queryKey: scenesQueryOptions().queryKey,
				});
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
		<>
			<Button size="sm" aria-haspopup="dialog" onPress={() => setOpen(true)}>
				<Upload className="h-3.5 w-3.5" /> Upload
			</Button>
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
									const nextType = e.target.value as SceneType;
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
								<Combobox
									className="relative"
									items={locationGroups}
									onOpenChange={(open, trigger) => {
										if (!open || trigger === "manual") setZoneQuery("");
									}}
									{...pickerProps("locationId")}
									allowsEmptyCollection
									aria-label="Location"
								>
									<ComboboxInput
										id="location"
										placeholder="Select a zone"
										onInput={(event) => setZoneQuery(event.currentTarget.value)}
										className={pickerClassName}
									/>
									<ComboboxInlineContent>
										<section
											aria-label="Location suggestions"
											className="max-h-[inherit]"
										>
											<ComboboxList
												className="max-h-52"
												renderEmptyState={() => (
													<ComboboxEmpty>No zone found.</ComboboxEmpty>
												)}
											>
												{(group: (typeof locationGroups)[number]) => (
													<ComboboxGroup
														key={group.id}
														className="border-b border-border last:border-0"
														id={group.id}
													>
														<ComboboxLabel>{group.id}</ComboboxLabel>
														{group.items.map((item) => (
															<ComboboxItem key={item.id} id={item.id}>
																{item.name}
															</ComboboxItem>
														))}
													</ComboboxGroup>
												)}
											</ComboboxList>
										</section>
									</ComboboxInlineContent>
								</Combobox>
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
											{selectableLocations.map((loc) => (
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
								<Combobox
									className="relative"
									aria-label="Server"
									menuTrigger="focus"
									allowsEmptyCollection
									{...pickerProps("serverId")}
									items={serverGroups}
									onOpenChange={(open, trigger) => {
										if (!open || trigger === "manual") setServerQuery("");
									}}
								>
									<ComboboxInput
										id="server"
										onInput={(event) =>
											setServerQuery(event.currentTarget.value)
										}
										className={pickerClassName}
										placeholder="Search server, data center, or region…"
									/>
									<ComboboxInlineContent>
										<section
											aria-label="Server suggestions"
											className="max-h-[inherit]"
										>
											<ComboboxList
												className="max-h-52"
												renderEmptyState={() => (
													<ComboboxEmpty>No servers found.</ComboboxEmpty>
												)}
											>
												{({
													id: label,
													items: worlds,
												}: (typeof serverGroups)[number]) => (
													<ComboboxGroup
														key={label}
														id={label}
														className="border-b border-border last:border-0"
													>
														<ComboboxLabel>{label}</ComboboxLabel>
														{worlds.map((server) => (
															<ComboboxItem
																key={server.id}
																id={server.id}
																textValue={server.label}
															>
																{server.name}
															</ComboboxItem>
														))}
													</ComboboxGroup>
												)}
											</ComboboxList>
										</section>
									</ComboboxInlineContent>
								</Combobox>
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
		</>
	);
}
