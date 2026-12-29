import { Moon, Search, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { memo } from "react";
import { NewSceneDialog } from "@/features/scene/components/new-scene-dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";

const UploadDialog = memo(NewSceneDialog);

export function Header({
	searchQuery,
	setSearchQuery,
}: {
	searchQuery: string;
	setSearchQuery: (query: string) => void;
}) {
	const { resolvedTheme, setTheme } = useTheme();

	return (
		<header className="flex items-center gap-4 h-14 px-4 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40 shrink-0">
			{/* Logo */}
			<div className="hidden sm:flex items-center gap-2.5 shrink-0">
				<div
					aria-hidden="true"
					className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-sm text-primary-foreground shadow-md shadow-primary/30"
				>
					⬡
				</div>
				<div>
					<p className="font-(family-name:--font-heading) text-sm font-semibold tracking-widest uppercase text-accent leading-none">
						Eorzea Lens
					</p>
					<p className="text-[10px] font-sans tracking-widest uppercase text-muted-foreground mt-0.5">
						FFXIV Photography
					</p>
				</div>
			</div>

			<Separator
				orientation="vertical"
				className="hidden sm:block h-6 opacity-30"
			/>

			{/* Search */}
			<div className="min-w-0 flex-1 max-w-md relative">
				<Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
				<Input
					aria-label="Search titles, locations, tags"
					placeholder="Search titles, locations, tags…"
					value={searchQuery}
					onChange={(e) => setSearchQuery(e.target.value)}
					className="pl-8 h-8 text-xs"
				/>
			</div>
			<div className="ml-auto flex items-center gap-2">
				{/* Theme toggle */}
				<Button
					aria-label="Dark mode"
					aria-pressed={resolvedTheme === "dark"}
					variant="ghost"
					size="icon-sm"
					onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
				>
					<Sun className="hidden h-4 w-4 text-muted-foreground hover:text-accent transition-colors dark:block" />
					<Moon className="block h-4 w-4 text-muted-foreground hover:text-accent transition-colors dark:hidden" />
				</Button>
				<UploadDialog />
			</div>
		</header>
	);
}
