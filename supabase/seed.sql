-- =====================================================================
-- VELORA AABARNA — IDEMPOTENT SUPABASE SEED SCRIPT
-- Generated directly from src/data/mockData.ts
-- Safe to re-run: uses ON CONFLICT to prevent duplicate rows.
-- Run AFTER supabase/schema.sql in Supabase Dashboard -> SQL Editor.
-- =====================================================================

-- 1. CATEGORIES (8)
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Necklace Sets', 'necklace-sets', 'Regal chokers, layered sets, and statement silhouettes inspired by classic Indian artistry.', '/images/prod-necklace-1.jpg', 0)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Earrings', 'earrings', 'Graceful chandbalis, pearl drops, and festive silhouettes crafted for effortless poise.', '/images/prod-earring-1.jpg', 1)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Jhumkas', 'jhumkas', 'Timeless bell-shaped jhumkas adorned with peacock motifs, seed pearls, and deep emerald tones.', '/images/prod-jhumka-1.jpg', 2)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Bangles', 'bangles', 'Sculpted temple-inspired bangles and stackable accents in warm antique-gold finishes.', '/images/prod-bangles-1.jpg', 3)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Bridal Jewellery', 'bridal-jewellery', 'Grand ceremonial ensembles curated for timeless bridal styling and unforgettable celebrations.', '/images/collection-bridal.jpg', 4)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Temple Jewellery', 'temple-jewellery', 'Heritage-inspired matte gold-tone designs celebrating traditional sculptural motifs.', '/images/collection-temple.jpg', 5)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Chains', 'chains', 'Refined everyday chains and ornate side-pendant mugappu silhouettes for graceful layering.', '/images/prod-chain-1.jpg', 6)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.categories (name, slug, description, image_url, sort_order)
values ('Rings', 'rings', 'Statement peacock and emerald-toned cocktail rings designed to elevate every gesture.', '/images/prod-ring-1.jpg', 7)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;

-- 2. COLLECTIONS (3)
insert into public.collections (title, slug, subtitle, image_url, sort_order)
values ('The Bridal Edit', 'the-bridal-edit', 'Ceremonial splendour designed for timeless milestones.', '/images/collection-bridal.jpg', 0)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.collections (title, slug, subtitle, image_url, sort_order)
values ('Temple Treasures', 'temple-treasures', 'Heritage-inspired matte gold silhouettes with sculptural poise.', '/images/collection-temple.jpg', 1)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;
insert into public.collections (title, slug, subtitle, image_url, sort_order)
values ('Everyday Elegance', 'everyday-elegance', 'Refined contemporary pieces crafted for effortless grace.', '/images/collection-everyday.jpg', 2)
on conflict (slug) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order;

-- 3. HERO SLIDES (4)
delete from public.hero_slides where desktop_image_url in (
  '/images/hero-campaign.jpg',
  '/images/collection-bridal.jpg',
  '/images/collection-temple.jpg',
  '/images/about-editorial.jpg'
);
insert into public.hero_slides (desktop_image_url, mobile_image_url, alt_text, sort_order, active)
values ('/images/hero-campaign.jpg', '/images/hero-campaign.jpg', 'Velora Aabarna luxury traditional Indian antique gold jewellery campaign', 0, true);
insert into public.hero_slides (desktop_image_url, mobile_image_url, alt_text, sort_order, active)
values ('/images/collection-bridal.jpg', '/images/collection-bridal.jpg', 'Velora Aabarna bridal antique gold choker, haram, and jhumka ensemble', 1, true);
insert into public.hero_slides (desktop_image_url, mobile_image_url, alt_text, sort_order, active)
values ('/images/collection-temple.jpg', '/images/collection-temple.jpg', 'Velora Aabarna matte antique gold temple jewellery showcase', 2, true);
insert into public.hero_slides (desktop_image_url, mobile_image_url, alt_text, sort_order, active)
values ('/images/about-editorial.jpg', '/images/about-editorial.jpg', 'Velora Aabarna heritage jewellery with peacock feather on emerald silk', 3, true);

-- 4. PRODUCTS (18)
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Mayura Emerald Choker Set',
  'mayura-emerald-choker-set',
  (select id from public.categories where name = 'Necklace Sets' limit 1),
  (select id from public.collections where title = 'The Bridal Edit' limit 1),
  8950,
  10900,
  'Antique gold-tone choker paired with matching studs and emerald cabochon accents.',
  'A refined demo showcase piece featuring traditional sculpted gold-tone links accented with deep emerald hues and delicate pearl edging. Styled for festive receptions, silk sarees, and heirloom-inspired layering.',
  '["/images/prod-necklace-1.jpg","/images/collection-bridal.jpg","/images/about-editorial.jpg"]'::jsonb,
  '["Antique Gold / Emerald","Matte Gold / Deep Green"]'::jsonb,
  '[{"label":"Finish (Demo)","value":"Antique Gold Tone"},{"label":"Accent Stones","value":"Emerald-Tone Cabochons & Seed Pearls"},{"label":"Set Includes","value":"1 Choker Necklace, 1 Pair Matching Studs"},{"label":"Closure","value":"Adjustable Traditional Tassel Dori"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  9,
  true,
  false,
  true,
  '2026-11-12T10:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Rajwada Layered Kundan Set',
  'rajwada-layered-kundan-set',
  (select id from public.categories where name = 'Necklace Sets' limit 1),
  (select id from public.collections where title = 'The Bridal Edit' limit 1),
  12400,
  14800,
  'Three-tiered kundan-inspired necklace set framed with emerald-green drops.',
  'Inspired by classic ceremonial silhouettes, this tiered demo necklace set drapes gracefully across the collarbone. Paired with coordinated drop earrings for an effortlessly regal silhouette.',
  '["/images/prod-necklace-2.jpg","/images/prod-necklace-1.jpg","/images/hero-campaign.jpg"]'::jsonb,
  '["Ivory Pearl / Emerald","Antique Gold / Emerald"]'::jsonb,
  '[{"label":"Finish (Demo)","value":"Warm Antique Gold Tone"},{"label":"Design","value":"Three-Tier Layered Silhouette"},{"label":"Set Includes","value":"1 Layered Necklace, 1 Pair Drop Earrings"},{"label":"Occasion","value":"Bridal, Festive & Evening Styling"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  6,
  true,
  true,
  true,
  '2026-12-08T09:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Mayuri Peacock Pearl Jhumkas',
  'mayuri-peacock-pearl-jhumkas',
  (select id from public.categories where name = 'Jhumkas' limit 1),
  (select id from public.collections where title = 'Temple Treasures' limit 1),
  2650,
  3200,
  'Ornate peacock-inspired antique gold-tone jhumkas lined with delicate pearl drops.',
  'Sculpted to celebrate the grace of the peacock motif, these demo jhumkas combine intricate openwork bells with subtle emerald highlights and soft pearl clusters that sway gently with movement.',
  '["/images/prod-jhumka-1.jpg","/images/prod-jhumka-2.jpg","/images/about-editorial.jpg"]'::jsonb,
  '["Standard Pair","Antique Matte Finish"]'::jsonb,
  '[{"label":"Style","value":"Traditional Bell Jhumka"},{"label":"Motif","value":"Peacock & Emerald Accent"},{"label":"Back Type","value":"Push-Back Post Closure"},{"label":"Weight Feel","value":"Balanced Festive Comfort"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  18,
  true,
  false,
  true,
  '2026-11-18T11:30:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Dakshin Temple Bell Jhumkas',
  'dakshin-temple-bell-jhumkas',
  (select id from public.categories where name = 'Jhumkas' limit 1),
  (select id from public.collections where title = 'Temple Treasures' limit 1),
  3150,
  null,
  'Rich matte antique-gold temple jhumkas accented with deep green cabochons.',
  'A bold heritage-inspired pair featuring deep relief detailing and classic bell proportions. Designed to complement Kanjeevaram drapes, bridal ensembles, and festive silhouettes.',
  '["/images/prod-jhumka-2.jpg","/images/prod-jhumka-1.jpg","/images/collection-temple.jpg"]'::jsonb,
  '["Matte Antique Gold","Emerald Drop Variant"]'::jsonb,
  '[{"label":"Finish (Demo)","value":"Matte Temple Gold Tone"},{"label":"Accent Stones","value":"Deep Green Stones"},{"label":"Closure","value":"Comfort Push-Back"},{"label":"Set Includes","value":"1 Pair Earrings"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  11,
  false,
  true,
  true,
  '2026-12-10T10:15:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Rani Kemp Chandbali Earrings',
  'rani-kemp-chandbali-earrings',
  (select id from public.categories where name = 'Earrings' limit 1),
  (select id from public.collections where title = 'The Bridal Edit' limit 1),
  2950,
  3600,
  'Crescent gold-tone chandbalis adorned with deep ruby kemp hues and seed pearls.',
  'Graceful crescent silhouettes framed with warm ruby-toned accents and clustered pearl drops. A versatile festive essential that effortlessly lifts both classic silks and contemporary ethnic wear.',
  '["/images/prod-earring-1.jpg","/images/prod-jhumka-1.jpg","/images/collection-everyday.jpg"]'::jsonb,
  '["Ruby Kemp / Pearl","Emerald Accent / Pearl"]'::jsonb,
  '[{"label":"Silhouette","value":"Crescent Chandbali"},{"label":"Accent Stones","value":"Ruby-Tone Kemp & Seed Pearls"},{"label":"Closure","value":"Push-Back Post"},{"label":"Occasion","value":"Weddings, Festive & Celebrations"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  14,
  true,
  false,
  true,
  '2026-11-22T14:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Nila Minimal Pearl Drops',
  'nila-minimal-pearl-drops',
  (select id from public.categories where name = 'Earrings' limit 1),
  (select id from public.collections where title = 'Everyday Elegance' limit 1),
  1650,
  null,
  'Delicate contemporary gold-tone drop earrings with luminous pearl accents.',
  'Understated elegance crafted for effortless daily and occasion styling. Clean antique-gold contours frame a soft pearl drop for a refined modern Indian aesthetic.',
  '["/images/collection-everyday.jpg","/images/prod-earring-1.jpg"]'::jsonb,
  '["Warm Gold / Ivory Pearl","Antique Gold / Pearl"]'::jsonb,
  '[{"label":"Style","value":"Minimal Drop Earrings"},{"label":"Finish (Demo)","value":"Warm Gold Tone"},{"label":"Closure","value":"Secure Stud Post"},{"label":"Occasion","value":"Everyday & Office Festive"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  22,
  false,
  true,
  true,
  '2026-12-11T08:45:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Kala Carved Temple Bangles',
  'kala-carved-temple-bangles',
  (select id from public.categories where name = 'Bangles' limit 1),
  (select id from public.collections where title = 'Temple Treasures' limit 1),
  4250,
  4950,
  'Curated set of four sculpted antique gold-tone bangles with subtle kemp highlights.',
  'Inspired by classic South Indian heirloom stacks, these richly textured bangles bring warmth and dimension to the wrist. Wear them together for bridal grandeur or individually for understated charm.',
  '["/images/prod-bangles-1.jpg","/images/collection-temple.jpg","/images/about-editorial.jpg"]'::jsonb,
  '["Size 2.4","Size 2.6","Size 2.8"]'::jsonb,
  '[{"label":"Set Includes","value":"Set of 4 Bangles"},{"label":"Finish (Demo)","value":"Antique Matte Gold Tone"},{"label":"Sizes","value":"2.4 / 2.6 / 2.8"},{"label":"Styling","value":"Stackable or Solo Statement"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  15,
  true,
  false,
  true,
  '2026-11-25T16:20:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Aadhira Slim Engraved Bangles',
  'aadhira-slim-engraved-bangles',
  (select id from public.categories where name = 'Bangles' limit 1),
  (select id from public.collections where title = 'Everyday Elegance' limit 1),
  2450,
  null,
  'Pair of slender engraved gold-tone bangles designed for graceful daily stacking.',
  'Lightweight in appearance with delicate surface engraving, this demo pair brings subtle heritage refinement to everyday sarees, kurtas, and contemporary silhouettes.',
  '["/images/collection-everyday.jpg","/images/prod-bangles-1.jpg"]'::jsonb,
  '["Size 2.4","Size 2.6","Size 2.8"]'::jsonb,
  '[{"label":"Set Includes","value":"Pair of 2 Slim Bangles"},{"label":"Finish (Demo)","value":"Satin Gold Tone"},{"label":"Sizes","value":"2.4 / 2.6 / 2.8"},{"label":"Occasion","value":"Everyday Elegance"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  4,
  false,
  true,
  true,
  '2026-12-12T12:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Maharani Grand Bridal Ensemble',
  'maharani-grand-bridal-ensemble',
  (select id from public.categories where name = 'Bridal Jewellery' limit 1),
  (select id from public.collections where title = 'The Bridal Edit' limit 1),
  24900,
  28500,
  'Complete bridal demo suite featuring choker, long haram, jhumkas, and maang tikka.',
  'A breathtaking coordinated showcase ensemble curated for ceremonial poise. Balances an intricately detailed antique-gold choker with a sweeping long haram, matching temple jhumkas, and a delicate maang tikka.',
  '["/images/collection-bridal.jpg","/images/hero-campaign.jpg","/images/prod-necklace-1.jpg"]'::jsonb,
  '["Full Bridal Suite (4 Pieces)","Heritage Matte Finish"]'::jsonb,
  '[{"label":"Set Includes","value":"Choker, Long Haram, Jhumkas, Maang Tikka"},{"label":"Finish (Demo)","value":"Deep Antique Gold Tone"},{"label":"Collection","value":"The Bridal Edit"},{"label":"Presentation","value":"Signature Velvet Keepsake Box (Demo)"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  3,
  true,
  true,
  true,
  '2026-12-01T09:30:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Padmavati Royal Reception Set',
  'padmavati-royal-reception-set',
  (select id from public.categories where name = 'Bridal Jewellery' limit 1),
  (select id from public.collections where title = 'The Bridal Edit' limit 1),
  18500,
  21500,
  'Opulent layered bridal set with rich emerald-and-gold tonal harmony.',
  'Conceived for grand evening receptions, this editorial demo set pairs dramatic antique-gold proportions with refined emerald accents for timeless photographic brilliance.',
  '["/images/hero-campaign.jpg","/images/collection-bridal.jpg","/images/prod-necklace-2.jpg"]'::jsonb,
  '["Antique Gold / Emerald"]'::jsonb,
  '[{"label":"Set Includes","value":"Layered Necklace, Haram & Earrings"},{"label":"Finish (Demo)","value":"Heirloom Antique Gold Tone"},{"label":"Closure","value":"Adjustable Braided Dori"},{"label":"Occasion","value":"Bridal Reception & Milestones"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  5,
  false,
  false,
  true,
  '2026-11-28T13:15:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Devi Heritage Temple Haram',
  'devi-heritage-temple-haram',
  (select id from public.categories where name = 'Temple Jewellery' limit 1),
  (select id from public.collections where title = 'Temple Treasures' limit 1),
  14200,
  16500,
  'Classic matte temple necklace sculpted with traditional motif drops and emerald hints.',
  'Honouring the sculptural poise of South Indian temple aesthetics, this demo haram rests gracefully over rich silk weaves and brings quiet majesty to ceremonial wardrobes.',
  '["/images/collection-temple.jpg","/images/about-editorial.jpg","/images/prod-jhumka-2.jpg"]'::jsonb,
  '["Matte Temple Gold","Antique Deep Gold"]'::jsonb,
  '[{"label":"Finish (Demo)","value":"Matte Antique Temple Gold"},{"label":"Accent Stones","value":"Emerald & Ruby-Tone Accents"},{"label":"Length","value":"Mid-Long Haram Silhouette"},{"label":"Closure","value":"Adjustable Silk Cord"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  7,
  true,
  false,
  true,
  '2026-11-20T15:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Kaveri Sculpted Coin Necklace',
  'kaveri-sculpted-coin-necklace',
  (select id from public.categories where name = 'Temple Jewellery' limit 1),
  (select id from public.collections where title = 'Temple Treasures' limit 1),
  9800,
  null,
  'Traditional layered coin-motif silhouette finished in warm muted antique gold.',
  'A timeless festive drape inspired by classic kasu silhouettes, refined for effortless pairing with both bridal chokers and standalone silk saree styling.',
  '["/images/about-editorial.jpg","/images/collection-temple.jpg"]'::jsonb,
  '["Antique Gold Tone"]'::jsonb,
  '[{"label":"Style","value":"Coin-Motif Temple Necklace"},{"label":"Finish (Demo)","value":"Muted Antique Gold Tone"},{"label":"Closure","value":"Adjustable Dori Tie"},{"label":"Styling","value":"Layerable or Solo"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  8,
  false,
  true,
  true,
  '2026-12-09T11:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Vani Floral Mugappu Chain',
  'vani-floral-mugappu-chain',
  (select id from public.categories where name = 'Chains' limit 1),
  (select id from public.collections where title = 'Everyday Elegance' limit 1),
  3850,
  4400,
  'Refined traditional gold-tone chain highlighted with an ornate ruby-emerald side mugappu.',
  'A graceful everyday statement featuring a delicate textured chain balanced by a floral side pendant accented with jewel-toned stones. Effortlessly transitions from intimate gatherings to festive evenings.',
  '["/images/prod-chain-1.jpg","/images/collection-everyday.jpg"]'::jsonb,
  '["18 Inches","22 Inches","24 Inches"]'::jsonb,
  '[{"label":"Finish (Demo)","value":"Antique Gold Tone"},{"label":"Feature","value":"Ornate Floral Side Mugappu"},{"label":"Lengths","value":"18\" / 22\" / 24\""},{"label":"Clasp","value":"Traditional S-Hook"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  16,
  true,
  false,
  true,
  '2026-11-30T10:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Tara Graceful Layered Chain',
  'tara-graceful-layered-chain',
  (select id from public.categories where name = 'Chains' limit 1),
  (select id from public.collections where title = 'Everyday Elegance' limit 1),
  2250,
  null,
  'Sleek minimalist gold-tone everyday chain designed for subtle modern layering.',
  'Softly gleaming links crafted for understated sophistication. Wear it solo for clean daily poise or pair it with a heritage mugappu chain for dimensional contrast.',
  '["/images/collection-everyday.jpg","/images/prod-chain-1.jpg"]'::jsonb,
  '["18 Inches","20 Inches"]'::jsonb,
  '[{"label":"Finish (Demo)","value":"Warm Gold Tone"},{"label":"Style","value":"Minimalist Everyday Link"},{"label":"Lengths","value":"18\" / 20\""},{"label":"Clasp","value":"Lobster Clasp"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  20,
  false,
  true,
  true,
  '2026-12-13T09:15:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Vellai Peacock Emerald Ring',
  'vellai-peacock-emerald-ring',
  (select id from public.categories where name = 'Rings' limit 1),
  (select id from public.collections where title = 'Temple Treasures' limit 1),
  1850,
  2200,
  'Sculpted antique gold-tone peacock ring crowned with a deep emerald cabochon.',
  'A signature conversation piece echoing Velora Aabarna''s peacock-and-emerald aesthetic. Features an adjustable inner band for comfortable styling across occasions.',
  '["/images/prod-ring-1.jpg","/images/about-editorial.jpg"]'::jsonb,
  '["Adjustable Free Size"]'::jsonb,
  '[{"label":"Motif","value":"Sculpted Peacock & Emerald Tone"},{"label":"Finish (Demo)","value":"Antique Gold Tone"},{"label":"Fit","value":"Adjustable Band"},{"label":"Occasion","value":"Festive, Bridal & Cocktail"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  13,
  true,
  true,
  true,
  '2026-12-14T14:30:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Aarunya Royal Emerald Band',
  'aarunya-royal-emerald-band',
  (select id from public.categories where name = 'Rings' limit 1),
  (select id from public.collections where title = 'Everyday Elegance' limit 1),
  1450,
  null,
  'Refined cocktail ring showcasing a luminous emerald-toned centre in warm gold.',
  'Balanced proportions and soft vintage detailing make this demo statement ring an effortless companion to silk drapes, linen kurtas, and evening attire alike.',
  '["/images/prod-ring-1.jpg","/images/collection-everyday.jpg"]'::jsonb,
  '["Adjustable Free Size"]'::jsonb,
  '[{"label":"Style","value":"Vintage-Inspired Cocktail Ring"},{"label":"Finish (Demo)","value":"Warm Antique Gold Tone"},{"label":"Fit","value":"Adjustable Band"},{"label":"Collection","value":"Everyday Elegance"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  4,
  false,
  false,
  true,
  '2026-11-27T11:40:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Suhana Emerald Statement Set',
  'suhana-emerald-statement-set',
  (select id from public.categories where name = 'Necklace Sets' limit 1),
  (select id from public.collections where title = 'The Bridal Edit' limit 1),
  11200,
  null,
  'Richly layered emerald-and-gold showcase necklace with coordinated studs.',
  'A harmonious blend of classic South Indian warmth and refined contemporary framing. Ideal for sangeet nights, receptions, and festive family portraits.',
  '["/images/prod-necklace-2.jpg","/images/prod-necklace-1.jpg"]'::jsonb,
  '["Emerald / Antique Gold"]'::jsonb,
  '[{"label":"Set Includes","value":"1 Statement Necklace, 1 Pair Earrings"},{"label":"Finish (Demo)","value":"Antique Gold Tone"},{"label":"Accent Stones","value":"Deep Emerald-Tone Stones"},{"label":"Closure","value":"Adjustable Tassel Cord"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  6,
  false,
  true,
  true,
  '2026-12-15T10:00:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
insert into public.products (
  name, slug, category_id, collection_id, price, previous_price,
  short_description, description, images, variants, specs, care_instructions,
  stock, is_bestseller, is_new_arrival, published, created_at
) values (
  'Meenakshi Festive Pearl Jhumkas',
  'meenakshi-festive-pearl-jhumkas',
  (select id from public.categories where name = 'Jhumkas' limit 1),
  (select id from public.collections where title = 'Everyday Elegance' limit 1),
  2150,
  2550,
  'Graceful medium-sized pearl-trimmed jhumkas crafted for effortless festive charm.',
  'Designed for women who love traditional charm without excess weight. Pairs harmoniously with handloom cottons, tussar silks, and celebratory drapes.',
  '["/images/prod-jhumka-1.jpg","/images/prod-earring-1.jpg"]'::jsonb,
  '["Standard Pair"]'::jsonb,
  '[{"label":"Style","value":"Compact Festive Jhumka"},{"label":"Finish (Demo)","value":"Warm Gold Tone"},{"label":"Closure","value":"Push-Back Closure"},{"label":"Set Includes","value":"1 Pair Jhumkas"}]'::jsonb,
  '["Store each piece separately in a soft dry pouch away from moisture.","Apply perfumes, hairsprays, and lotions before wearing your jewellery.","Gently wipe with a soft lint-free cloth after each occasion to retain its lustre.","Avoid direct contact with water, harsh chemicals, and prolonged sunlight."]'::jsonb,
  19,
  false,
  false,
  true,
  '2026-11-29T17:10:00.000Z'::timestamptz
)
on conflict (slug) do update set
  name = excluded.name,
  category_id = excluded.category_id,
  collection_id = excluded.collection_id,
  price = excluded.price,
  previous_price = excluded.previous_price,
  short_description = excluded.short_description,
  description = excluded.description,
  images = excluded.images,
  variants = excluded.variants,
  specs = excluded.specs,
  care_instructions = excluded.care_instructions,
  stock = excluded.stock,
  is_bestseller = excluded.is_bestseller,
  is_new_arrival = excluded.is_new_arrival,
  published = excluded.published;
