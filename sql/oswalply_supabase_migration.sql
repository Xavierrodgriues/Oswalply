-- ============================================================================
-- Oswalply Website: Supabase Schema, RLS Policies, Storage & Seed Migration
-- Run this SQL file in your Supabase SQL Editor (Dashboard -> SQL Editor)
-- or via Supabase CLI against your own Supabase project.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Site Pages (CMS copy for Home, Products, Brands, About, Enquiries, Contact, Footer)
CREATE TABLE IF NOT EXISTS public.site_pages (
  slug text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.site_pages TO anon, authenticated;
GRANT ALL ON public.site_pages TO service_role;

ALTER TABLE public.site_pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published Oswalply pages" ON public.site_pages;
CREATE POLICY "Anyone can read published Oswalply pages"
  ON public.site_pages FOR SELECT TO anon, authenticated
  USING (is_published = true);

-- 2. Catalog Categories
CREATE TABLE IF NOT EXISTS public.catalog_categories (
  slug text PRIMARY KEY,
  title text NOT NULL,
  tagline text NOT NULL,
  description text NOT NULL,
  range_text text NOT NULL,
  brand_names text[] NOT NULL DEFAULT ARRAY[]::text[],
  browse_items text[] NOT NULL DEFAULT ARRAY[]::text[],
  filters text[] NOT NULL DEFAULT ARRAY[]::text[],
  why_choose text NOT NULL,
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  cta_label text NOT NULL,
  sort_order integer NOT NULL,
  is_published boolean NOT NULL DEFAULT true
);

GRANT SELECT ON public.catalog_categories TO anon, authenticated;
GRANT ALL ON public.catalog_categories TO service_role;

ALTER TABLE public.catalog_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published Oswalply categories" ON public.catalog_categories;
CREATE POLICY "Anyone can read published Oswalply categories"
  ON public.catalog_categories FOR SELECT TO anon, authenticated
  USING (is_published = true);

-- 3. Catalog Ranges
CREATE TABLE IF NOT EXISTS public.catalog_ranges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_slug text NOT NULL REFERENCES public.catalog_categories(slug) ON DELETE CASCADE,
  name text NOT NULL,
  brand text,
  range_details text NOT NULL,
  sort_order integer NOT NULL,
  is_published boolean NOT NULL DEFAULT true,
  UNIQUE (category_slug, brand, name)
);

GRANT SELECT ON public.catalog_ranges TO anon, authenticated;
GRANT ALL ON public.catalog_ranges TO service_role;

ALTER TABLE public.catalog_ranges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published Oswalply ranges" ON public.catalog_ranges;
CREATE POLICY "Anyone can read published Oswalply ranges"
  ON public.catalog_ranges FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM public.catalog_categories AS categories
      WHERE categories.slug = category_slug AND categories.is_published = true
    )
  );

-- 4. Catalog Products (Full searchable/filterable product items & detail specs)
CREATE TABLE IF NOT EXISTS public.catalog_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  product_code text NOT NULL,
  name text NOT NULL,
  brand text NOT NULL,
  category_slug text NOT NULL REFERENCES public.catalog_categories(slug) ON DELETE CASCADE,
  image_url text NOT NULL DEFAULT '/images/oswalply-materials.jpg',
  key_spec text NOT NULL,
  overview text NOT NULL,
  specifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  filter_attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 1,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_catalog_products_category_slug
  ON public.catalog_products (category_slug);
CREATE INDEX IF NOT EXISTS idx_catalog_products_brand
  ON public.catalog_products (brand);

GRANT SELECT ON public.catalog_products TO anon, authenticated;
GRANT ALL ON public.catalog_products TO service_role;

ALTER TABLE public.catalog_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published Oswalply products" ON public.catalog_products;
CREATE POLICY "Anyone can read published Oswalply products"
  ON public.catalog_products FOR SELECT TO anon, authenticated
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM public.catalog_categories AS categories
      WHERE categories.slug = category_slug AND categories.is_published = true
    )
  );

-- 5. Project Enquiries (Least-privilege: public can INSERT, only service_role can SELECT/manage)
CREATE TABLE IF NOT EXISTS public.project_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  mobile_number text NOT NULL,
  email text,
  company text,
  project_location text NOT NULL,
  requirements text NOT NULL,
  attachment_path text,
  product_code text,
  privacy_accepted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.project_enquiries
  ADD COLUMN IF NOT EXISTS product_code text,
  ADD COLUMN IF NOT EXISTS privacy_accepted boolean NOT NULL DEFAULT false;

GRANT INSERT ON public.project_enquiries TO anon, authenticated;
GRANT ALL ON public.project_enquiries TO service_role;

ALTER TABLE public.project_enquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit Oswalply enquiry with privacy consent" ON public.project_enquiries;
CREATE POLICY "Anyone can submit Oswalply enquiry with privacy consent"
  ON public.project_enquiries FOR INSERT TO anon, authenticated
  WITH CHECK (
    privacy_accepted = true
    AND char_length(trim(name)) > 0
    AND char_length(trim(mobile_number)) > 0
    AND char_length(trim(project_location)) > 0
    AND char_length(trim(requirements)) > 0
  );

-- 6. Storage Bucket for Optional Material List or Drawing Uploads
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'enquiry-attachments',
  'enquiry-attachments',
  false,
  10485760,
  ARRAY[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Anyone can upload Oswalply enquiry attachments" ON storage.objects;
CREATE POLICY "Anyone can upload Oswalply enquiry attachments"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'enquiry-attachments');

-- 7. Public Storage Bucket for Admin-Uploaded Product & Category Images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- 8. Admin Users & Role Helper (Least-Privilege: only listed admins can write)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.admin_users TO authenticated;
GRANT ALL ON public.admin_users TO service_role;

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read own admin_users row" ON public.admin_users;
CREATE POLICY "Admins can read own admin_users row"
  ON public.admin_users FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.is_oswalply_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_oswalply_admin() TO anon, authenticated;

-- Admin write & read-all RLS policies across catalogue, pages, enquiries & storage
GRANT INSERT, UPDATE, DELETE ON public.site_pages TO authenticated;
DROP POLICY IF EXISTS "Admins can manage all Oswalply pages" ON public.site_pages;
CREATE POLICY "Admins can manage all Oswalply pages"
  ON public.site_pages FOR ALL TO authenticated
  USING (public.is_oswalply_admin())
  WITH CHECK (public.is_oswalply_admin());

GRANT INSERT, UPDATE, DELETE ON public.catalog_categories TO authenticated;
DROP POLICY IF EXISTS "Admins can manage all Oswalply categories" ON public.catalog_categories;
CREATE POLICY "Admins can manage all Oswalply categories"
  ON public.catalog_categories FOR ALL TO authenticated
  USING (public.is_oswalply_admin())
  WITH CHECK (public.is_oswalply_admin());

GRANT INSERT, UPDATE, DELETE ON public.catalog_ranges TO authenticated;
DROP POLICY IF EXISTS "Admins can manage all Oswalply ranges" ON public.catalog_ranges;
CREATE POLICY "Admins can manage all Oswalply ranges"
  ON public.catalog_ranges FOR ALL TO authenticated
  USING (public.is_oswalply_admin())
  WITH CHECK (public.is_oswalply_admin());

GRANT INSERT, UPDATE, DELETE ON public.catalog_products TO authenticated;
DROP POLICY IF EXISTS "Admins can manage all Oswalply products" ON public.catalog_products;
CREATE POLICY "Admins can manage all Oswalply products"
  ON public.catalog_products FOR ALL TO authenticated
  USING (public.is_oswalply_admin())
  WITH CHECK (public.is_oswalply_admin());

GRANT SELECT, DELETE ON public.project_enquiries TO authenticated;
DROP POLICY IF EXISTS "Admins can view and delete Oswalply enquiries" ON public.project_enquiries;
CREATE POLICY "Admins can view and delete Oswalply enquiries"
  ON public.project_enquiries FOR SELECT TO authenticated
  USING (public.is_oswalply_admin());

DROP POLICY IF EXISTS "Admins can delete Oswalply enquiries" ON public.project_enquiries;
CREATE POLICY "Admins can delete Oswalply enquiries"
  ON public.project_enquiries FOR DELETE TO authenticated
  USING (public.is_oswalply_admin());

DROP POLICY IF EXISTS "Public can view Oswalply product images" ON storage.objects;
CREATE POLICY "Public can view Oswalply product images"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins can upload Oswalply product images" ON storage.objects;
CREATE POLICY "Admins can upload Oswalply product images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND public.is_oswalply_admin());

DROP POLICY IF EXISTS "Admins can update Oswalply product images" ON storage.objects;
CREATE POLICY "Admins can update Oswalply product images"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND public.is_oswalply_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_oswalply_admin());

DROP POLICY IF EXISTS "Admins can delete Oswalply product images" ON storage.objects;
CREATE POLICY "Admins can delete Oswalply product images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND public.is_oswalply_admin());

DROP POLICY IF EXISTS "Admins can view Oswalply enquiry attachments" ON storage.objects;
CREATE POLICY "Admins can view Oswalply enquiry attachments"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'enquiry-attachments' AND public.is_oswalply_admin());

DROP POLICY IF EXISTS "Admins can delete Oswalply enquiry attachments" ON storage.objects;
CREATE POLICY "Admins can delete Oswalply enquiry attachments"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'enquiry-attachments' AND public.is_oswalply_admin());

-- ============================================================================
-- Seed Data: Site Pages
-- ============================================================================
INSERT INTO public.site_pages (slug, title, description, content) VALUES
('home', 'Oswalply | Plywood, Laminates, Hardware & Kitchens', 'Explore plywood, boards, laminates, veneers, hardware and kitchen products at Oswalply. Browse the catalogue and request a project quote.', $$
{"hero_title":"From the first sheet to the final fitting","hero_body":"Explore plywood, boards, decorative surfaces and hardware for homes and commercial interiors. Find the fittings that make a kitchen work, the finish that suits a room and the materials that bring a furniture drawing to life.","explore_button":"Explore Products","quote_button":"Get a Quote","browse_title":"Browse by category","projects_title":"What are you working on?","project_types":[{"title":"Kitchen renovation","description":"Bring your cabinet layout, storage needs and appliance sizes into one enquiry."},{"title":"Custom furniture","description":"Source boards, decorative finishes and fittings from your furniture drawing or cutting list."},{"title":"Commercial interiors","description":"Share a material schedule for your office, showroom or other fit-out."}],"requirements_title":"Have a drawing or material list?","requirements_body":"Send us your preferred brands, sizes and quantities. If you’re still deciding, include a sketch, reference photo or drawing so we can understand what you need.","requirements_button":"Send Your Requirements"}
$$::jsonb),
('products', 'Products | Oswalply', 'Browse Oswalply products by category or brand, search ranges, and enquire about price and availability.', $$
{"title":"Find products for your project","description":"Browse by category or brand. Open a product to see the information you need to compare options, then enquire about price and availability.","search_placeholder":"Search products, brands or model numbers","empty_title":"No products match these filters.","empty_description":"Try a different search or clear your filters."}
$$::jsonb),
('brands', 'Brands | Oswalply', 'Browse the brands behind Oswalply plywood, fittings, laminates, kitchen products and interior materials.', $$
{"title":"Browse the brands behind your project","description":"Looking for a particular board, fitting, laminate or appliance? Explore our catalogue by brand. If you have a model number or design code, include it in your enquiry.","button":"View Products by Brand"}
$$::jsonb),
('about', 'About Us | Oswalply', 'Materials for homes, furniture and commercial interiors from Oswalply.', $$
{"title":"Materials for homes, furniture and commercial interiors","description":"Oswalply brings together plywood, boards, decorative surfaces, architectural hardware and kitchen products for homeowners, designers, carpenters and contractors. Whether you’re choosing finishes for one room or sourcing from a detailed material schedule, you can browse by category or brand and send one enquiry for the products you need.","button":"Explore the Catalogue"}
$$::jsonb),
('project-enquiries', 'Project Enquiries | Oswalply', 'Share your project requirements, preferred brands, product codes, sizes and quantities with Oswalply.', $$
{"title":"One enquiry for your full material list","description":"Share your project requirements, whether it’s a single product, a home renovation or a commercial fit-out. Add preferred brands, product codes, sizes and quantities where available.","fields":{"name":"Name","mobile":"Mobile Number","email":"Email (optional)","company":"Company (optional)","location":"Project Location","requirements":"Requirements","attachment":"Upload Material List or Drawing (optional)"},"submit_button":"Request a Quote","success_message":"Thank you. Your enquiry has been received.","error_message":"Your enquiry could not be sent. Please try again or use the contact details on our Contact page.","privacy_notice":"Add the client-approved Privacy Policy before collecting enquiry details."}
$$::jsonb),
('contact', 'Contact | Oswalply', 'Let’s talk about what you need. Contact Oswalply about a board, finish, fitting or project requirement.', $$
{"title":"Let’s talk about what you need","description":"Looking for a particular board, finish or fitting? Contact Oswalply with your requirements. If you’re matching an existing product, include a photo or model number.","demo_details":true,"address":"Demo showroom: 14 Design Avenue, Sector 18, Gurugram, Haryana, India","phone":"+91 00000 00000","whatsapp":"+91 00000 00000","email":"hello@oswalply.example","hours":"Monday–Saturday, 10:00 am–7:00 pm","map_url":"https://maps.google.com/?q=14+Design+Avenue+Sector+18+Gurugram"}
$$::jsonb),
('footer', 'Oswalply', 'Plywood, decorative surfaces, hardware and kitchen products for residential and commercial interiors.', $$
{"description":"Plywood, decorative surfaces, hardware and kitchen products for residential and commercial interiors.","links":["Products","Brands","Project Enquiries","About Us","Contact"],"privacy_notice":"Add the client-approved Privacy Policy before collecting enquiry details."}
$$::jsonb)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  content = EXCLUDED.content,
  updated_at = now();

-- ============================================================================
-- Seed Data: Catalog Categories
-- ============================================================================
INSERT INTO public.catalog_categories
  (slug, title, tagline, description, range_text, brand_names, browse_items, filters, why_choose, faqs, cta_label, sort_order)
VALUES
('plywood-boards', 'Plywood & Boards', 'Choose the right board for the job', 'Plywood, MDF and cement sheets for furniture, cabinetry and interior projects.', 'Browse plywood for furniture and cabinetry, MDF for applications such as painted or routed panels, and cement sheets for projects where the specific product is suitable for the intended installation.', ARRAY['SRG','Stera','Reliance Relwood','Action TESA','SHERA'], ARRAY[]::text[], ARRAY['Board Type','Brand','Grade','Thickness','Sheet Size'], 'Compare plywood, MDF and cement sheets in one catalogue. Send one material list covering board grades, thicknesses and quantities, along with any laminates or fittings you need for the same job.', $$[{"question":"What details should I send for a plywood quote?","answer":"Share the application, preferred grade, sheet size, thickness and quantity. Include the brand or product code if it has already been specified."},{"question":"Can I enquire about plywood and MDF together?","answer":"Yes. Include both in your material list and identify what each board will be used for, such as cabinet bodies, shutters or decorative panels."},{"question":"How do I enquire about cement sheets for my project?","answer":"Tell us where the sheets will be installed and share any specified thickness or product code. Check the selected sheet’s manufacturer guidance for suitability and installation."}]$$::jsonb, 'Get a Board Quote', 1),
('hardware-accessories', 'Hardware & Accessories', 'Make every door and drawer work the way it should', 'Cabinet fittings, locks, handles and hardware for everyday use.', 'Explore cabinet fittings, drawer hardware, handles, locks and door fittings. Compare dimensions, finish and mounting details to find the right fit for a new installation or replacement.', ARRAY['Hettich','Ozone','Kich','Godrej','Flora','Labacha'], ARRAY[]::text[], ARRAY['Hardware Type','Brand','Finish','Size','Application'], 'Browse handles and the fittings behind them in the same catalogue. If you’re replacing an existing fitting, you can send photos and measurements with your enquiry.', $$[{"question":"What should I measure before replacing a handle?","answer":"Measure from the centre of one screw hole to the centre of the other. Send that measurement with a photo and your preferred finish."},{"question":"Can I enquire about a replacement hinge from a photo?","answer":"Yes. Include a photo of the hinge with the door open, the brand or model markings if visible, and the door thickness if available."},{"question":"What should I compare when selecting drawer runners?","answer":"Check cabinet depth, runner length, opening travel, load rating and closing mechanism against the selected model’s specifications."}]$$::jsonb, 'Enquire About Hardware', 2),
('modular-kitchens-appliances', 'Modular Kitchens & Appliances', 'Plan a kitchen around how you cook', 'Plan cabinetry, fittings and appliances together.', 'Explore Sleek modular kitchens by Asian Paints, along with cabinet fittings, storage options and kitchen appliances. Start with the room layout, then consider where you prep, cook and store the things you use most.', ARRAY['Sleek by Asian Paints'], ARRAY['Modular Kitchens','Storage & Organisers','Kitchen Hardware','Appliances'], ARRAY['Product Type','Brand','Cabinet Width','Finish','Installation Type'], 'Bring your cabinetry, storage and appliance requirements into one enquiry. Share your kitchen plan so you can consider cabinet openings, drawer space and appliance dimensions together.', $$[{"question":"What should I send for a modular kitchen enquiry?","answer":"Share a drawing or room measurements, photos if available, preferred finishes and the appliances you plan to use."},{"question":"Can I enquire about fittings for an existing kitchen?","answer":"Yes. Send cabinet dimensions and photos of the units you want to update, along with the fittings or accessories you’re looking for."},{"question":"When should I select built-in appliances?","answer":"Shortlist the appliance models before finalising cabinet openings. Check the manufacturer’s installation dimensions, ventilation and access requirements for each model."}]$$::jsonb, 'Send Your Kitchen Plan', 3),
('laminates', 'Laminates', 'Find a finish that works with the whole room', 'Explore colours, patterns and textures for furniture and interiors.', 'Explore laminate colours, patterns and textures for furniture, cabinetry and panelling. Compare a shortlisted sample with your flooring, wall colour and hardware in the room’s lighting.', ARRAY['Green','Advance','Century','Overlay','Hom Mica','Leather Art','Euro Pratik','Gloirio','Glo'], ARRAY[]::text[], ARRAY['Brand','Colour','Pattern','Finish','Thickness'], 'Compare designs across multiple laminate brands. Send a single enquiry for your shortlisted laminate codes and the boards or fittings you need alongside them.', $$[{"question":"How do I enquire about a specific laminate?","answer":"Send the brand, design code, finish and quantity. Include a photo of the sample label if you have one."},{"question":"Can I use the website image to finalise a colour?","answer":"Use website images to shortlist options. Ask to see a physical sample before finalising, as colour and texture can look different on screen."},{"question":"What information helps when matching an existing laminate?","answer":"The original brand and design code are the best starting points. Send a close-up photo and mention whether matching the colour, texture or both matters most."}]$$::jsonb, 'Explore Laminates', 4),
('veneers', 'Veneers', 'Bring natural wood grain into your interiors', 'Discover natural wood grain for panelling, furniture and feature surfaces.', 'Explore veneer from Timex, Green and Gracious for furniture, wall panels and feature surfaces. Compare the grain and tone you want, especially across adjacent panels or doors.', ARRAY['Timex','Green','Gracious'], ARRAY[]::text[], ARRAY['Brand','Wood Tone','Grain Pattern','Sheet Size'], 'Compare veneer ranges by grain and tone, then enquire with the panel sizes and layout. For adjoining panels, use the same enquiry to ask about sheet matching.', $$[{"question":"Will every veneer sheet have the same appearance?","answer":"Natural wood grain and tone can vary between sheets. If the sheets will sit side by side, ask about matching before finalising your selection."},{"question":"What should I send for a veneer enquiry?","answer":"Share your preferred tone, grain, panel dimensions and approximate quantity. Include a drawing if the grain needs to run in a particular direction."},{"question":"Can I enquire using a reference photo?","answer":"Yes. Send the reference and mention which details you like, such as the colour, grain direction or level of variation."}]$$::jsonb, 'Enquire About Veneers', 5),
('soffits-profiles', 'Soffits & Profiles', 'Finish the ceiling, the edge and the join', 'Explore soffits and profiles for ceilings, joins and edges.', 'Explore VOX soffits and Koil profiles for details where surfaces meet or end. Share the installation location and a drawing or photo to help identify the product you need.', ARRAY['VOX','Koil'], ARRAY[]::text[], ARRAY['Product Type','Brand','Finish','Dimensions'], 'Browse soffits and profiles together so you can plan what happens at the edge of the installation. Include corners, joins and terminations in your enquiry.', $$[{"question":"What should I measure for a soffit enquiry?","answer":"Share the approximate area, the lengths involved and photos or a drawing showing the location and edges."},{"question":"Can I enquire about a profile using a drawing?","answer":"Yes. Include the profile shape, dimensions and intended finish, and show where it will sit against the adjoining surface."},{"question":"Can I select a soffit or profile for an outdoor location?","answer":"Tell us whether the location is indoors, sheltered or directly exposed. Check the chosen model’s manufacturer guidance for installation and exposure suitability."}]$$::jsonb, 'Enquire About Soffits & Profiles', 6),
('adhesives-tapes-fasteners', 'Adhesives, Tapes & Fasteners', 'Find the right supplies for assembly and fitting', 'Find supplies for furniture assembly and installation.', 'Browse adhesives, tapes and screws for furniture and interior installation enquiries. Share what you’re joining and where the product will be used so you can compare suitable options.', ARRAY['Pidilite Fevicol','Astral','3M','LP'], ARRAY[]::text[], ARRAY['Product Type','Brand','Application','Size or Pack Size'], 'Add adhesives, tapes and screws to the same list as your boards and hardware. Include quantities or pack sizes to get a quote that reflects the whole job.', $$[{"question":"Which adhesive or tape should I enquire about?","answer":"Tell us which two materials you’re joining, their surface finish and the environment where they’ll be used. Check the selected product’s instructions for compatibility."},{"question":"What details help identify a screw?","answer":"Send the length, diameter, head type and intended material if known. Include a photo or product code if you’re matching an existing fastener."},{"question":"Can I send a combined requirement for a site?","answer":"Yes. Include the product codes, required sizes or pack sizes, and quantities in one enquiry."}]$$::jsonb, 'Get an Installation Supplies Quote', 7),
('mattresses', 'Mattresses', 'Find the right size and feel for your bed', 'Explore King Koil mattresses by size and comfort preference.', 'Explore King Koil mattresses by bed dimensions, comfort preference and model. If you’re replacing a mattress, measure inside the bed frame before enquiring.', ARRAY['King Koil'], ARRAY[]::text[], ARRAY['Mattress Size','Comfort Preference','Model'], 'Explore the King Koil range through a dedicated catalogue section. Enquire using your actual bed dimensions and comfort preferences to narrow down the choices.', $$[{"question":"What measurements should I send?","answer":"Send the inside length and width of your bed frame. If mattress height matters for your bed design, include that measurement too."},{"question":"How can I compare mattress models?","answer":"Compare size, height and the manufacturer’s comfort description for each model. Mention whether you prefer a softer or firmer feel when you enquire."},{"question":"Can I ask about a specific King Koil model?","answer":"Yes. Send the exact model name and bed size so price and availability can be checked for that combination."}]$$::jsonb, 'Enquire About King Koil Mattresses', 8)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  range_text = EXCLUDED.range_text,
  brand_names = EXCLUDED.brand_names,
  browse_items = EXCLUDED.browse_items,
  filters = EXCLUDED.filters,
  why_choose = EXCLUDED.why_choose,
  faqs = EXCLUDED.faqs,
  cta_label = EXCLUDED.cta_label,
  sort_order = EXCLUDED.sort_order;

-- ============================================================================
-- Seed Data: Catalog Ranges
-- ============================================================================
INSERT INTO public.catalog_ranges (category_slug, name, brand, range_details, sort_order) VALUES
('plywood-boards','Plywood','SRG','Plywood, MDF and cement sheets for furniture, cabinetry and interior projects.',1),
('plywood-boards','Plywood','Stera','Plywood, MDF and cement sheets for furniture, cabinetry and interior projects.',2),
('plywood-boards','Plywood','Reliance Relwood','Plywood, MDF and cement sheets for furniture, cabinetry and interior projects.',3),
('plywood-boards','MDF','Action TESA','Plywood, MDF and cement sheets for furniture, cabinetry and interior projects.',4),
('plywood-boards','Cement sheets','SHERA','Plywood, MDF and cement sheets for furniture, cabinetry and interior projects.',5),
('hardware-accessories','Hardware & Accessories','Hettich','Cabinet fittings, locks, handles and hardware for everyday use.',1),
('hardware-accessories','Hardware & Accessories','Ozone','Cabinet fittings, locks, handles and hardware for everyday use.',2),
('hardware-accessories','Hardware & Accessories','Kich','Cabinet fittings, locks, handles and hardware for everyday use.',3),
('hardware-accessories','Hardware & Accessories','Godrej','Cabinet fittings, locks, handles and hardware for everyday use.',4),
('hardware-accessories','Hardware & Accessories','Flora','Cabinet fittings, locks, handles and hardware for everyday use.',5),
('hardware-accessories','Hardware & Accessories','Labacha','Cabinet fittings, locks, handles and hardware for everyday use.',6),
('modular-kitchens-appliances','Modular Kitchens','Sleek by Asian Paints','Plan cabinetry, fittings and appliances together.',1),
('modular-kitchens-appliances','Storage & Organisers',NULL,'Plan cabinetry, fittings and appliances together.',2),
('modular-kitchens-appliances','Kitchen Hardware',NULL,'Plan cabinetry, fittings and appliances together.',3),
('modular-kitchens-appliances','Appliances',NULL,'Plan cabinetry, fittings and appliances together.',4),
('laminates','Laminate range','Green','Explore colours, patterns and textures for furniture and interiors.',1),
('laminates','Laminate range','Advance','Explore colours, patterns and textures for furniture and interiors.',2),
('laminates','Laminate range','Century','Explore colours, patterns and textures for furniture and interiors.',3),
('laminates','Laminate range','Overlay','Explore colours, patterns and textures for furniture and interiors.',4),
('laminates','Laminate range','Hom Mica','Explore colours, patterns and textures for furniture and interiors.',5),
('laminates','Laminate range','Leather Art','Explore colours, patterns and textures for furniture and interiors.',6),
('laminates','Laminate range','Euro Pratik','Explore colours, patterns and textures for furniture and interiors.',7),
('laminates','Laminate range','Gloirio','Explore colours, patterns and textures for furniture and interiors.',8),
('laminates','Laminate range','Glo','Explore colours, patterns and textures for furniture and interiors.',9),
('veneers','Veneer range','Timex','Discover natural wood grain for panelling, furniture and feature surfaces.',1),
('veneers','Veneer range','Green','Discover natural wood grain for panelling, furniture and feature surfaces.',2),
('veneers','Veneer range','Gracious','Discover natural wood grain for panelling, furniture and feature surfaces.',3),
('soffits-profiles','Soffits','VOX','Explore soffits and profiles for ceilings, joins and edges.',1),
('soffits-profiles','Profiles','Koil','Explore soffits and profiles for ceilings, joins and edges.',2),
('adhesives-tapes-fasteners','Fevicol','Pidilite Fevicol','Find supplies for furniture assembly and installation.',1),
('adhesives-tapes-fasteners','Product range to confirm','Astral','Find supplies for furniture assembly and installation.',2),
('adhesives-tapes-fasteners','Tapes','3M','Find supplies for furniture assembly and installation.',3),
('adhesives-tapes-fasteners','Screws','LP','Find supplies for furniture assembly and installation.',4),
('mattresses','Mattresses','King Koil','Explore King Koil mattresses by size and comfort preference.',1)
ON CONFLICT (category_slug, brand, name) DO UPDATE SET
  range_details = EXCLUDED.range_details,
  sort_order = EXCLUDED.sort_order;

-- ============================================================================
-- Seed Data: Catalog Products (Covers all 8 categories and all 30+ brands)
-- ============================================================================
INSERT INTO public.catalog_products
  (slug, product_code, name, brand, category_slug, image_url, key_spec, overview, specifications, filter_attributes, faqs, sort_order)
VALUES
-- 1. Plywood & Boards
(
  'srg-architectural-bwr-plywood-19mm',
  'SRG-PLY-19-8X4',
  'SRG Architectural BWR Plywood',
  'SRG',
  'plywood-boards',
  '/images/oswalply-materials.jpg',
  'BWR Grade • 19 mm • 8 x 4 ft',
  'Plywood sheet for residential cabinetry, wardrobe carcasses, and custom furniture fabrication where moisture resistance is required.',
  $$[{"label":"Board Type","value":"Plywood"},{"label":"Grade","value":"BWR"},{"label":"Thickness","value":"19 mm"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Typical Application","value":"Cabinet bodies, wardrobes, interior furniture"}]$$::jsonb,
  $${"Board Type":"Plywood","Brand":"SRG","Grade":"BWR","Thickness":"19 mm","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[{"question":"What details should I include when requesting SRG plywood?","answer":"Share your required thickness, grade, sheet count, and whether sheets are for shutters or carcass work."}]$$::jsonb,
  1
),
(
  'stera-commercial-mr-plywood-12mm',
  'STR-PLY-12-8X4',
  'Stera Interior MR Plywood',
  'Stera',
  'plywood-boards',
  '/images/oswalply-materials.jpg',
  'MR Grade • 12 mm • 8 x 4 ft',
  'Interior-grade plywood for dry indoor furniture backing, shelving, panelling, and light cabinetry work.',
  $$[{"label":"Board Type","value":"Plywood"},{"label":"Grade","value":"MR"},{"label":"Thickness","value":"12 mm"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Typical Application","value":"Interior panelling, dry cabinetry, partitions"}]$$::jsonb,
  $${"Board Type":"Plywood","Brand":"Stera","Grade":"MR","Thickness":"12 mm","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[]$$::jsonb,
  2
),
(
  'reliance-relwood-bwp-marine-plywood-18mm',
  'REL-BWP-18-8X4',
  'Reliance Relwood BWP Plywood',
  'Reliance Relwood',
  'plywood-boards',
  '/images/oswalply-materials.jpg',
  'BWP Grade • 18 mm • 8 x 4 ft',
  'Boiling water proof plywood suited to kitchen base units, utility cabinetry, and humid interior zones.',
  $$[{"label":"Board Type","value":"Plywood"},{"label":"Grade","value":"BWP"},{"label":"Thickness","value":"18 mm"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Typical Application","value":"Kitchen carcasses, under-sink cabinets, wet-zone furniture"}]$$::jsonb,
  $${"Board Type":"Plywood","Brand":"Reliance Relwood","Grade":"BWP","Thickness":"18 mm","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[]$$::jsonb,
  3
),
(
  'action-tesa-hdhmr-mdf-board-18mm',
  'TESA-MDF-18-8X4',
  'Action TESA Routable MDF Board',
  'Action TESA',
  'plywood-boards',
  '/images/oswalply-materials.jpg',
  'Interior MDF • 18 mm • 8 x 4 ft',
  'Smooth-faced MDF board suited for painted shutters, CNC-routed decorative panels, and fluted wall elements.',
  $$[{"label":"Board Type","value":"MDF"},{"label":"Grade","value":"High-Density Interior"},{"label":"Thickness","value":"18 mm"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Typical Application","value":"Painted shutters, CNC routing, wall panelling"}]$$::jsonb,
  $${"Board Type":"MDF","Brand":"Action TESA","Grade":"High-Density Interior","Thickness":"18 mm","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[{"question":"Can MDF and plywood be combined in one quote?","answer":"Yes. List both in your material schedule and indicate which sheets are for bodies versus routed or painted shutters."}]$$::jsonb,
  4
),
(
  'shera-fibre-cement-sheet-8mm',
  'SHR-CEM-08-8X4',
  'SHERA Fibre Cement Board',
  'SHERA',
  'plywood-boards',
  '/images/oswalply-materials.jpg',
  'Cement Sheet • 8 mm • 8 x 4 ft',
  'Fibre cement board for partitions, wall linings, and ceiling applications where manufacturer guidance supports the installation environment.',
  $$[{"label":"Board Type","value":"Cement Sheet"},{"label":"Grade","value":"Fibre Cement"},{"label":"Thickness","value":"8 mm"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Installation Note","value":"Verify site exposure against SHERA manufacturer installation guidance"}]$$::jsonb,
  $${"Board Type":"Cement Sheet","Brand":"SHERA","Grade":"Fibre Cement","Thickness":"8 mm","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[]$$::jsonb,
  5
),

-- 2. Hardware & Accessories
(
  'hettich-soft-close-concealed-hinge-110',
  'HET-HNG-110-SC',
  'Hettich Soft-Close Concealed Hinge',
  'Hettich',
  'hardware-accessories',
  '/images/oswalply-materials.jpg',
  'Concealed Hinge • Nickel Plated • 35 mm Cup',
  'Soft-close cabinet hinge for full-overlay wardrobe and kitchen shutters, supporting controlled closing action.',
  $$[{"label":"Hardware Type","value":"Cabinet Hinge"},{"label":"Finish","value":"Nickel Plated"},{"label":"Cup Diameter & Depth","value":"35 mm cup / 11.6 mm depth"},{"label":"Opening Angle","value":"110°"},{"label":"Application","value":"Kitchen & wardrobe cabinet doors"}]$$::jsonb,
  $${"Hardware Type":"Cabinet Hinge","Brand":"Hettich","Finish":"Nickel Plated","Size":"35 mm Cup","Application":"Cabinet Doors"}$$::jsonb,
  $$[{"question":"What information is needed for replacement hinges?","answer":"Send a photo of the hinge with the door open, visible markings, and door thickness."}]$$::jsonb,
  6
),
(
  'hettich-quadro-drawer-runner-500mm',
  'HET-RUN-500-FE',
  'Hettich Full-Extension Drawer Runner',
  'Hettich',
  'hardware-accessories',
  '/images/oswalply-materials.jpg',
  'Drawer Runner • Zinc Plated • 500 mm',
  'Concealed undermount drawer slide with soft-closing action for deep kitchen drawers and wardrobe organisers.',
  $$[{"label":"Hardware Type","value":"Drawer Runner"},{"label":"Finish","value":"Zinc Plated Steel"},{"label":"Runner Length","value":"500 mm"},{"label":"Extension","value":"Full Extension"},{"label":"Application","value":"Modular kitchen & wardrobe drawers"}]$$::jsonb,
  $${"Hardware Type":"Drawer Runner","Brand":"Hettich","Finish":"Zinc Plated Steel","Size":"500 mm","Application":"Drawers"}$$::jsonb,
  $$[]$$::jsonb,
  7
),
(
  'ozone-architectural-mortise-lock-set',
  'OZN-LCK-SS-240',
  'Ozone Stainless Steel Mortise Lock Set',
  'Ozone',
  'hardware-accessories',
  '/images/oswalply-materials.jpg',
  'Door Lock • Brushed SS • 240 mm Escutcheon',
  'Architectural lever handle and mortise lock assembly for interior bedroom and office doors.',
  $$[{"label":"Hardware Type","value":"Door Lock"},{"label":"Finish","value":"Brushed Stainless Steel"},{"label":"Fitting Dimensions","value":"240 x 50 mm plate / 85 mm centre"},{"label":"Door Thickness Range","value":"32–45 mm"},{"label":"Application","value":"Interior timber & flush doors"}]$$::jsonb,
  $${"Hardware Type":"Door Lock","Brand":"Ozone","Finish":"Brushed Stainless Steel","Size":"240 mm","Application":"Interior Doors"}$$::jsonb,
  $$[]$$::jsonb,
  8
),
(
  'kich-cabinet-bar-handle-160mm',
  'KCH-HDL-160-SS',
  'Kich Brushed Steel Cabinet Pull',
  'Kich',
  'hardware-accessories',
  '/images/oswalply-materials.jpg',
  'Cabinet Handle • Satin SS • 160 mm C-to-C',
  'Linear stainless steel cabinet pull designed for kitchen drawers, tall units, and contemporary wardrobes.',
  $$[{"label":"Hardware Type","value":"Cabinet Handle"},{"label":"Finish","value":"Satin Stainless Steel"},{"label":"Centre-to-Centre","value":"160 mm"},{"label":"Overall Length & Projection","value":"172 mm length / 32 mm projection"},{"label":"Application","value":"Cabinet shutters & drawers"}]$$::jsonb,
  $${"Hardware Type":"Cabinet Handle","Brand":"Kich","Finish":"Satin Stainless Steel","Size":"160 mm","Application":"Cabinet Doors"}$$::jsonb,
  $$[]$$::jsonb,
  9
),
(
  'godrej-cam-lock-wardrobe-22mm',
  'GDR-LCK-CAM-22',
  'Godrej Multi-Purpose Wardrobe Lock',
  'Godrej',
  'hardware-accessories',
  '/images/oswalply-materials.jpg',
  'Cabinet Lock • Bright Chrome • 22 mm Barrel',
  'Keyed cylinder cabinet lock for residential wardrobes, office pedestals, and storage cupboards.',
  $$[{"label":"Hardware Type","value":"Cabinet Lock"},{"label":"Finish","value":"Bright Chrome"},{"label":"Barrel Size","value":"22 mm"},{"label":"Panel Thickness","value":"Up to 19 mm"},{"label":"Application","value":"Wardrobes & office drawers"}]$$::jsonb,
  $${"Hardware Type":"Cabinet Lock","Brand":"Godrej","Finish":"Bright Chrome","Size":"22 mm","Application":"Drawers"}$$::jsonb,
  $$[]$$::jsonb,
  10
),
(
  'flora-antique-brass-profile-handle-128mm',
  'FLR-HDL-128-AB',
  'Flora Edge Profile Cabinet Handle',
  'Flora',
  'hardware-accessories',
  '/images/oswalply-materials.jpg',
  'Cabinet Handle • Matte Black • 128 mm C-to-C',
  'Minimalist cabinet handle for modern shutter fronts where clean edge alignment is desired.',
  $$[{"label":"Hardware Type","value":"Cabinet Handle"},{"label":"Finish","value":"Matte Black"},{"label":"Centre-to-Centre","value":"128 mm"},{"label":"Projection","value":"28 mm"},{"label":"Application","value":"Cabinet shutters & drawers"}]$$::jsonb,
  $${"Hardware Type":"Cabinet Handle","Brand":"Flora","Finish":"Matte Black","Size":"128 mm","Application":"Cabinet Doors"}$$::jsonb,
  $$[]$$::jsonb,
  11
),
(
  'labacha-knurled-cabinet-handle-224mm',
  'LBC-HDL-224-BG',
  'Labacha Architectural Bar Handle',
  'Labacha',
  'hardware-accessories',
  '/images/oswalply-materials.jpg',
  'Cabinet Handle • Brushed Gold • 224 mm C-to-C',
  'Long-span architectural cabinet pull for tall wardrobe doors and wide kitchen pantry shutters.',
  $$[{"label":"Hardware Type","value":"Cabinet Handle"},{"label":"Finish","value":"Brushed Gold"},{"label":"Centre-to-Centre","value":"224 mm"},{"label":"Overall Length","value":"240 mm"},{"label":"Application","value":"Wardrobes & tall units"}]$$::jsonb,
  $${"Hardware Type":"Cabinet Handle","Brand":"Labacha","Finish":"Brushed Gold","Size":"224 mm","Application":"Cabinet Doors"}$$::jsonb,
  $$[]$$::jsonb,
  12
),

-- 3. Modular Kitchens & Appliances
(
  'sleek-l-shape-modular-kitchen-system',
  'SLK-KIT-MOD-01',
  'Sleek Modular Kitchen Cabinetry System',
  'Sleek by Asian Paints',
  'modular-kitchens-appliances',
  '/images/oswalply-materials.jpg',
  'Modular Kitchens • 600 mm Module • Matte Laminate',
  'Configurable base, wall, and tall kitchen cabinetry engineered around your room layout, prep zones, and storage needs.',
  $$[{"label":"Product Type","value":"Modular Kitchens"},{"label":"Cabinet Width","value":"600 mm standard module"},{"label":"Finish","value":"Matte Laminate"},{"label":"Installation Type","value":"Factory-Finished Modular"},{"label":"Planning Note","value":"Share room dimensions & appliance shortlist prior to finalisation"}]$$::jsonb,
  $${"Product Type":"Modular Kitchens","Brand":"Sleek by Asian Paints","Cabinet Width":"600 mm","Finish":"Matte Laminate","Installation Type":"Modular System"}$$::jsonb,
  $$[]$$::jsonb,
  13
),
(
  'sleek-tall-pantry-pullout-organiser',
  'SLK-ORG-PNT-300',
  'Tall Pantry Pull-Out Organiser',
  'Sleek by Asian Paints',
  'modular-kitchens-appliances',
  '/images/oswalply-materials.jpg',
  'Storage & Organisers • 300 mm Cabinet • Anthracite',
  'Multi-tier pull-out larder basket system that keeps dry groceries visible and accessible inside narrow tall cabinets.',
  $$[{"label":"Product Type","value":"Storage & Organisers"},{"label":"Cabinet Width","value":"300 mm"},{"label":"Finish","value":"Anthracite Grey"},{"label":"Installation Type","value":"Cabinet-Integrated"},{"label":"Minimum Internal Depth","value":"500 mm"}]$$::jsonb,
  $${"Product Type":"Storage & Organisers","Brand":"Sleek by Asian Paints","Cabinet Width":"300 mm","Finish":"Anthracite Grey","Installation Type":"Cabinet-Integrated"}$$::jsonb,
  $$[]$$::jsonb,
  14
),
(
  'sleek-corner-carousel-kitchen-hardware',
  'SLK-KHW-CRN-900',
  'Blind Corner Swing-Out Hardware Unit',
  'Sleek by Asian Paints',
  'modular-kitchens-appliances',
  '/images/oswalply-materials.jpg',
  'Kitchen Hardware • 900 mm Corner • Chrome & Grey',
  'Articulated swing-out tray system to bring deep corner cabinet storage out into clear reach.',
  $$[{"label":"Product Type","value":"Kitchen Hardware"},{"label":"Cabinet Width","value":"900 mm"},{"label":"Finish","value":"Chrome & Slate Grey"},{"label":"Installation Type","value":"Cabinet-Integrated"},{"label":"Door Opening Required","value":"450 mm minimum shutter width"}]$$::jsonb,
  $${"Product Type":"Kitchen Hardware","Brand":"Sleek by Asian Paints","Cabinet Width":"900 mm","Finish":"Chrome & Slate Grey","Installation Type":"Cabinet-Integrated"}$$::jsonb,
  $$[]$$::jsonb,
  15
),
(
  'sleek-built-in-hob-chimney-appliance-unit',
  'SLK-APP-600-BI',
  'Built-In Hob & Chimney Kitchen Pair',
  'Sleek by Asian Paints',
  'modular-kitchens-appliances',
  '/images/oswalply-materials.jpg',
  'Appliances • 600 mm Width • Black Glass',
  'Built-in cooking hob and matching hood assembly coordinated with standard modular chimney and counter cut-outs.',
  $$[{"label":"Product Type","value":"Appliances"},{"label":"Cabinet Width","value":"600 mm"},{"label":"Finish","value":"Black Toughened Glass"},{"label":"Installation Type","value":"Built-In"},{"label":"Cut-Out Dimensions","value":"Confirm exact model cut-out & ducting clearances before counter cutting"}]$$::jsonb,
  $${"Product Type":"Appliances","Brand":"Sleek by Asian Paints","Cabinet Width":"600 mm","Finish":"Black Glass","Installation Type":"Built-In"}$$::jsonb,
  $$[]$$::jsonb,
  16
),

-- 4. Laminates
(
  'green-matte-sage-architectural-laminate',
  'GRN-LAM-1042-MT',
  'Green Matte Sage Solid Laminate',
  'Green',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Solid Sage • Matte Suede • 1.0 mm',
  'Soft architectural sage-green decorative laminate suited to kitchen shutters, study desks, and wardrobe fronts.',
  $$[{"label":"Design Code","value":"GRN-LAM-1042-MT"},{"label":"Colour","value":"Sage Green"},{"label":"Pattern","value":"Solid"},{"label":"Finish","value":"Matte"},{"label":"Thickness","value":"1.0 mm"}]$$::jsonb,
  $${"Brand":"Green","Colour":"Sage Green","Pattern":"Solid","Finish":"Matte","Thickness":"1.0 mm"}$$::jsonb,
  $$[{"question":"Should I view a physical swatch before ordering GRN-LAM-1042-MT?","answer":"Yes. Screen renders can shift slightly under warm or cool lighting; always compare a physical sample in the room."}]$$::jsonb,
  17
),
(
  'advance-warm-oak-woodgrain-laminate',
  'ADV-LAM-2108-TX',
  'Advance Warm Oak Woodgrain Laminate',
  'Advance',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Warm Oak • Textured Grain • 1.0 mm',
  'Natural-look oak woodgrain decorative laminate for furniture surfaces, open shelving, and wardrobe shutters.',
  $$[{"label":"Design Code","value":"ADV-LAM-2108-TX"},{"label":"Colour","value":"Warm Oak"},{"label":"Pattern","value":"Woodgrain"},{"label":"Finish","value":"Textured"},{"label":"Thickness","value":"1.0 mm"}]$$::jsonb,
  $${"Brand":"Advance","Colour":"Warm Oak","Pattern":"Woodgrain","Finish":"Textured","Thickness":"1.0 mm"}$$::jsonb,
  $$[]$$::jsonb,
  18
),
(
  'century-alabaster-matte-laminate',
  'CNT-LAM-3015-SF',
  'Century Alabaster Silk Laminate',
  'Century',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Alabaster White • Silk Matte • 1.0 mm',
  'Clean neutral off-white laminate that pairs naturally with timber veneers, stone counters, and brushed hardware.',
  $$[{"label":"Design Code","value":"CNT-LAM-3015-SF"},{"label":"Colour","value":"Alabaster White"},{"label":"Pattern","value":"Solid"},{"label":"Finish","value":"Matte"},{"label":"Thickness","value":"1.0 mm"}]$$::jsonb,
  $${"Brand":"Century","Colour":"Alabaster White","Pattern":"Solid","Finish":"Matte","Thickness":"1.0 mm"}$$::jsonb,
  $$[]$$::jsonb,
  19
),
(
  'overlay-charcoal-concrete-laminate',
  'OVL-LAM-4402-ST',
  'Overlay Charcoal Stone Laminate',
  'Overlay',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Charcoal Grey • Stone Texture • 1.0 mm',
  'Deep charcoal mineral-textured laminate for tall cabinetry, feature counters, and commercial reception desks.',
  $$[{"label":"Design Code","value":"OVL-LAM-4402-ST"},{"label":"Colour","value":"Charcoal Grey"},{"label":"Pattern","value":"Stone"},{"label":"Finish","value":"Textured"},{"label":"Thickness","value":"1.0 mm"}]$$::jsonb,
  $${"Brand":"Overlay","Colour":"Charcoal Grey","Pattern":"Stone","Finish":"Textured","Thickness":"1.0 mm"}$$::jsonb,
  $$[]$$::jsonb,
  20
),
(
  'hom-mica-linen-fabric-laminate',
  'HOM-LAM-5120-FB',
  'Hom Mica Woven Linen Laminate',
  'Hom Mica',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Warm Sand • Fabric Weave • 0.8 mm',
  'Subtle woven-linen patterned inner and outer laminate suited to wardrobe interiors and bedroom cabinetry.',
  $$[{"label":"Design Code","value":"HOM-LAM-5120-FB"},{"label":"Colour","value":"Warm Sand"},{"label":"Pattern","value":"Fabric"},{"label":"Finish","value":"Textured"},{"label":"Thickness","value":"0.8 mm"}]$$::jsonb,
  $${"Brand":"Hom Mica","Colour":"Warm Sand","Pattern":"Fabric","Finish":"Textured","Thickness":"0.8 mm"}$$::jsonb,
  $$[]$$::jsonb,
  21
),
(
  'leather-art-espresso-tactile-laminate',
  'LRT-LAM-6088-LT',
  'Leather Art Espresso Tactile Laminate',
  'Leather Art',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Espresso Brown • Leather Grain • 1.25 mm',
  'Embossed leather-effect decorative sheet for walk-in wardrobes, headboard panelling, and study cabinetry.',
  $$[{"label":"Design Code","value":"LRT-LAM-6088-LT"},{"label":"Colour","value":"Espresso Brown"},{"label":"Pattern","value":"Textured Solid"},{"label":"Finish","value":"Textured"},{"label":"Thickness","value":"1.25 mm"}]$$::jsonb,
  $${"Brand":"Leather Art","Colour":"Espresso Brown","Pattern":"Textured Solid","Finish":"Textured","Thickness":"1.25 mm"}$$::jsonb,
  $$[]$$::jsonb,
  22
),
(
  'euro-pratik-fluted-walnut-laminate',
  'EPK-LAM-7210-FL',
  'Euro Pratik Architectural Laminate',
  'Euro Pratik',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Smoked Walnut • Satin Wood • 1.0 mm',
  'Contemporary decorative surface sheet tailored for statement TV units, commercial panelling, and bar fronts.',
  $$[{"label":"Design Code","value":"EPK-LAM-7210-FL"},{"label":"Colour","value":"Smoked Walnut"},{"label":"Pattern","value":"Woodgrain"},{"label":"Finish","value":"Satin"},{"label":"Thickness","value":"1.0 mm"}]$$::jsonb,
  $${"Brand":"Euro Pratik","Colour":"Smoked Walnut","Pattern":"Woodgrain","Finish":"Satin","Thickness":"1.0 mm"}$$::jsonb,
  $$[]$$::jsonb,
  23
),
(
  'gloirio-high-gloss-ivory-laminate',
  'GLR-LAM-8104-HG',
  'Gloirio High-Gloss Ivory Laminate',
  'Gloirio',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Warm Ivory • High Gloss • 1.0 mm',
  'Reflective gloss decorative laminate designed for upper kitchen shutters and compact bright rooms.',
  $$[{"label":"Design Code","value":"GLR-LAM-8104-HG"},{"label":"Colour","value":"Warm Ivory"},{"label":"Pattern","value":"Solid"},{"label":"Finish","value":"Gloss"},{"label":"Thickness","value":"1.0 mm"}]$$::jsonb,
  $${"Brand":"Gloirio","Colour":"Warm Ivory","Pattern":"Solid","Finish":"Gloss","Thickness":"1.0 mm"}$$::jsonb,
  $$[]$$::jsonb,
  24
),
(
  'glo-slate-matt-laminate',
  'GLO-LAM-9031-MT',
  'Glo Slate Grey Laminate',
  'Glo',
  'laminates',
  '/images/oswalply-materials.jpg',
  'Slate Grey • Smooth Matte • 1.0 mm',
  'Balanced mid-grey matte laminate suited to office workstations, study cabinetry, and utility rooms.',
  $$[{"label":"Design Code","value":"GLO-LAM-9031-MT"},{"label":"Colour","value":"Slate Grey"},{"label":"Pattern","value":"Solid"},{"label":"Finish","value":"Matte"},{"label":"Thickness","value":"1.0 mm"}]$$::jsonb,
  $${"Brand":"Glo","Colour":"Slate Grey","Pattern":"Solid","Finish":"Matte","Thickness":"1.0 mm"}$$::jsonb,
  $$[]$$::jsonb,
  25
),

-- 5. Veneers
(
  'timex-white-oak-crown-veneer',
  'TMX-VEN-OAK-8X4',
  'Timex Natural White Oak Veneer',
  'Timex',
  'veneers',
  '/images/oswalply-materials.jpg',
  'Light Natural • Crown Cut • 8 x 4 ft',
  'Natural white oak veneer sheet suited for residential wall panelling, dining tables, and bespoke wardrobe doors.',
  $$[{"label":"Wood Tone","value":"Light Natural"},{"label":"Grain Pattern","value":"Crown Cut"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Matching Note","value":"Request sequence-matched sheets when covering adjacent panels"}]$$::jsonb,
  $${"Brand":"Timex","Wood Tone":"Light Natural","Grain Pattern":"Crown Cut","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[]$$::jsonb,
  26
),
(
  'green-american-walnut-straight-veneer',
  'GRN-VEN-WAL-8X4',
  'Green American Walnut Veneer',
  'Green',
  'veneers',
  '/images/oswalply-materials.jpg',
  'Deep Walnut • Straight Grain • 8 x 4 ft',
  'Rich walnut wood veneer with directional straight grain for executive rooms, feature walls, and architectural doors.',
  $$[{"label":"Wood Tone","value":"Deep Walnut"},{"label":"Grain Pattern","value":"Straight Grain"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Matching Note","value":"Indicate vertical or horizontal grain direction on your drawing"}]$$::jsonb,
  $${"Brand":"Green","Wood Tone":"Deep Walnut","Grain Pattern":"Straight Grain","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[]$$::jsonb,
  27
),
(
  'gracious-burma-teak-veneer',
  'GRC-VEN-TEK-8X4',
  'Gracious Warm Teak Veneer',
  'Gracious',
  'veneers',
  '/images/oswalply-materials.jpg',
  'Warm Honey • Quarter Cut • 8 x 4 ft',
  'Classic warm teak veneer sheet for living room panelling, pooja units, and main door finishes.',
  $$[{"label":"Wood Tone","value":"Warm Honey"},{"label":"Grain Pattern","value":"Quarter Cut"},{"label":"Sheet Size","value":"8 x 4 ft (2440 x 1220 mm)"},{"label":"Matching Note","value":"Ask for batch matching across multi-panel installations"}]$$::jsonb,
  $${"Brand":"Gracious","Wood Tone":"Warm Honey","Grain Pattern":"Quarter Cut","Sheet Size":"8 x 4 ft"}$$::jsonb,
  $$[]$$::jsonb,
  28
),

-- 6. Soffits & Profiles
(
  'vox-infratop-ceiling-soffit-panel',
  'VOX-SOF-2700-OAK',
  'VOX Ceiling & Eave Soffit Panel',
  'VOX',
  'soffits-profiles',
  '/images/oswalply-materials.jpg',
  'Soffits • Winchester Oak • 2700 x 300 mm',
  'Interlocking soffit panel for sheltered ceilings, balcony undersides, and architectural eaves with matching trim profiles.',
  $$[{"label":"Product Type","value":"Soffits"},{"label":"Finish","value":"Winchester Oak"},{"label":"Panel Dimensions","value":"2700 x 300 mm"},{"label":"Exposure Guidance","value":"Verify indoor, sheltered, or outdoor suitability with VOX specs"}]$$::jsonb,
  $${"Product Type":"Soffits","Brand":"VOX","Finish":"Winchester Oak","Dimensions":"2700 x 300 mm"}$$::jsonb,
  $$[]$$::jsonb,
  29
),
(
  'koil-aluminium-edge-join-profile',
  'KOL-PRF-3000-BLK',
  'Koil Architectural Edge & Join Profile',
  'Koil',
  'soffits-profiles',
  '/images/oswalply-materials.jpg',
  'Profiles • Anodised Black • 3000 mm Length',
  'Precision metal trim profile for clean panel terminations, corner transitions, and recessed shadow gaps.',
  $$[{"label":"Product Type","value":"Profiles"},{"label":"Finish","value":"Anodised Matte Black"},{"label":"Profile Length","value":"3000 mm"},{"label":"Section","value":"18 mm panel edge / shadow trim"}]$$::jsonb,
  $${"Product Type":"Profiles","Brand":"Koil","Finish":"Anodised Matte Black","Dimensions":"3000 mm"}$$::jsonb,
  $$[]$$::jsonb,
  30
),

-- 7. Adhesives, Tapes & Fasteners
(
  'pidilite-fevicol-marine-wood-adhesive',
  'PDL-FEV-MRN-5KG',
  'Pidilite Fevicol Woodworking Adhesive',
  'Pidilite Fevicol',
  'adhesives-tapes-fasteners',
  '/images/oswalply-materials.jpg',
  'Adhesive • Plywood & Laminate • 5 kg Bucket',
  'Woodworking adhesive for bonding laminates, veneers, and timber joints across residential and commercial furniture work.',
  $$[{"label":"Product Type","value":"Adhesive"},{"label":"Application","value":"Wood & Laminate Bonding"},{"label":"Pack Size","value":"5 kg"},{"label":"Usage Note","value":"Follow Pidilite surface prep & pressing time instructions"}]$$::jsonb,
  $${"Product Type":"Adhesive","Brand":"Pidilite Fevicol","Application":"Wood & Laminate Bonding","Size or Pack Size":"5 kg"}$$::jsonb,
  $$[]$$::jsonb,
  31
),
(
  'astral-interior-bonding-adhesive',
  'AST-ADH-STD-1KG',
  'Astral Interior Assembly Adhesive',
  'Astral',
  'adhesives-tapes-fasteners',
  '/images/oswalply-materials.jpg',
  'Adhesive • Interior Assembly • 1 kg Pack',
  'Assembly adhesive range for interior trims, panelling, and site bonding requirements.',
  $$[{"label":"Product Type","value":"Adhesive"},{"label":"Application","value":"General Interior Bonding"},{"label":"Pack Size","value":"1 kg"},{"label":"Usage Note","value":"Confirm substrate compatibility prior to site application"}]$$::jsonb,
  $${"Product Type":"Adhesive","Brand":"Astral","Application":"General Interior Bonding","Size or Pack Size":"1 kg"}$$::jsonb,
  $$[]$$::jsonb,
  32
),
(
  '3m-vhb-double-sided-mounting-tape',
  '3M-TAP-VHB-19MM',
  '3M High-Bond Double-Sided Tape',
  '3M',
  'adhesives-tapes-fasteners',
  '/images/oswalply-materials.jpg',
  'Tape • Mirror & Trim Mounting • 19 mm x 5 m',
  'High-strength acrylic foam mounting tape for trim profiles, decorative inlays, and mirror backing.',
  $$[{"label":"Product Type","value":"Tape"},{"label":"Application","value":"Trim & Mirror Mounting"},{"label":"Roll Size","value":"19 mm x 5 m"},{"label":"Usage Note","value":"Clean & prime smooth surfaces per 3M guidelines"}]$$::jsonb,
  $${"Product Type":"Tape","Brand":"3M","Application":"Trim & Mirror Mounting","Size or Pack Size":"19 mm x 5 m"}$$::jsonb,
  $$[]$$::jsonb,
  33
),
(
  'lp-csK-wood-cabinet-screws-38mm',
  'LP-SCR-CSK-38',
  'LP Countersunk Wood & Hardware Screws',
  'LP',
  'adhesives-tapes-fasteners',
  '/images/oswalply-materials.jpg',
  'Screws • 38 mm x 4 mm • Box of 500',
  'Countersunk fasteners for cabinet assembly, hinge plate fixing, and plywood joinery.',
  $$[{"label":"Product Type","value":"Screws"},{"label":"Application","value":"Cabinetry & Hinge Fixing"},{"label":"Size & Pack","value":"38 mm x 4 mm (Box of 500)"},{"label":"Head Type","value":"Countersunk Pozi / Phillips"}]$$::jsonb,
  $${"Product Type":"Screws","Brand":"LP","Application":"Cabinetry & Hinge Fixing","Size or Pack Size":"38 mm (Box of 500)"}$$::jsonb,
  $$[]$$::jsonb,
  34
),

-- 8. Mattresses
(
  'king-koil-orthopaedic-firm-queen-mattress',
  'KKL-MAT-ORT-QN',
  'King Koil Posture Support Mattress',
  'King Koil',
  'mattresses',
  '/images/oswalply-materials.jpg',
  'Queen (78 x 60 in) • Firm Support • 8 in Height',
  'Supportive King Koil mattress designed for balanced spinal alignment with structured edge support.',
  $$[{"label":"Model","value":"Posture Support"},{"label":"Mattress Size","value":"Queen (78 x 60 in)"},{"label":"Comfort Preference","value":"Firm"},{"label":"Height","value":"8 inches"},{"label":"Sizing Tip","value":"Measure inside your bed frame length & width before ordering"}]$$::jsonb,
  $${"Brand":"King Koil","Mattress Size":"Queen (78 x 60 in)","Comfort Preference":"Firm","Model":"Posture Support"}$$::jsonb,
  $$[]$$::jsonb,
  35
),
(
  'king-koil-plush-comfort-king-mattress',
  'KKL-MAT-PLS-KG',
  'King Koil Plush Comfort Mattress',
  'King Koil',
  'mattresses',
  '/images/oswalply-materials.jpg',
  'King (78 x 72 in) • Medium-Soft • 10 in Height',
  'Cushioned surface comfort paired with zoned coil support for master bedroom frames.',
  $$[{"label":"Model","value":"Plush Comfort"},{"label":"Mattress Size","value":"King (78 x 72 in)"},{"label":"Comfort Preference","value":"Medium-Soft"},{"label":"Height","value":"10 inches"},{"label":"Sizing Tip","value":"Include desired mattress height if matching headboard clearance"}]$$::jsonb,
  $${"Brand":"King Koil","Mattress Size":"King (78 x 72 in)","Comfort Preference":"Medium-Soft","Model":"Plush Comfort"}$$::jsonb,
  $$[]$$::jsonb,
  36
)
ON CONFLICT (slug) DO UPDATE SET
  product_code = EXCLUDED.product_code,
  name = EXCLUDED.name,
  brand = EXCLUDED.brand,
  category_slug = EXCLUDED.category_slug,
  image_url = EXCLUDED.image_url,
  key_spec = EXCLUDED.key_spec,
  overview = EXCLUDED.overview,
  specifications = EXCLUDED.specifications,
  filter_attributes = EXCLUDED.filter_attributes,
  faqs = EXCLUDED.faqs,
  sort_order = EXCLUDED.sort_order;

-- ============================================================================
-- Seed Default Admin Account (ID: admin -> email: admin@oswalply.example)
-- IMPORTANT: Change the admin password in Supabase Dashboard -> Authentication
-- -> Users after your first login.
-- ============================================================================
DO $$
DECLARE
  v_admin_id uuid;
BEGIN
  PERFORM set_config('search_path', 'public, extensions', true);

  SELECT id INTO v_admin_id
  FROM auth.users
  WHERE email = 'admin@oswalply.example'
  LIMIT 1;

  IF v_admin_id IS NULL THEN
    v_admin_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_admin_id,
      'authenticated',
      'authenticated',
      'admin@oswalply.example',
      crypt('admin', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"role":"admin","admin_id":"admin"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    )
    VALUES (
      gen_random_uuid(),
      v_admin_id,
      jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@oswalply.example'),
      'email',
      'admin@oswalply.example',
      now(),
      now(),
      now()
    );
  END IF;

  INSERT INTO public.admin_users (user_id, email)
  VALUES (v_admin_id, 'admin@oswalply.example')
  ON CONFLICT (user_id) DO NOTHING;
END $$;

-- ============================================================================
-- Database-Backed Admin Auth & RPCs (Works even if Supabase Email Auth is off)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_accounts (
  admin_id text PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_accounts ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.admin_accounts TO service_role;

CREATE TABLE IF NOT EXISTS public.admin_sessions (
  token text PRIMARY KEY,
  admin_id text NOT NULL REFERENCES public.admin_accounts(admin_id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.admin_sessions TO service_role;

DO $$
BEGIN
  PERFORM set_config('search_path', 'public, extensions', true);

  INSERT INTO public.admin_accounts (admin_id, email, password_hash)
  VALUES (
    'admin',
    'admin@oswalply.example',
    crypt('admin', gen_salt('bf'))
  )
  ON CONFLICT (admin_id) DO NOTHING;
END $$;

CREATE OR REPLACE FUNCTION public.oswalply_admin_require_session(p_token text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin_id text;
BEGIN
  IF p_token IS NULL OR length(trim(p_token)) = 0 THEN
    RAISE EXCEPTION 'Unauthorized: missing admin session token';
  END IF;

  DELETE FROM public.admin_sessions WHERE expires_at <= now();

  SELECT admin_id INTO v_admin_id
  FROM public.admin_sessions
  WHERE token = p_token AND expires_at > now()
  LIMIT 1;

  IF v_admin_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: admin session expired or invalid';
  END IF;

  RETURN v_admin_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.oswalply_admin_login(p_admin_id text, p_password text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_key text := lower(trim(coalesce(p_admin_id, '')));
  v_account public.admin_accounts%ROWTYPE;
  v_token text;
BEGIN
  IF v_key = '' OR coalesce(p_password, '') = '' THEN
    RAISE EXCEPTION 'Please enter both Admin ID and Password.';
  END IF;

  SELECT * INTO v_account
  FROM public.admin_accounts
  WHERE admin_id = v_key OR email = v_key
  LIMIT 1;

  IF v_account.admin_id IS NULL
     OR crypt(p_password, v_account.password_hash) <> v_account.password_hash THEN
    RAISE EXCEPTION 'Invalid Admin ID or Password.';
  END IF;

  DELETE FROM public.admin_sessions WHERE expires_at <= now();

  v_token := encode(gen_random_bytes(32), 'hex');
  INSERT INTO public.admin_sessions (token, admin_id, expires_at)
  VALUES (v_token, v_account.admin_id, now() + interval '24 hours');

  RETURN jsonb_build_object(
    'token', v_token,
    'admin_id', v_account.admin_id,
    'email', v_account.email
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_login(text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_verify(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_admin_id text;
  v_email text;
BEGIN
  v_admin_id := public.oswalply_admin_require_session(p_token);
  SELECT email INTO v_email FROM public.admin_accounts WHERE admin_id = v_admin_id;
  RETURN jsonb_build_object('admin_id', v_admin_id, 'email', coalesce(v_email, v_admin_id));
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_verify(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_logout(p_token text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  IF p_token IS NOT NULL THEN
    DELETE FROM public.admin_sessions WHERE token = p_token;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_logout(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_dashboard_data(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);

  RETURN jsonb_build_object(
    'products', coalesce((
      SELECT jsonb_agg(to_jsonb(p) ORDER BY p.sort_order ASC)
      FROM public.catalog_products p
    ), '[]'::jsonb),
    'categories', coalesce((
      SELECT jsonb_agg(to_jsonb(c) ORDER BY c.sort_order ASC)
      FROM public.catalog_categories c
    ), '[]'::jsonb),
    'ranges', coalesce((
      SELECT jsonb_agg(to_jsonb(r) ORDER BY r.sort_order ASC)
      FROM public.catalog_ranges r
    ), '[]'::jsonb),
    'pages', coalesce((
      SELECT jsonb_agg(to_jsonb(sp) ORDER BY sp.slug ASC)
      FROM public.site_pages sp
    ), '[]'::jsonb),
    'enquiries', coalesce((
      SELECT jsonb_agg(to_jsonb(pe) ORDER BY pe.created_at DESC)
      FROM public.project_enquiries pe
    ), '[]'::jsonb)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_dashboard_data(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_upsert_product(p_token text, p_product jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);

  INSERT INTO public.catalog_products (
    id,
    slug,
    product_code,
    name,
    brand,
    category_slug,
    image_url,
    key_spec,
    overview,
    specifications,
    filter_attributes,
    faqs,
    sort_order,
    is_published
  )
  VALUES (
    coalesce(nullif(p_product->>'id', '')::uuid, gen_random_uuid()),
    trim(p_product->>'slug'),
    trim(p_product->>'product_code'),
    trim(p_product->>'name'),
    trim(p_product->>'brand'),
    p_product->>'category_slug',
    coalesce(nullif(trim(p_product->>'image_url'), ''), '/images/oswalply-materials.jpg'),
    trim(p_product->>'key_spec'),
    trim(p_product->>'overview'),
    coalesce(p_product->'specifications', '[]'::jsonb),
    coalesce(p_product->'filter_attributes', '{}'::jsonb),
    coalesce(p_product->'faqs', '[]'::jsonb),
    coalesce((p_product->>'sort_order')::integer, 1),
    coalesce((p_product->>'is_published')::boolean, true)
  )
  ON CONFLICT (slug) DO UPDATE SET
    product_code = EXCLUDED.product_code,
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    category_slug = EXCLUDED.category_slug,
    image_url = EXCLUDED.image_url,
    key_spec = EXCLUDED.key_spec,
    overview = EXCLUDED.overview,
    specifications = EXCLUDED.specifications,
    filter_attributes = EXCLUDED.filter_attributes,
    faqs = EXCLUDED.faqs,
    sort_order = EXCLUDED.sort_order,
    is_published = EXCLUDED.is_published;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_upsert_product(text, jsonb) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_delete_product(p_token text, p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);
  DELETE FROM public.catalog_products WHERE id = p_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_delete_product(text, uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_upsert_category(p_token text, p_category jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);

  INSERT INTO public.catalog_categories (
    slug,
    title,
    tagline,
    description,
    range_text,
    brand_names,
    browse_items,
    filters,
    why_choose,
    faqs,
    cta_label,
    sort_order,
    is_published
  )
  VALUES (
    trim(p_category->>'slug'),
    trim(p_category->>'title'),
    trim(p_category->>'tagline'),
    trim(p_category->>'description'),
    trim(p_category->>'range_text'),
    coalesce(ARRAY(SELECT jsonb_array_elements_text(p_category->'brand_names')), ARRAY[]::text[]),
    coalesce(ARRAY(SELECT jsonb_array_elements_text(p_category->'browse_items')), ARRAY[]::text[]),
    coalesce(ARRAY(SELECT jsonb_array_elements_text(p_category->'filters')), ARRAY[]::text[]),
    trim(p_category->>'why_choose'),
    coalesce(p_category->'faqs', '[]'::jsonb),
    trim(p_category->>'cta_label'),
    coalesce((p_category->>'sort_order')::integer, 1),
    coalesce((p_category->>'is_published')::boolean, true)
  )
  ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    tagline = EXCLUDED.tagline,
    description = EXCLUDED.description,
    range_text = EXCLUDED.range_text,
    brand_names = EXCLUDED.brand_names,
    browse_items = EXCLUDED.browse_items,
    filters = EXCLUDED.filters,
    why_choose = EXCLUDED.why_choose,
    faqs = EXCLUDED.faqs,
    cta_label = EXCLUDED.cta_label,
    sort_order = EXCLUDED.sort_order,
    is_published = EXCLUDED.is_published;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_upsert_category(text, jsonb) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_upsert_range(p_token text, p_range jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_id uuid := nullif(p_range->>'id', '')::uuid;
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);

  IF v_id IS NOT NULL THEN
    UPDATE public.catalog_ranges SET
      category_slug = p_range->>'category_slug',
      name = trim(p_range->>'name'),
      brand = nullif(trim(coalesce(p_range->>'brand', '')), ''),
      range_details = trim(p_range->>'range_details'),
      sort_order = coalesce((p_range->>'sort_order')::integer, 1),
      is_published = coalesce((p_range->>'is_published')::boolean, true)
    WHERE id = v_id;
  ELSE
    INSERT INTO public.catalog_ranges (category_slug, name, brand, range_details, sort_order, is_published)
    VALUES (
      p_range->>'category_slug',
      trim(p_range->>'name'),
      nullif(trim(coalesce(p_range->>'brand', '')), ''),
      trim(p_range->>'range_details'),
      coalesce((p_range->>'sort_order')::integer, 1),
      coalesce((p_range->>'is_published')::boolean, true)
    )
    ON CONFLICT (category_slug, brand, name) DO UPDATE SET
      range_details = EXCLUDED.range_details,
      sort_order = EXCLUDED.sort_order,
      is_published = EXCLUDED.is_published;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_upsert_range(text, jsonb) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_delete_range(p_token text, p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);
  DELETE FROM public.catalog_ranges WHERE id = p_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_delete_range(text, uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_update_site_page(
  p_token text,
  p_slug text,
  p_title text,
  p_description text,
  p_content jsonb,
  p_is_published boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);

  UPDATE public.site_pages SET
    title = trim(p_title),
    description = trim(p_description),
    content = coalesce(p_content, '{}'::jsonb),
    is_published = coalesce(p_is_published, true),
    updated_at = now()
  WHERE slug = p_slug;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_update_site_page(text, text, text, text, jsonb, boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.oswalply_admin_delete_enquiry(p_token text, p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  PERFORM public.oswalply_admin_require_session(p_token);
  DELETE FROM public.project_enquiries WHERE id = p_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.oswalply_admin_delete_enquiry(text, uuid) TO anon, authenticated;

-- Reload PostgREST schema cache so new RPCs are immediately callable
NOTIFY pgrst, 'reload schema';
