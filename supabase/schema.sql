-- Run once in a NEW Supabase project
create table admins(user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
create function is_admin() returns boolean language sql security definer set search_path=public as 'select exists(select 1 from admins where user_id=auth.uid())';
create table categories(id uuid primary key default gen_random_uuid(),name text not null unique,image_url text default '',sort_order int default 0,enabled boolean default true);
create table products(id uuid primary key default gen_random_uuid(),name text not null,category_id uuid references categories on delete cascade,subcategory text default '',description text default '',image_url text default '',starting_price numeric check(starting_price>=0),bestseller boolean default false,enabled boolean default true);
create table gallery(id uuid primary key default gen_random_uuid(),title text not null,image_url text default '',sort_order int default 0,enabled boolean default true);
create table testimonials(id uuid primary key default gen_random_uuid(),name text not null,review text not null,rating int default 5 check(rating between 1 and 5),sort_order int default 0,enabled boolean default true);
create table site_settings(id int primary key default 1 check(id=1),phone text default '076986 67669',whatsapp text default '917698667669',address text default '',opening_hours text default '',email text default '',instagram text default '',facebook text default '',logo_url text default '',animations boolean default true);
insert into site_settings(id) values(1);
do $$ declare t text; begin
 foreach t in array array['categories','products','gallery','testimonials','site_settings'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy admin_all on %I for all to authenticated using(is_admin()) with check(is_admin())',t);
  execute format('create policy public_read on %I for select using(%s)',t,case when t='site_settings' then 'true' else 'enabled' end);
 end loop; end $$;
insert into storage.buckets(id,name,public) values('media','media',true);
create policy media_admin on storage.objects for all to authenticated using(bucket_id='media' and is_admin()) with check(bucket_id='media' and is_admin());
with d(n,c,p) as (values
(1,'Nuts','Almonds,California Almonds,Mamra Almonds,Cashews,W240 Cashews,W320 Cashews,Walnuts,Walnut Kernels,Pistachios,Roasted Pistachios,Hazelnuts,Macadamia Nuts,Brazil Nuts,Pecans'),
(2,'Seeds','Pumpkin Seeds,Sunflower Seeds,Chia Seeds,Flax Seeds,Watermelon Seeds,Muskmelon Seeds,Sesame Seeds,Black Sesame Seeds,Basil Seeds (Sabja),Hemp Seeds'),
(3,'Dried Fruits','Anjeer,Dried Apricots,Dried Cranberries,Dried Blueberries,Dried Mango,Dried Kiwi,Dried Pineapple,Dried Papaya,Prunes,Dry Dates'),
(4,'Raisins & Kishmish','Green Raisins,Golden Raisins,Black Raisins,Brown Raisins,Long Raisins,Seedless Raisins,Munakka'),
(5,'Dates & Khajoor','Medjool Dates,Ajwa Dates,Kimia Dates,Safawi Dates,Mabroom Dates,Sukkari Dates,Kalmi Dates,Zahidi Dates'),
(6,'Roasted & Salted','Roasted Almonds,Salted Almonds,Roasted Cashews,Masala Cashews,Salted Pistachios,Roasted Pistachios,Roasted Peanuts,Peri Peri Nuts,Honey Roasted Nuts,Mixed Roasted Nuts'),
(7,'Makhana','Plain Makhana,Roasted Makhana,Salted Makhana,Peri Peri Makhana,Cheese Makhana,Pudina Makhana,Caramel Makhana'),
(8,'Dry Fruit Mixes','Premium Dry Fruit Mix,Daily Healthy Mix,Trail Mix,Nuts & Seeds Mix,Royal Dry Fruit Mix,Student Energy Mix,Office Snack Mix,Family Pack Mix'),
(9,'Peanuts & Legumes','Raw Peanuts,Roasted Peanuts,Salted Peanuts,Masala Peanuts,Peanut Kernels,Roasted Chana,Chana Dal'),
(10,'Coconut Products','Dry Coconut,Coconut Slices,Desiccated Coconut,Coconut Chips,Dry Coconut Powder'),
(11,'Dry Fruit Sweets','Anjeer Roll,Khajoor Roll,Dry Fruit Laddu,Dry Fruit Chikki,Kaju Katli,Dry Fruit Barfi,Dry Fruit Bites'),
(12,'Powders & Flakes','Almond Powder,Cashew Powder,Pistachio Powder,Walnut Powder,Dry Coconut Powder,Almond Flakes,Pistachio Flakes,Mixed Dry Fruit Powder')),
c as (insert into categories(name,sort_order) select c,n from d returning id,name)
insert into products(name,category_id) select x,c.id from d join c on c.name=d.c, unnest(string_to_array(d.p,',')) x;
-- After creating your user in Authentication:
-- insert into admins select id from auth.users where email='you@example.com';
alter table categories add column if not exists starting_price numeric check(starting_price>=0);
-- Granular Website Animation Settings (safe additive migrations)
alter table site_settings add column if not exists anim_scroll boolean default true;
alter table site_settings add column if not exists anim_parallax boolean default true;
alter table site_settings add column if not exists anim_hover boolean default true;
alter table site_settings add column if not exists anim_float boolean default true;
alter table site_settings add column if not exists anim_transitions boolean default true;
alter table site_settings add column if not exists anim_speed text default 'normal' check(anim_speed in ('slow','normal','fast'));
