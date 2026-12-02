BEGIN TRANSACTION;
CREATE TABLE "__drizzle_migrations" (
				id SERIAL PRIMARY KEY,
				hash text NOT NULL,
				created_at numeric
			);
INSERT INTO "__drizzle_migrations" VALUES(NULL,'a3da22808c49a2f103510c7aea1734880f34c221e3f614133be973409538a334',1790522075154);
INSERT INTO "__drizzle_migrations" VALUES(NULL,'b5be0e7492f2e4eb4749cfe6123fe61877a0f09c8262a8ebc0849fe72d8eef9f',1790668245907);
INSERT INTO "__drizzle_migrations" VALUES(NULL,'79c49fb599b1977aa35a8c99db8057433a627409af70c7d4068a570b7d9a5167',1796204868380);
CREATE TABLE `artists` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`bio` text NOT NULL,
	`statement` text,
	`specialties` text,
	`profile_image` text NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "artists" VALUES('18e35824-ea17-4737-9c60-891912ccf5f3','Naomi Kessler','naomi-kessler','Naomi Kessler is an oil painter based in Providence, Rhode Island, known for quiet, light-filled interior still lifes. She trained at RISD and has spent the last decade painting domestic spaces as a way of studying attention itself — what we notice, and what we let go unseen.','I paint rooms the way other people keep a diary: as a record of ordinary attention. A bowl of fruit on a windowsill isn''t a subject to me, it''s a stand-in for a whole afternoon.','Oil, Still Life','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIj4KICAgIDxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZ2FydGlzdDAiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzNlMzIyNiIvPjxzdG9wIG9mZnNldD0iNTUlIiBzdG9wLWNvbG9yPSIjN2E1YTNhIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjYzlhMTVjIi8+CiAgICA8L2xpbmVhckdyYWRpZW50PjwvZGVmcz4KICAgIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ2FydGlzdDApIi8+CiAgPC9zdmc+',1,0,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "artists" VALUES('f18d7ccc-b338-4da8-a2b1-70a88e93efa9','Idris Faulkner','idris-faulkner','Idris Faulkner is a Chicago-based abstract painter working primarily in acrylic and mixed media. His large-format canvases explore rhythm and repetition, often built up over months through dozens of thin, overlapping layers.','Abstraction isn''t an absence of subject — it''s a refusal to settle on just one. I want a canvas that reads differently depending on how long you''re willing to stand in front of it.','Acrylic, Abstract','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIj4KICAgIDxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZ2FydGlzdDEiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzJhMzEzOCIvPjxzdG9wIG9mZnNldD0iNTUlIiBzdG9wLWNvbG9yPSIjNGQ1YjY2Ii8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjOGVhM2FkIi8+CiAgICA8L2xpbmVhckdyYWRpZW50PjwvZGVmcz4KICAgIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ2FydGlzdDEpIi8+CiAgPC9zdmc+',1,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "artists" VALUES('3901069d-ea9c-465a-8dd9-356b90dc104f','Sana Okafor','sana-okafor','Sana Okafor is a fine-art photographer whose work focuses on coastal towns in transition — fishing communities, tidal architecture, and the quiet erosion of both land and livelihood. Her prints have shown in group exhibitions across the Pacific Northwest.','I''m drawn to places that are disappearing slowly enough that no one notices until it''s nearly done. The camera is how I keep asking people to look.','Photography, Documentary','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIj4KICAgIDxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZ2FydGlzdDIiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzFjMWUyMiIvPjxzdG9wIG9mZnNldD0iNTUlIiBzdG9wLWNvbG9yPSIjMmMzNDNkIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjNWM2ZjdhIi8+CiAgICA8L2xpbmVhckdyYWRpZW50PjwvZGVmcz4KICAgIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ2FydGlzdDIpIi8+CiAgPC9zdmc+',1,2,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "artists" VALUES('ee1e775d-7b6d-4d05-aa2d-1a840d45220b','Théo Marchetti','theo-marchetti','Théo Marchetti is a sculptor working in bronze, clay, and salvaged steel. Trained in Florence and now based in Vermont, his work sits at the intersection of classical figurative technique and contemporary industrial material.','Bronze remembers every decision you made in the clay. I like a material that holds you accountable to your own process.','Bronze, Sculpture','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIj4KICAgIDxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZ2FydGlzdDMiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzRhMmYyNyIvPjxzdG9wIG9mZnNldD0iNTUlIiBzdG9wLWNvbG9yPSIjOGE0YTM1Ii8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjZDk4NTU0Ii8+CiAgICA8L2xpbmVhckdyYWRpZW50PjwvZGVmcz4KICAgIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ2FydGlzdDMpIi8+CiAgPC9zdmc+',1,3,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "artists" VALUES('1e548fe0-64a0-4872-9224-ef46bb0fe474','Priya Anand','priya-anand','Priya Anand is an illustrator and mixed-media artist whose work blends traditional ink drawing with digital color. Originally from Chennai and now working out of a studio in Austin, her practice moves fluidly between editorial illustration and gallery-scale pieces.','I don''t think illustration is a lesser form of fine art — it''s just fine art that agreed to also do a job. I like work that can hold up on a wall and on a page.','Ink, Illustration','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iODAwIj4KICAgIDxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0iZ2FydGlzdDQiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj4KICAgICAgPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI2YyZWNlMCIvPjxzdG9wIG9mZnNldD0iNTUlIiBzdG9wLWNvbG9yPSIjZTNkM2I4Ii8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjYzlhMTVjIi8+CiAgICA8L2xpbmVhckdyYWRpZW50PjwvZGVmcz4KICAgIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ2FydGlzdDQpIi8+CiAgPC9zdmc+',1,4,'2026-10-15 04:39:00','2026-10-15 04:39:00');
CREATE TABLE `artwork_images` (
	`id` text PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`alt_text` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`artwork_id` text NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`artwork_id`) REFERENCES `artworks`(`id`) ON UPDATE no action ON DELETE cascade
);
INSERT INTO "artwork_images" VALUES('02dc129e-2105-43d0-ae74-9ead06cb1033','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MC0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMzZTMyMjYiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzdhNWEzYSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQwLTApIi8+CiAgPC9zdmc+','Morning Light, Kitchen Window — detail view 1',0,'8cb5309c-42d9-421e-b7b6-326d16cb9aff','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('35157eb6-1283-4091-a97e-af6119912b6a','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MC0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMzZTMyMjYiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzdhNWEzYSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQwLTEpIi8+CiAgPC9zdmc+','Morning Light, Kitchen Window — detail view 2',1,'8cb5309c-42d9-421e-b7b6-326d16cb9aff','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('befacbb7-acc0-46c9-ab7a-be3d6aa7dc60','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MS0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMzZTMyMjYiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzdhNWEzYSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQxLTApIi8+CiAgPC9zdmc+','Still Life with Blue Bowl — detail view 1',0,'3088d69e-08b3-4884-b45d-36f5ce438ba4','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('780add97-0a1f-4f6c-ac2b-06ab60ed5561','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MS0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMzZTMyMjYiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzdhNWEzYSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQxLTEpIi8+CiAgPC9zdmc+','Still Life with Blue Bowl — detail view 2',1,'3088d69e-08b3-4884-b45d-36f5ce438ba4','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('692ba9bc-12c9-454f-a691-28789f2e19e0','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0Mi0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMyYTMxMzgiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzRkNWI2NiIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzhlYTNhZCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQyLTApIi8+CiAgPC9zdmc+','Untitled (Fold VII) — detail view 1',0,'b4273a2c-2ae5-4329-9a81-ce76720ed5b3','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('6eab615e-47fb-4430-8459-ad5970dbd3e8','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0Mi0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMyYTMxMzgiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzRkNWI2NiIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzhlYTNhZCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQyLTEpIi8+CiAgPC9zdmc+','Untitled (Fold VII) — detail view 2',1,'b4273a2c-2ae5-4329-9a81-ce76720ed5b3','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('e9e4afbc-cde9-4c0f-a725-119e69ead0b4','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0My0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMyYTMxMzgiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzRkNWI2NiIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzhlYTNhZCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQzLTApIi8+CiAgPC9zdmc+','Rhythm Study No. 3 — detail view 1',0,'0d1ab2c9-339c-428f-bca3-378d3f9275cd','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('ffcfd86b-67d8-4d5d-aca8-9d94accfe7b0','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0My0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMyYTMxMzgiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzRkNWI2NiIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzhlYTNhZCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQzLTEpIi8+CiAgPC9zdmc+','Rhythm Study No. 3 — detail view 2',1,'0d1ab2c9-339c-428f-bca3-378d3f9275cd','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('3619d1ea-e07a-4389-b3dd-9e1a144a5a8a','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NC0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMxYzFlMjIiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzJjMzQzZCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzVjNmY3YSIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ0LTApIi8+CiAgPC9zdmc+','Low Tide, Nehalem Bay — detail view 1',0,'a7fc6c21-9a5c-4c1c-9328-158780e513c0','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('184ae583-0ad0-4286-8eac-db27232222b6','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NC0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMxYzFlMjIiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzJjMzQzZCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzVjNmY3YSIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ0LTEpIi8+CiAgPC9zdmc+','Low Tide, Nehalem Bay — detail view 2',1,'a7fc6c21-9a5c-4c1c-9328-158780e513c0','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('e3a85f77-971e-4888-8378-8785ccad1985','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NS0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMxYzFlMjIiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzJjMzQzZCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzVjNmY3YSIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ1LTApIi8+CiAgPC9zdmc+','Net Repair, Early Season — detail view 1',0,'8edf241e-7100-4203-9013-a2bf0a8fa428','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('aaee5dd8-aa10-4e72-8379-e6e128670b1d','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NS0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiMxYzFlMjIiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzJjMzQzZCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzVjNmY3YSIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ1LTEpIi8+CiAgPC9zdmc+','Net Repair, Early Season — detail view 2',1,'8edf241e-7100-4203-9013-a2bf0a8fa428','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('b3176a9b-4cf0-4503-9b8a-aaf9dd9d6839','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0Ni0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM0YTJmMjciLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzhhNGEzNSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2Q5ODU1NCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ2LTApIi8+CiAgPC9zdmc+','Reclining Figure, Study II — detail view 1',0,'3ab47455-8dc2-45d7-909a-0c941efffa20','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('8f9ae9d5-b87d-4639-b420-d4839a382cbd','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0Ni0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM0YTJmMjciLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzhhNGEzNSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2Q5ODU1NCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ2LTEpIi8+CiAgPC9zdmc+','Reclining Figure, Study II — detail view 2',1,'3ab47455-8dc2-45d7-909a-0c941efffa20','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('3eba44c8-aa3b-411b-92aa-3124c147d881','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0Ny0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM0YTJmMjciLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzhhNGEzNSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2Q5ODU1NCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ3LTApIi8+CiAgPC9zdmc+','Salvage Torso — detail view 1',0,'aa6c9f05-95a0-4e0b-a701-ae2780ebd64c','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('6ef7d155-3405-4407-b221-4f895670b5a2','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0Ny0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiM0YTJmMjciLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iIzhhNGEzNSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2Q5ODU1NCIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ3LTEpIi8+CiAgPC9zdmc+','Salvage Torso — detail view 2',1,'aa6c9f05-95a0-4e0b-a701-ae2780ebd64c','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('f444a857-f839-4d01-b4bf-dba0b2408b30','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0OC0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNmMmVjZTAiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iI2UzZDNiOCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ4LTApIi8+CiAgPC9zdmc+','Marigold, After the Rain — detail view 1',0,'16320e24-be63-4681-9656-478571dc9087','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('9692555d-df00-44bf-abf8-c65978d7241a','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0OC0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNmMmVjZTAiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iI2UzZDNiOCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ4LTEpIi8+CiAgPC9zdmc+','Marigold, After the Rain — detail view 2',1,'16320e24-be63-4681-9656-478571dc9087','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('e6e93c76-96c8-43ab-8bb8-20a357059bd4','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0OS0wIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNmMmVjZTAiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iI2UzZDNiOCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ5LTApIi8+CiAgPC9zdmc+','Study for a Book Cover — detail view 1',0,'0c0597c1-5782-4ae7-a664-525341c9f050','2026-10-15 04:39:00');
INSERT INTO "artwork_images" VALUES('3f30907d-7959-454f-aed4-ef0f173f8739','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjE0MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0OS0xIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNmMmVjZTAiLz48c3RvcCBvZmZzZXQ9IjU1JSIgc3RvcC1jb2xvcj0iI2UzZDNiOCIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI2M5YTE1YyIvPgogICAgPC9saW5lYXJHcmFkaWVudD48L2RlZnM+CiAgICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dhcnQ5LTEpIi8+CiAgPC9zdmc+','Study for a Book Cover — detail view 2',1,'0c0597c1-5782-4ae7-a664-525341c9f050','2026-10-15 04:39:00');
CREATE TABLE `artworks` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`medium` text NOT NULL,
	`style` text,
	`dimensions` text,
	`year` integer NOT NULL,
	`price` integer,
	`availability` text DEFAULT 'AVAILABLE' NOT NULL,
	`summary` text NOT NULL,
	`description` text NOT NULL,
	`cover_image` text NOT NULL,
	`is_featured` integer DEFAULT false NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`artist_id` text NOT NULL,
	`category_id` text,
	`collection_id` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL, `stock` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`artist_id`) REFERENCES `artists`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`collection_id`) REFERENCES `collections`(`id`) ON UPDATE no action ON DELETE set null
);
INSERT INTO "artworks" VALUES('8cb5309c-42d9-421e-b7b6-326d16cb9aff','Morning Light, Kitchen Window','morning-light-kitchen-window','Oil on linen','Realism','24 x 30 in',2024,3200,'AVAILABLE','A study of early light across a kitchen counter, painted over three sittings in a single week of clear weather.','Part of the Quiet Interiors series, this painting captures a narrow window of morning light that Kessler returned to for three consecutive mornings, working directly from observation rather than photographic reference. The palette is deliberately restrained — mostly ochre, grey, and a single cool blue in the shadow — to keep the focus on the quality of light rather than the objects themselves.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjM2UzMjI2Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM3YTVhM2EiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNjOWExNWMiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0MCkiLz4KICA8L3N2Zz4=',1,1,0,'18e35824-ea17-4737-9c60-891912ccf5f3','a1559e1c-011d-49a8-9f7d-98bd2d84c14c','088c10af-9896-482d-92b4-4f4a8c56b3e2','2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('3088d69e-08b3-4884-b45d-36f5ce438ba4','Still Life with Blue Bowl','still-life-with-blue-bowl','Oil on canvas','Realism','18 x 24 in',2023,2400,'SOLD','A closely observed arrangement of fruit and ceramics, built up in thin, patient layers over several weeks.','This piece began as a study in cool-versus-warm color temperature and became one of the most requested prints from the Quiet Interiors series. The blue bowl belonged to Kessler''s grandmother and appears in several works from this period.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjM2UzMjI2Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM3YTVhM2EiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNjOWExNWMiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0MSkiLz4KICA8L3N2Zz4=',1,1,1,'18e35824-ea17-4737-9c60-891912ccf5f3','a1559e1c-011d-49a8-9f7d-98bd2d84c14c','088c10af-9896-482d-92b4-4f4a8c56b3e2','2026-10-15 04:39:00','2026-10-15 04:39:00',0);
INSERT INTO "artworks" VALUES('b4273a2c-2ae5-4329-9a81-ce76720ed5b3','Untitled (Fold VII)','untitled-fold-vii','Acrylic and paper on panel','Abstract','48 x 60 in',2024,6800,'AVAILABLE','The seventh in an ongoing series exploring folded, layered planes of color built up over months of overpainting.','Untitled (Fold VII) is built from more than forty individual layers of acrylic, each allowed to partially dry before the next was applied, with sections of collaged paper embedded roughly a third of the way through the process. The result rewards both close and distant viewing — the surface reads as flat color from across a room and as dense topography up close.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MiIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMmEzMTM4Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM0ZDViNjYiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4ZWEzYWQiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0MikiLz4KICA8L3N2Zz4=',1,1,2,'f18d7ccc-b338-4da8-a2b1-70a88e93efa9','cac13ce2-f014-4047-a84b-429af55e9107',NULL,'2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('0d1ab2c9-339c-428f-bca3-378d3f9275cd','Rhythm Study No. 3','rhythm-study-no-3','Acrylic on canvas','Abstract','36 x 36 in',2023,4200,'AVAILABLE','A square-format study in repeated vertical bands, part of a smaller series exploring musical rhythm through paint.','Faulkner developed this series while listening almost exclusively to minimalist composition, and the repeated, slightly irregular vertical bands are a direct visual analog to phrasing and rest in that music.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0MyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMmEzMTM4Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM0ZDViNjYiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4ZWEzYWQiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0MykiLz4KICA8L3N2Zz4=',1,1,3,'f18d7ccc-b338-4da8-a2b1-70a88e93efa9','a1559e1c-011d-49a8-9f7d-98bd2d84c14c',NULL,'2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('a7fc6c21-9a5c-4c1c-9328-158780e513c0','Low Tide, Nehalem Bay','low-tide-nehalem-bay','Archival pigment print','Documentary','20 x 30 in',2024,950,'AVAILABLE','A wide tidal flat photographed at the lowest tide of the year, showing the skeletal remains of a decommissioned pier.','Shot as part of the Coastal Fragments series documenting infrastructure loss along the Oregon coast, this image was taken during a single-day window when tide charts allowed access to the exposed flat. Printed in a limited edition of 25.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMWMxZTIyIi8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiMyYzM0M2QiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM1YzZmN2EiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0NCkiLz4KICA8L3N2Zz4=',0,1,4,'3901069d-ea9c-465a-8dd9-356b90dc104f','5fceb94c-1442-4d1f-b934-dd121beb0f76','19cf1ff4-bc6a-4e29-a298-b628bcf6f8a6','2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('8edf241e-7100-4203-9013-a2bf0a8fa428','Net Repair, Early Season','net-repair-early-season','Archival pigment print','Documentary','16 x 24 in',2023,750,'AVAILABLE','A fisherman repairing nets at the start of the season, photographed in a fishing town Okafor has returned to for four years.','This portrait-adjacent documentary image is part of a longer relationship Okafor has built with a single fishing community, returning each season to photograph the same handful of families as the industry contracts around them.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMWMxZTIyIi8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiMyYzM0M2QiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM1YzZmN2EiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0NSkiLz4KICA8L3N2Zz4=',0,1,5,'3901069d-ea9c-465a-8dd9-356b90dc104f','5fceb94c-1442-4d1f-b934-dd121beb0f76','19cf1ff4-bc6a-4e29-a298-b628bcf6f8a6','2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('3ab47455-8dc2-45d7-909a-0c941efffa20','Reclining Figure, Study II','reclining-figure-study-ii','Cast bronze','Figurative','14 x 22 x 9 in',2022,8500,'AVAILABLE','A small-scale bronze study in the classical figurative tradition, cast using lost-wax method in a Vermont foundry.','This piece is the second of three studies Marchetti made toward a larger commissioned work, and stands on its own as a complete piece. The patina was developed over several weeks using a traditional liver-of-sulfur process.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NiIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjNGEyZjI3Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM4YTRhMzUiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNkOTg1NTQiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0NikiLz4KICA8L3N2Zz4=',0,1,6,'ee1e775d-7b6d-4d05-aa2d-1a840d45220b','713d0883-ae8a-48bd-a0a0-3714b1f01a1a','a17e8305-f333-4b5a-9bac-321fa6fab2a4','2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('aa6c9f05-95a0-4e0b-a701-ae2780ebd64c','Salvage Torso','salvage-torso','Welded salvaged steel','Contemporary','30 x 18 x 16 in',2024,NULL,'NOT_FOR_SALE','A figurative torso welded entirely from salvaged agricultural steel sourced from a decommissioned Vermont farm.','Commissioned as a standing piece for a private collection and currently on loan for exhibition, this work is not available for purchase but is regularly shown as part of gallery exhibitions of Marchetti''s material-driven practice.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0NyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjNGEyZjI3Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM4YTRhMzUiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNkOTg1NTQiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0NykiLz4KICA8L3N2Zz4=',0,1,7,'ee1e775d-7b6d-4d05-aa2d-1a840d45220b','713d0883-ae8a-48bd-a0a0-3714b1f01a1a','a17e8305-f333-4b5a-9bac-321fa6fab2a4','2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('16320e24-be63-4681-9656-478571dc9087','Marigold, After the Rain','marigold-after-the-rain','Ink and digital color','Illustration','16 x 20 in (print)',2024,380,'AVAILABLE','A hand-inked illustration with digital color, part of a personal series exploring monsoon imagery from Anand''s childhood in Chennai.','Originally drawn in ink on hot-press paper and colored digitally, this piece is available as a signed, limited archival print. The original ink drawing is held in the artist''s personal collection and is not for sale.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0OCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjZjJlY2UwIi8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiNlM2QzYjgiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNjOWExNWMiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0OCkiLz4KICA8L3N2Zz4=',0,1,8,'1e548fe0-64a0-4872-9224-ef46bb0fe474','d54b0c3a-c317-4dab-bd7e-b3f641b76b4e',NULL,'2026-10-15 04:39:00','2026-10-15 04:39:00',1);
INSERT INTO "artworks" VALUES('0c0597c1-5782-4ae7-a664-525341c9f050','Study for a Book Cover','study-for-a-book-cover','Ink on paper','Illustration','11 x 14 in',2023,620,'AVAILABLE','An unused cover study originally commissioned for a short-story collection, later released as a standalone piece.','This piece began as one of three cover directions for a small-press short-story collection. Though a different direction was ultimately chosen for print, Anand felt the piece stood on its own and released the original ink drawing for sale.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjE1MDAiPgogICAgPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnYXJ0OSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjZjJlY2UwIi8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiNlM2QzYjgiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNjOWExNWMiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYXJ0OSkiLz4KICA8L3N2Zz4=',0,1,9,'1e548fe0-64a0-4872-9224-ef46bb0fe474','d54b0c3a-c317-4dab-bd7e-b3f641b76b4e',NULL,'2026-10-15 04:39:00','2026-10-15 04:39:00',1);
CREATE TABLE `blog_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`excerpt` text NOT NULL,
	`content` text NOT NULL,
	`cover_image` text NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`published_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`author_id` text NOT NULL,
	`category_id` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null
);
INSERT INTO "blog_posts" VALUES('98349238-b4a7-41f6-b9fb-4d9678b90460','Inside Naomi Kessler''s Providence Studio','inside-naomi-kesslers-providence-studio','A visit to the light-filled studio where the Quiet Interiors series took shape over eighteen months.','Naomi Kessler''s studio occupies the second floor of a converted mill building, with north-facing windows she credits for the consistent, diffuse light in her recent still lifes. She works most mornings between 7 and 11, a window she describes as non-negotiable regardless of deadline pressure, because the quality of light before noon is simply different from anything later in the day. Most paintings in the Quiet Interiors series took between two and four weeks, built up in thin layers with long drying periods between sessions rather than worked wet-into-wet.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjgwMCI+CiAgICA8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImdibG9nMCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjM2UzMjI2Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM3YTVhM2EiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNjOWExNWMiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYmxvZzApIi8+CiAgPC9zdmc+',1,'2026-10-15T04:39:00.309Z','ea85d215-47f5-4189-902c-c8fa19e884a7','c0be04c8-7097-469c-af56-4a312c113a3c','2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "blog_posts" VALUES('3a6b6128-980d-462d-ba62-ab6175481ac9','What Lost-Wax Casting Actually Involves','what-lost-wax-casting-actually-involves','A plain-language walkthrough of how a bronze sculpture gets from clay to finished metal.','Lost-wax casting starts with a sculpture built in clay or wax, from which a mold is made. A wax replica is cast inside that mold, then coated in a ceramic shell and heated until the wax melts and drains away, leaving a hollow cavity in the exact shape of the original piece. Molten bronze is poured into that cavity, and once cooled, the ceramic shell is broken away to reveal the raw cast, which is then cleaned, welded if made in sections, and finished with a chemical patina. The entire process, from clay to finished patina, typically takes four to six weeks for a piece the size of Théo Marchetti''s studio work.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjgwMCI+CiAgICA8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImdibG9nMSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMmEzMTM4Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM0ZDViNjYiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4ZWEzYWQiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYmxvZzEpIi8+CiAgPC9zdmc+',1,'2026-10-03T04:39:00.309Z','55cfc713-00e5-4dd4-834c-0e02f53d39f8','75dd3ba9-fb2a-4df7-8b1b-0299f08ca634','2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "blog_posts" VALUES('14cf9409-dfe9-4ed8-8da5-a161d8fc1e29','Coastal Fragments: Four Years in One Fishing Town','coastal-fragments-four-years-in-one-fishing-town','How a single photography series turned into a long-term documentary relationship.','When Sana Okafor first visited the fishing town that would become the subject of Coastal Fragments, she expected to shoot for a single afternoon. Four years later, she has returned each season, building relationships with three families whose work she has documented through visible industry decline. The series will show as a solo exhibition this spring, its first full public showing after years of smaller group inclusions.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjgwMCI+CiAgICA8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImdibG9nMiIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjM2UzMjI2Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM3YTVhM2EiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNjOWExNWMiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYmxvZzIpIi8+CiAgPC9zdmc+',1,'2026-09-21T04:39:00.310Z','ea85d215-47f5-4189-902c-c8fa19e884a7','8c952ba9-8a4d-4517-86e1-97f3b10f6c15','2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "blog_posts" VALUES('8b331e5b-d4c5-4036-be4d-02a32b849f90','Why We Still Do In-Person Consultations','why-we-still-do-in-person-consultations','On the limits of photographs when deciding where a painting actually belongs.','A photograph of a wall can tell you dimensions and rough color, but it can''t tell you how the light in that room shifts across a day, or how a piece will read from the doorway versus up close. Most placement mistakes we see come from decisions made entirely from photos. An in-person or video walkthrough consultation takes longer up front but avoids the far more common problem of a piece that looks right in a photo and wrong in the room.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAwIiBoZWlnaHQ9IjgwMCI+CiAgICA8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImdibG9nMyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMmEzMTM4Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM0ZDViNjYiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM4ZWEzYWQiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnYmxvZzMpIi8+CiAgPC9zdmc+',1,'2026-09-09T04:39:00.311Z','55cfc713-00e5-4dd4-834c-0e02f53d39f8','75dd3ba9-fb2a-4df7-8b1b-0299f08ca634','2026-10-15 04:39:00','2026-10-15 04:39:00');
CREATE TABLE `cart_items` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`artwork_id` text NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`artwork_id`) REFERENCES `artworks`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`type` text NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "categories" VALUES('a1559e1c-011d-49a8-9f7d-98bd2d84c14c','Painting','painting','ARTWORK','2026-10-15 04:39:00');
INSERT INTO "categories" VALUES('5fceb94c-1442-4d1f-b934-dd121beb0f76','Photography','photography','ARTWORK','2026-10-15 04:39:00');
INSERT INTO "categories" VALUES('713d0883-ae8a-48bd-a0a0-3714b1f01a1a','Sculpture','sculpture','ARTWORK','2026-10-15 04:39:00');
INSERT INTO "categories" VALUES('d54b0c3a-c317-4dab-bd7e-b3f641b76b4e','Illustration','illustration','ARTWORK','2026-10-15 04:39:00');
INSERT INTO "categories" VALUES('cac13ce2-f014-4047-a84b-429af55e9107','Mixed Media','mixed-media','ARTWORK','2026-10-15 04:39:00');
INSERT INTO "categories" VALUES('c0be04c8-7097-469c-af56-4a312c113a3c','Artist Stories','artist-stories','BLOG','2026-10-15 04:39:00');
INSERT INTO "categories" VALUES('75dd3ba9-fb2a-4df7-8b1b-0299f08ca634','Technique','technique','BLOG','2026-10-15 04:39:00');
INSERT INTO "categories" VALUES('8c952ba9-8a4d-4517-86e1-97f3b10f6c15','Exhibitions','exhibitions','BLOG','2026-10-15 04:39:00');
CREATE TABLE `collections` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`description` text NOT NULL,
	`cover_image` text NOT NULL,
	`is_featured` integer DEFAULT false NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "collections" VALUES('088c10af-9896-482d-92b4-4f4a8c56b3e2','Quiet Interiors','quiet-interiors','A series of oil still lifes by Naomi Kessler exploring domestic light and the objects we stop noticing. Painted over eighteen months in a single Providence studio.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjkwMCI+CiAgICA8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9Imdjb2xsZWN0aW9uMCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjM2UzMjI2Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM3YTVhM2EiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNjOWExNWMiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnY29sbGVjdGlvbjApIi8+CiAgPC9zdmc+',1,1,0,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "collections" VALUES('19cf1ff4-bc6a-4e29-a298-b628bcf6f8a6','Coastal Fragments','coastal-fragments','Sana Okafor''s ongoing documentary photography series tracing tidal erosion and change along three fishing towns on the Pacific Northwest coast.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjkwMCI+CiAgICA8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9Imdjb2xsZWN0aW9uMSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMWMxZTIyIi8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiMyYzM0M2QiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiM1YzZmN2EiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnY29sbGVjdGlvbjEpIi8+CiAgPC9zdmc+',1,1,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "collections" VALUES('a17e8305-f333-4b5a-9bac-321fa6fab2a4','Forms in Bronze','forms-in-bronze','A collection of figurative bronze sculpture by Théo Marchetti, cast in a small Vermont foundry using traditional lost-wax methods.','data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAwIiBoZWlnaHQ9IjkwMCI+CiAgICA8ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9Imdjb2xsZWN0aW9uMiIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjNGEyZjI3Ii8+PHN0b3Agb2Zmc2V0PSI1NSUiIHN0b3AtY29sb3I9IiM4YTRhMzUiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNkOTg1NTQiLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPgogICAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNnY29sbGVjdGlvbjIpIi8+CiAgPC9zdmc+',0,1,2,'2026-10-15 04:39:00','2026-10-15 04:39:00');
CREATE TABLE `contact_submissions` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`enquiry_type` text,
	`artwork_of_interest` text,
	`budget_range` text,
	`message` text NOT NULL,
	`status` text DEFAULT 'NEW' NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
CREATE TABLE `hero_media` (
	`id` text PRIMARY KEY NOT NULL,
	`page` text NOT NULL,
	`type` text NOT NULL,
	`url` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "hero_media" VALUES('9ada8350-308e-438d-a3ed-6292bad1781d','home','IMAGE','/uploads/164eb069-5a13-4f1b-a0be-9bb59f63da7e.jpg',0,1,'2026-10-15 04:43:35');
INSERT INTO "hero_media" VALUES('442b83d2-e813-4911-9de0-037a14ca6c4c','home','IMAGE','/uploads/94c04926-de7f-4543-9a6e-57995125dfc3.jpg',2,1,'2026-10-15 04:45:22');
INSERT INTO "hero_media" VALUES('ef2914d8-d5ed-42fb-9b3c-85fa9f8640c4','home','IMAGE','/uploads/da8a18eb-6c46-4d3c-b013-69d5445c0075.jpg',1,1,'2026-10-15 04:46:13');
CREATE TABLE `offerings` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`summary` text NOT NULL,
	`description` text NOT NULL,
	`icon` text NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "offerings" VALUES('42ede33f-87a2-4b30-8912-b69d42fab100','Custom Portrait Commission','custom-portrait-commission','A painted or illustrated portrait made to order, worked closely with you through sketches and revisions.','Our portrait commission process starts with a consultation on scale, medium, and reference material, followed by a preliminary sketch for approval before the final piece begins. Typical turnaround is 6 to 10 weeks depending on medium and size.','brush',0,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "offerings" VALUES('c6de6769-ab4c-4ca9-8e2a-3ed558bdd3c5','Illustration Commission','illustration-commission','Editorial, personal, or brand illustration work in ink, digital color, or mixed media.','Commissioned illustration for books, editorial features, album art, or personal projects. We scope the brief, timeline, and usage rights up front so there are no surprises on either side.','palette',1,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "offerings" VALUES('1cf574c6-5978-41dc-94d7-8113c915ea8f','Art Consultation','art-consultation','A working session to help you select, place, and light artwork in a home or commercial space.','A 90-minute session, in person or virtual, reviewing your space and existing collection to recommend pieces, framing, and placement that actually work with your light and layout.','compass',2,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "offerings" VALUES('33f6aa5d-e754-40a0-814d-36c9019328b4','Exhibition Collaboration','exhibition-collaboration','Partnering with galleries, cafés, and public spaces to curate and install a themed show.','We work with venues to select a cohesive body of work from our represented artists, handle framing and installation logistics, and coordinate an opening event where appropriate.','gallery',3,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "offerings" VALUES('d69e7488-deb4-4715-b852-e764bd87e402','Art Licensing','art-licensing','Licensing existing work for print, packaging, or editorial use.','Non-exclusive and exclusive licensing arrangements for use of an artist''s existing catalogue in print runs, packaging design, or editorial features, with terms scoped per project.','scroll',4,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "offerings" VALUES('3138a3a7-2794-4acc-af31-b1348dc36f53','Framing & Installation','framing-and-installation','Archival framing and professional installation for purchased or commissioned work.','Museum-grade, UV-protective framing matched to the piece and your space, plus professional installation for larger or heavier works.','frame',5,1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
CREATE TABLE `order_items` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`artwork_id` text,
	`artwork_title` text NOT NULL,
	`artwork_slug` text NOT NULL,
	`artist_name` text NOT NULL,
	`unit_price` integer NOT NULL,
	`quantity` integer NOT NULL,
	`line_total` integer NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`artwork_id`) REFERENCES `artworks`(`id`) ON UPDATE no action ON DELETE set null
);
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`order_number` text NOT NULL,
	`user_id` text,
	`status` text DEFAULT 'PENDING' NOT NULL,
	`payment_method` text DEFAULT 'COD' NOT NULL,
	`customer_name` text NOT NULL,
	`customer_email` text NOT NULL,
	`customer_phone` text NOT NULL,
	`shipping_address` text NOT NULL,
	`shipping_city` text NOT NULL,
	`shipping_postal_code` text NOT NULL,
	`shipping_country` text NOT NULL,
	`notes` text,
	`subtotal` integer NOT NULL,
	`shipping_fee` integer DEFAULT 0 NOT NULL,
	`total` integer NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
CREATE TABLE `site_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "site_settings" VALUES('site_name','Ochre & Ash Fine Art','2026-10-15 04:39:00');
INSERT INTO "site_settings" VALUES('contact_email','hello@ochreandash.gallery','2026-10-15 04:39:00');
INSERT INTO "site_settings" VALUES('contact_phone','+1 (401) 555-0173','2026-10-15 04:39:00');
INSERT INTO "site_settings" VALUES('address','42 Foundry Lane, Providence, RI 02903','2026-10-15 04:39:00');
INSERT INTO "site_settings" VALUES('social_links','{"instagram":"https://instagram.com/ochreandash","pinterest":"https://pinterest.com/ochreandash","linkedin":"https://linkedin.com/company/ochreandash"}','2026-10-15 04:39:00');
CREATE TABLE `testimonials` (
	`id` text PRIMARY KEY NOT NULL,
	`client_name` text NOT NULL,
	`client_role` text,
	`quote` text NOT NULL,
	`rating` integer DEFAULT 5 NOT NULL,
	`avatar` text,
	`is_published` integer DEFAULT true NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "testimonials" VALUES('50c1e08a-bf8b-4262-a7a7-a3ed16937fd2','Eleanor Whitcombe','Private Collector','We bought two of Naomi''s still lifes for our dining room and the framing consultation alone was worth the trip. Everything arrived exactly as described.',5,NULL,1,0,'2026-10-15 04:39:00');
INSERT INTO "testimonials" VALUES('5d8ef8b9-05a7-4cef-8606-2d6c88e54515','Marcus Chen','Gallery Director, Fieldhouse Arts','Ochre & Ash curated our spring group show in under six weeks, including installation. The artists they represent are consistently strong.',5,NULL,1,1,'2026-10-15 04:39:00');
INSERT INTO "testimonials" VALUES('7d935990-228a-4367-b26e-855b1b801109','Dana Osei','Private Collector','Commissioned a portrait through their custom portrait process — the sketch approval step meant zero surprises at the final reveal.',5,NULL,1,2,'2026-10-15 04:39:00');
INSERT INTO "testimonials" VALUES('7e584775-09d6-43b7-b7f8-8647ce8e0f5d','Julian Petrakis','Restaurant Owner','Licensed two of Idris Faulkner''s pieces for print in our new location. Clear terms, fast turnaround, no issues.',4,NULL,1,3,'2026-10-15 04:39:00');
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'EDITOR' NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL,
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
INSERT INTO "users" VALUES('ea85d215-47f5-4189-902c-c8fa19e884a7','Renata Abioye','admin@ochreandash.gallery','$2a$12$HozRT0SvSJupFkoh.HAsr.Qc/SsKEng0YNn0DSfY8CxsbC3ddtFDi','ADMIN',1,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "users" VALUES('55cfc713-00e5-4dd4-834c-0e02f53d39f8','Marcus Deane','editor@ochreandash.gallery','$2a$12$cpRP2C0YW5rkjNjijMOWw.4CwIjyNxGFHv1sVrC4jkvnJBGJk9wZe','EDITOR',0,'2026-10-15 04:39:00','2026-10-15 04:39:00');
INSERT INTO "users" VALUES('75c968f8-353b-4e22-bf15-f99be1976b92','Demo Customer','customer@ochreandash.gallery','$2a$12$PSmmVAHU1qrYfIxwXI2wpeweVt6yDnEfFOj5vV6GZCDCmTzucgnKy','CUSTOMER',0,'2026-12-02 09:56:37','2026-12-02 09:56:37');
CREATE UNIQUE INDEX `artists_slug_unique` ON `artists` (`slug`);
CREATE INDEX `artists_published_order_idx` ON `artists` (`is_published`,`order`);
CREATE INDEX `artwork_images_artwork_idx` ON `artwork_images` (`artwork_id`);
CREATE UNIQUE INDEX `artworks_slug_unique` ON `artworks` (`slug`);
CREATE INDEX `artworks_published_featured_idx` ON `artworks` (`is_published`,`is_featured`);
CREATE INDEX `artworks_artist_idx` ON `artworks` (`artist_id`);
CREATE INDEX `artworks_category_idx` ON `artworks` (`category_id`);
CREATE INDEX `artworks_collection_idx` ON `artworks` (`collection_id`);
CREATE INDEX `artworks_availability_idx` ON `artworks` (`availability`);
CREATE UNIQUE INDEX `blog_posts_slug_unique` ON `blog_posts` (`slug`);
CREATE INDEX `blog_published_at_idx` ON `blog_posts` (`is_published`,`published_at`);
CREATE INDEX `blog_category_idx` ON `blog_posts` (`category_id`);
CREATE INDEX `blog_author_idx` ON `blog_posts` (`author_id`);
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);
CREATE UNIQUE INDEX `collections_slug_unique` ON `collections` (`slug`);
CREATE INDEX `collections_published_featured_idx` ON `collections` (`is_published`,`is_featured`);
CREATE INDEX `contact_status_created_idx` ON `contact_submissions` (`status`,`created_at`);
CREATE UNIQUE INDEX `offerings_slug_unique` ON `offerings` (`slug`);
CREATE INDEX `offerings_published_order_idx` ON `offerings` (`is_published`,`order`);
CREATE INDEX `testimonials_published_order_idx` ON `testimonials` (`is_published`,`order`);
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);
CREATE INDEX `hero_media_page_active_order_idx` ON `hero_media` (`page`,`is_active`,`order`);
CREATE UNIQUE INDEX `cart_items_user_artwork_uq` ON `cart_items` (`user_id`,`artwork_id`);
CREATE INDEX `cart_items_user_idx` ON `cart_items` (`user_id`);
CREATE INDEX `order_items_order_idx` ON `order_items` (`order_id`);
CREATE UNIQUE INDEX `orders_order_number_unique` ON `orders` (`order_number`);
CREATE INDEX `orders_user_created_idx` ON `orders` (`user_id`,`created_at`);
CREATE INDEX `orders_status_created_idx` ON `orders` (`status`,`created_at`);
COMMIT;
