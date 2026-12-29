import { Button } from "@/components/ui/button";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";
import { Dialog, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { sceneImageAlt } from "../image-alt";
import { SceneLabels, type SceneLabelsProps } from "./scene-labels";

export function LightboxPhoto({
	scene,
	activeTags,
	onTagClick,
	isOpen,
	setIsOpen,
}: SceneLabelsProps & { isOpen: boolean; setIsOpen: (open: boolean) => void }) {
	return (
		<Dialog
			isOpen={isOpen}
			onOpenChange={setIsOpen}
			showCloseButton={false}
			className="max-w-4xl w-full max-h-[92vh] p-0 overflow-y-auto"
		>
			<div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_280px]">
				<div className="bg-black flex items-center justify-center min-h-80">
					{isOpen && (
						<Carousel aria-label="Scene photos" className="w-full">
							<CarouselContent>
								{scene.images.map((img, index) => (
									<CarouselItem
										aria-label={`${index + 1} of ${scene.images.length}`}
										key={img.id}
									>
										<img
											src={img.url}
											alt={sceneImageAlt(scene, img)}
											className="w-full h-full object-contain max-h-[80vh]"
										/>
									</CarouselItem>
								))}
							</CarouselContent>
							{scene.images.length > 1 && (
								<>
									<CarouselPrevious
										variant="ghost"
										className={"cursor-pointer left-4"}
									/>
									<CarouselNext
										className={"cursor-pointer right-4"}
										variant="ghost"
									/>
								</>
							)}
						</Carousel>
					)}
				</div>
				<div className="flex flex-col gap-4 p-6 overflow-y-auto bg-card border-l border-border">
					<DialogTitle className="font-(family-name:--font-heading) text-base font-semibold tracking-wide text-accent leading-snug pr-6">
						{scene.title}
					</DialogTitle>
					{scene.author && (
						<p className="text-muted-foreground text-xs">by {scene.author}</p>
					)}
					{scene.description && (
						<p className="text-muted-foreground text-xs leading-relaxed">
							{scene.description}
						</p>
					)}

					<Separator className="opacity-30" />

					<SceneLabels
						scene={scene}
						activeTags={activeTags}
						onTagClick={(tag, location) => {
							onTagClick(tag, location);
							setIsOpen(false);
						}}
					/>
					<span className="text-muted-foreground text-[10px] font-sans mt-auto">
						{scene.createdAt.toLocaleDateString()}
					</span>

					<Button
						variant="secondary"
						size="sm"
						onClick={() => setIsOpen(false)}
						className="w-full"
					>
						Close
					</Button>
				</div>
			</div>
		</Dialog>
	);
}
