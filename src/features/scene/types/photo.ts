export interface Photo {
	id: string;
	title: string;
	description: string;
	tags: string[];
	imageUrl: string;
	uploadedAt: string;
	photographer?: string;
}
