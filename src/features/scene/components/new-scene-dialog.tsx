import { Upload } from "lucide-react";
import { lazy, type ReactElement, Suspense, useState } from "react";
import { Button } from "@/components/ui/button";

const NewSceneForm = lazy(async () => ({
	default: (await import("./new-scene-form")).NewSceneForm,
}));

export function NewSceneDialog(): ReactElement {
	// Mount on first use and keep the draft when the dialog is dismissed.
	const [open, setOpen] = useState<boolean | null>(null);
	return (
		<>
			<Button size="sm" aria-haspopup="dialog" onPress={() => setOpen(true)}>
				<Upload className="h-3.5 w-3.5" /> Upload
			</Button>
			{open !== null && (
				<Suspense fallback={<span role="status">Loading form…</span>}>
					<NewSceneForm open={open} setOpen={setOpen} />
				</Suspense>
			)}
		</>
	);
}
