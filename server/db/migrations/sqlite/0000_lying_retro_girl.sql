CREATE TABLE `matches` (
	`id` integer PRIMARY KEY NOT NULL,
	`imdb_id` text,
	`matched_at` integer NOT NULL,
	`seasons` text NOT NULL,
	`tmdb_id` integer NOT NULL
);
