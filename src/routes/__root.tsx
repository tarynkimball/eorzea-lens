import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
	useRouter,
} from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { createContext, type ReactNode, useState } from "react";
import { Header } from "@/components/layout/Header";
import appCss from "../styles.css?url";

interface RouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Eorzea Lens",
			},
			{
				name: "description",
				content: "Eorzea Lens - A FFXIV community gpose scene locator",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

export const GallerySearch = createContext("");
function RootDocument({ children }: { children: ReactNode }) {
	const [searchQuery, setSearchQuery] = useState("");

	const { queryClient } = useRouter().options.context;
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
			</head>
			<body className="flex flex-1 overflow-hidden flex-col">
				<QueryClientProvider client={queryClient}>
					<ThemeProvider attribute="class" defaultTheme="dark">
						<a
							href="#gallery"
							className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-background focus:p-3"
						>
							Skip to gallery
						</a>
						<Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
						<GallerySearch value={searchQuery}>{children}</GallerySearch>
					</ThemeProvider>
				</QueryClientProvider>
				<Scripts />
			</body>
		</html>
	);
}
