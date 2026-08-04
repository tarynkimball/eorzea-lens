import { Button } from "@/components/ui/button";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";
import { Dialog } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { SceneWithRelations } from "../types/scene";

export default function LightboxPhoto({
	scene,
	onTagClick,
	isOpen,
	setIsOpen,
}: {
	scene: SceneWithRelations;
	onTagClick: (tag: string) => void;
	isOpen: boolean;
	setIsOpen: (open: boolean) => void;
}) {
	return (
		<Dialog
			isOpen={isOpen}
			onOpenChange={setIsOpen}
			showCloseButton={false}
			className="max-w-4xl w-full p-0 overflow-hidden"
		>
			<div className="grid grid-cols-[1fr_280px]">
				<div className="bg-black flex items-center justify-center min-h-80">
					{isOpen && (
						<Carousel className="w-full">
							<CarouselContent>
								{scene.images.map((img, _index) => (
									<CarouselItem key={img.id}>
										<img
											src={img.url}
											alt={scene.title}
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
					<h2 className="font-(family-name:--font-heading) text-base font-semibold tracking-wide text-accent leading-snug pr-6">
						{scene.title}
					</h2>
					{/* TODO: Implement a user flow to save who creates scenes */}
					{/* {scene.photographer && (
							<p className="text-muted-foreground text-xs">
								by{' '}
								<span className="text-accent">
								{scene.photographer}
								</span>
							</p>
							)} */}

					{scene.description && (
						<p className="text-muted-foreground text-xs leading-relaxed">
							{scene.description}
						</p>
					)}

					<Separator className="opacity-30" />

					<div className="flex flex-wrap gap-1.5">
						<button
							type="button"
							// onClick={() => { onTagClick(tag); onClose() }}
							className="inline-flex items-center rounded-full border border-border bg-accent/10 text-accent/70 hover:bg-accent/20 hover:text-accent hover:border-accent/40 px-2.5 py-0.5 text-[11px] font-sans transition-all cursor-pointer"
						>
							{scene.location.name}
						</button>
						{scene.tags.map((tag) => (
							<button
								type="button"
								key={tag.tag.id}
								// onClick={() => { onTagClick(tag); onClose() }}
								className="inline-flex items-center rounded-full border border-border bg-accent/10 text-accent/70 hover:bg-accent/20 hover:text-accent hover:border-accent/40 px-2.5 py-0.5 text-[11px] font-sans transition-all cursor-pointer"
							>
								{tag.tag.name}
							</button>
						))}
					</div>

					<span className="text-muted-foreground/40 text-[10px] font-sans mt-auto">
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
// return (
