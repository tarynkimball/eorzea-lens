"use client";
import { useQueryClient } from "@tanstack/react-query";
import { Upload, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxGroup,
	ComboboxInput,
	ComboboxItem,
	ComboboxLabel,
	ComboboxList,
	ComboboxSeparator,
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
import { useLocations } from "../hooks/useLocations";
import { useServers } from "../hooks/useServers";
import { createScene, presignImageUpload } from "../server/scenes.function";
import {
	type CreateSceneImageInput,
	type SceneType,
	validateSceneCreationInput,
} from "../types/scene";
import ImageDropzone from "./image-drop-zone";

export default function NewSceneDialog() {
	const queryClient = useQueryClient();
	const { data: locations = [] } = useLocations();
	const { data: servers = [] } = useServers();
	const [open, setOpen] = useState(false);
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [files, setFiles] = useState<File[]>([]);
	const [sceneType, setSceneType] = useState<SceneType>("OVERWORLD");
	const [locationId, setLocationId] = useState<number>(0);
	const [serverId, setServerId] = useState<number>(0);
	const [serverSearch, setServerSearch] = useState("");
	const [tagInput, setTagInput] = useState("");
	const [tags, setTags] = useState<string[]>([]);
	const [submitting, setSubmitting] = useState(false);

	const selectableLocations = useMemo(() => {
		if (sceneType === "PHOTO_STUDIO") {
			return locations.filter(
				(location) => location.category === "HOUSING_DISTRICT",
			);
		}
		return locations;
	}, [locations, sceneType]);

	const locationGroups = useMemo(() => {
		const map = new Map<string, typeof locations>();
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

	const serverOptions = useMemo(
		() =>
			servers.map((server) => ({
				...server,
				label: `${server.name} · ${server.dataCenter} · ${server.region}`,
			})),
		[servers],
	);

	const matchingServer = useMemo(
		() =>
			serverOptions.find(
				(server) =>
					server.id === serverId ||
					server.label.toLowerCase() === serverSearch.trim().toLowerCase() ||
					server.name.toLowerCase() === serverSearch.trim().toLowerCase(),
			) ?? null,
		[serverId, serverOptions, serverSearch],
	);

	function handleFileSelect(files: FileList) {
		setFiles(Array.from(files));
	}

	function addTag() {
		const nextTag = tagInput.trim();
		if (!nextTag) return;
		setTags((current) =>
			current.includes(nextTag) ? current : [...current, nextTag],
		);
		setTagInput("");
	}

	function removeTag(tagToRemove: string) {
		setTags((current) => current.filter((tag) => tag !== tagToRemove));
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
		e.preventDefault();

		if (!title.trim()) {
			console.log("No title");
			return;
		}
		if (files.length === 0) {
			console.log("No Files selected");
			return;
		}

		const selectedLocation = locations.find((item) => item.id === locationId);
		if (sceneType === "PHOTO_STUDIO" && !selectedLocation) {
			console.log("No residential location selected");
			return;
		}

		setSubmitting(true);
		try {
			const uploadedImages = await Promise.all(files.map(uploadFile));
			validateSceneCreationInput({
				title,
				description,
				images: uploadedImages,
				tags,
				sceneType,
				locationId: locationId || undefined,
				serverId:
					sceneType === "PHOTO_STUDIO" ? serverId || undefined : undefined,
				locationCategory: selectedLocation?.category,
			});

			await createScene({
				data: {
					title: title.trim(),
					description: description || undefined,
					images: uploadedImages,
					tags,
					sceneType,
					locationId: locationId || undefined,
					serverId:
						sceneType === "PHOTO_STUDIO" ? serverId || undefined : undefined,
				},
			}).then((_scene) => {
				setOpen(false);
				setTitle("");
				setDescription("");
				setFiles([]);
				setSceneType("OVERWORLD");
				setLocationId(0);
				setServerId(0);
				setServerSearch("");
				setTags([]);
				setTagInput("");
				queryClient.invalidateQueries({ queryKey: ["scenes"] });
			});
		} catch (err) {
			console.error("Scene creation failed", err);
		} finally {
			setSubmitting(false);
		}
	}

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

					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="sceneType"
							className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
						>
							Scene Type
						</label>
						<select
							id="sceneType"
							value={sceneType}
							onChange={(e) => {
								const nextType = e.target.value as SceneType;
								setSceneType(nextType);
								if (nextType === "OVERWORLD") {
									setServerId(0);
									setServerSearch("");
								}
							}}
							className="h-10 rounded-md border border-input bg-background px-3 text-sm"
						>
							<option value="OVERWORLD">Overworld</option>
							<option value="PHOTO_STUDIO">Photo Studio</option>
						</select>
					</div>

					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="location"
							className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
						>
							Location
						</label>
						{sceneType === "OVERWORLD" ? (
							<Combobox allowsEmptyCollection aria-label="Location">
								<ComboboxInput placeholder="Select a zone" />
								<ComboboxContent>
									<ComboboxList
										renderEmptyState={() => (
											<ComboboxEmpty>No zone found.</ComboboxEmpty>
										)}
									>
										{locationGroups.map((group, index) => (
											<ComboboxGroup key={group.expansion} id={group.expansion}>
												<ComboboxLabel>{group.expansion}</ComboboxLabel>
												{group.items.map((item) => (
													<ComboboxItem key={item.id} id={item.name}>
														{item.name}
													</ComboboxItem>
												))}
												{index < locationGroups.length - 1 && (
													<ComboboxSeparator />
												)}
											</ComboboxGroup>
										))}
									</ComboboxList>
								</ComboboxContent>
							</Combobox>
						) : (
							<Select placeholder="Residential Locations">
								<SelectTrigger>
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
							<label
								htmlFor="server"
								className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
							>
								Server <span className="text-accent">*</span>
							</label>
							<input
								id="server"
								list="server-options"
								value={matchingServer ? matchingServer.label : serverSearch}
								onChange={(e) => {
									const nextValue = e.target.value;
									setServerSearch(nextValue);
									const nextServer = serverOptions.find(
										(server) =>
											server.label.toLowerCase() ===
												nextValue.trim().toLowerCase() ||
											server.name.toLowerCase() ===
												nextValue.trim().toLowerCase(),
									);
									setServerId(nextServer?.id ?? 0);
								}}
								placeholder="Search server…"
								className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none"
							/>
							<datalist id="server-options">
								{serverOptions.map((server) => (
									<option key={server.id} value={server.label} />
								))}
							</datalist>
						</div>
					)}

					<div className="flex flex-col gap-3">
						<label
							htmlFor="tags"
							className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground"
						>
							Tags
						</label>
						<div className="flex min-h-10 flex-wrap items-center gap-2 rounded-md border border-input bg-background px-2 py-2">
							{tags.map((tag) => (
								<div
									key={tag}
									className="flex items-center gap-1 rounded-sm bg-muted px-2 py-1 text-xs font-medium"
								>
									<span>{tag}</span>
									<button
										type="button"
										onClick={() => removeTag(tag)}
										className="inline-flex items-center justify-center rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
										aria-label={`Remove ${tag}`}
									>
										<X className="h-3 w-3" />
									</button>
								</div>
							))}
							<Input
								id="tags"
								value={tagInput}
								onChange={(e) => setTagInput(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter" || e.key === "," || e.key === "Tab") {
										e.preventDefault();
										addTag();
									}
								}}
								onBlur={addTag}
								placeholder="Add a tag"
								className="min-w-[120px] flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
							/>
						</div>
					</div>

					<Button
						onClick={handleSubmit}
						className="w-full"
						isDisabled={submitting}
					>
						Add Scene
					</Button>
				</div>
			</Dialog>
		</>
	);
}
