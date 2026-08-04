import { Moon, Search, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import NewSceneDialog from "@/features/scene/components/new-scene-dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";

export default function Header() {
	const { theme, setTheme } = useTheme();
	const [searchQuery, setSearchQuery] = useState("");
	return (
		<header className="flex items-center gap-4 h-14 px-4 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40 shrink-0">
			{/* Logo */}
			<div className="flex items-center gap-2.5 shrink-0">
				<div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-sm text-primary-foreground shadow-md shadow-primary/30">
					⬡
				</div>
				<div>
					<p className="font-(family-name:--font-heading) text-sm font-semibold tracking-widest uppercase text-accent leading-none">
						Eorzea Lens
					</p>
					<p className="text-[9px] font-sans tracking-widest uppercase text-muted-foreground/60 mt-0.5">
						FFXIV Photography
					</p>
				</div>
			</div>

			<Separator orientation="vertical" className="h-6 opacity-30" />

			{/* Search */}
			<div className="flex-1 max-w-md relative">
				<Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
				<Input
					placeholder="Search titles, locations, tags…"
					value={searchQuery}
					onChange={(e) => setSearchQuery(e.target.value)}
					className="pl-8 h-8 text-xs"
				/>
			</div>
			<div className="ml-auto flex items-center gap-2">
				{/* Theme toggle */}
				<Button
					variant="ghost"
					size="icon-sm"
					onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
					title="Toggle theme"
				>
					<Sun className="hidden h-4 w-4 text-muted-foreground hover:text-accent transition-colors dark:block" />
					<Moon className="block h-4 w-4 text-muted-foreground hover:text-accent transition-colors dark:hidden" />
				</Button>
				<NewSceneDialog />
			</div>
		</header>
	);
}
