-- HomePlatform schema.
--
-- Money is stored as advertised (amount + currency + period) and, next to it,
-- as `price_eur_norm`: the EUR equivalent of the *monthly* price for rentals
-- and of the total price for sales. Every filter, sort and statistic runs on
-- that one column, so listings quoted in different currencies and periods stay
-- comparable.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- reference

create table currency_rates (
  currency     text primary key,
  eur_per_unit numeric(12, 6) not null check (eur_per_unit > 0)
);

create table cities (
  id      serial primary key,
  slug    text not null unique,
  name_en text not null,
  name_ru text not null,
  lat     double precision not null,
  lng     double precision not null
);

create table areas (
  id      serial primary key,
  city_id integer not null references cities (id),
  slug    text not null unique,
  name_en text not null,
  name_ru text not null,
  lat     double precision not null,
  lng     double precision not null
);
create index areas_city_idx on areas (city_id);

create table agencies (
  id       uuid primary key default gen_random_uuid(),
  slug     text not null unique,
  name     text not null,
  logo_url text
);

-- ----------------------------------------------------------------- listings

create table listings (
  id                  uuid primary key default gen_random_uuid(),
  agency_id           uuid references agencies (id),
  area_id             integer not null references areas (id),
  status              text not null default 'active'
                        check (status in ('active', 'inactive', 'rented', 'sold')),
  operation           text not null check (operation in ('rent', 'buy')),
  property_type       text not null
                        check (property_type in ('apartment', 'house', 'commercial', 'land')),
  rent_term           text check (rent_term in ('long_term', 'short_term', 'daily')),
  bedrooms            smallint check (bedrooms >= 0),
  bathrooms           smallint check (bathrooms >= 0),
  area_sqm            numeric(8, 1) check (area_sqm > 0),
  price_amount        numeric(14, 2) check (price_amount > 0),   -- null = price on request
  currency            text not null references currency_rates (currency),
  price_period        text not null check (price_period in ('month', 'day', 'total')),
  price_eur_norm      numeric(14, 2),
  address             text,
  lat                 double precision not null,
  lng                 double precision not null,
  coord_source        text not null check (coord_source in ('exact', 'area', 'city')),
  features            text[] not null default '{}',
  listed_at           timestamptz not null default now(),   -- start of the current listing period; a relisting resets it
  last_drop_pct       smallint check (last_drop_pct > 0),         -- most recent price cut, last 30 days
  last_drop_at        timestamptz,
  created_at          timestamptz not null default now(),
  constraint rent_term_only_for_rent check (operation = 'rent' or rent_term is null),
  constraint period_matches_operation check (
    (operation = 'buy' and price_period = 'total')
    or (operation = 'rent' and price_period in ('month', 'day'))
  )
);

create index listings_search_idx on listings (status, operation, property_type);
create index listings_area_idx on listings (area_id) where status = 'active';
create index listings_geo_idx on listings (lat, lng) where status = 'active';
create index listings_price_idx on listings (price_eur_norm) where status = 'active';
create index listings_published_idx on listings (listed_at desc) where status = 'active';

-- Keep price_eur_norm in step with the advertised price (EUR/month for rent,
-- EUR total for sale). A daily rent is normalised at 30 days.
create function listings_set_price_norm() returns trigger language plpgsql as $$
declare
  rate numeric;
begin
  if new.price_amount is null then
    new.price_eur_norm := null;
    return new;
  end if;
  select eur_per_unit into rate from currency_rates where currency = new.currency;
  new.price_eur_norm := round(
    new.price_amount * rate * case when new.price_period = 'day' then 30 else 1 end, 2);
  return new;
end $$;

create trigger listings_price_norm
  before insert or update of price_amount, currency, price_period on listings
  for each row execute function listings_set_price_norm();

-- Title/description per UI language, written by whoever publishes the listing.
create table listing_texts (
  listing_id  uuid not null references listings (id) on delete cascade,
  locale      text not null check (locale in ('en', 'ru')),
  title       text not null,
  description text,
  primary key (listing_id, locale)
);

create table listing_media (
  id         bigserial primary key,
  listing_id uuid not null references listings (id) on delete cascade,
  url        text not null,
  sort_order smallint not null default 0
);
create index listing_media_listing_idx on listing_media (listing_id, sort_order);

-- ----------------------------------------------------------- contacts & leads

create table listing_contacts (
  listing_id uuid not null references listings (id) on delete cascade,
  kind       text not null check (kind in ('phone', 'email', 'whatsapp', 'website')),
  value      text not null,
  primary key (listing_id, kind)
);

-- One row per "reveal contact" tap, so an owner can see which listings draw interest.
create table contact_events (
  id         bigserial primary key,
  listing_id uuid not null references listings (id) on delete cascade,
  kind       text not null,
  created_at timestamptz not null default now()
);
create index contact_events_listing_idx on contact_events (listing_id, created_at desc);

-- ------------------------------------------------------------ price history

create table price_events (
  id             bigserial primary key,
  listing_id     uuid not null references listings (id) on delete cascade,
  kind           text not null check (kind in ('first_seen', 'price_change', 'relisted')),
  observed_at    timestamptz not null,
  amount         numeric(14, 2) not null,
  currency       text not null,
  period         text not null,
  price_eur_norm numeric(14, 2) not null
);
create index price_events_listing_idx on price_events (listing_id, observed_at);
