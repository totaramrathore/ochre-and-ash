CREATE TABLE `hero_media` (
	`id` text PRIMARY KEY NOT NULL,
	`page` text NOT NULL,
	`type` text NOT NULL,
	`url` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `hero_media_page_active_order_idx` ON `hero_media` (`page`,`is_active`,`order`);