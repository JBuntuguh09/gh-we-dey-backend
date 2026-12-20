-- Languages of Ghana, for the words and phrases in the dictionary.
-- Start the app once first so the tables exist.
-- Re-runnable: names already present (any letter case) are never duplicated, and rows edited in the app are left alone.
BEGIN;

-- Earlier versions of this seed also added international languages and listed Deg twice.
-- Remove those rows, unless dictionary words already use them.
DELETE FROM language l
WHERE l."CreatedBy" = 'seed'
  AND l."UpdatedBy" IS NULL
  AND (l."Description" LIKE 'International%'
       OR l."Name" IN ('Mo (Deg-Mo)', 'Ghanaian Sign Language'))
  AND NOT EXISTS (SELECT 1 FROM dictionary d WHERE d."Language_Id" = l."Language_Id");

INSERT INTO language ("Name", "Description", "Status", "CreatedBy")
SELECT v.name, v.description, 'Active', 'seed'
FROM (VALUES
  -- ---------- Government-sponsored (11) ----------
  ('Asante Twi', 'Government-sponsored – Akan; Ashanti Region and widely used nationwide'),
  ('Akuapem Twi', 'Government-sponsored – Akan; Akuapem ridge, Eastern Region'),
  ('Fante', 'Government-sponsored – Akan (Mfantse); Central and Western Regions'),
  ('Ga', 'Government-sponsored – Greater Accra Region'),
  ('Dangme', 'Government-sponsored – Greater Accra and Eastern Regions (incl. Krobo, Ada, Shai)'),
  ('Ewe', 'Government-sponsored – Volta Region'),
  ('Nzema', 'Government-sponsored – Western Region'),
  ('Dagbani', 'Government-sponsored – Northern Region'),
  ('Dagaare', 'Government-sponsored – Upper West Region'),
  ('Gonja', 'Government-sponsored – Savannah Region'),
  ('Kasem', 'Government-sponsored – Upper East Region'),

  -- ---------- Other Akan ----------
  ('Bono', 'Akan (Brong); Bono and Bono East Regions'),
  ('Akyem', 'Akan; Eastern Region'),
  ('Kwahu', 'Akan; Kwahu plateau, Eastern Region'),
  ('Akwamu', 'Akan; Eastern Region'),
  ('Assin', 'Akan; Central Region'),
  ('Denkyira', 'Akan; Central Region'),
  ('Wasa', 'Akan; Western Region'),

  -- ---------- South-west ----------
  ('Sefwi', 'Western North Region'),
  ('Aowin', 'Western North Region'),
  ('Ahanta', 'Western Region'),
  ('Jwira-Pepesa', 'Western Region'),

  -- ---------- Guan ----------
  ('Efutu', 'Guan; Winneba, Central Region'),
  ('Awutu', 'Guan; Central Region'),
  ('Larteh', 'Guan; Akuapem, Eastern Region'),
  ('Cherepon', 'Guan; Akuapem, Eastern Region'),
  ('Anum', 'Guan; Eastern Region'),
  ('Nkonya', 'Guan; Oti Region'),
  ('Krachi', 'Guan; Oti Region'),
  ('Nchumburu', 'Guan; Oti Region'),
  ('Akyode', 'Guan; Oti Region'),
  ('Nawuri', 'Guan; Northern and Oti Regions'),
  ('Dwang', 'Guan; Bono East Region'),

  -- ---------- Volta and Oti hills ----------
  ('Avatime', 'Volta Region'),
  ('Nyagbo', 'Volta Region'),
  ('Tafi', 'Volta Region'),
  ('Logba', 'Volta Region'),
  ('Lelemi', 'Buem; Oti Region'),
  ('Sekpele', 'Likpe; Oti Region'),
  ('Selee', 'Santrokofi; Oti Region'),
  ('Siwu', 'Akpafu and Lolobi; Oti Region'),
  ('Adele', 'Oti Region'),

  -- ---------- North ----------
  ('Mampruli', 'North East Region'),
  ('Bimoba', 'North East Region'),
  ('Anufo (Chokosi)', 'North East Region'),
  ('Likpakpaanl (Konkomba)', 'Northern and Oti Regions'),
  ('Ntcham (Bassar)', 'Northern and Oti Regions'),
  ('Kusaal', 'Upper East Region'),
  ('Gurene (Frafra)', 'Bolgatanga area, Upper East Region'),
  ('Talni', 'Tongo area, Upper East Region'),
  ('Nabit', 'Nangodi area, Upper East Region'),
  ('Buli', 'Upper East Region'),
  ('Bissa', 'Upper East Region'),
  ('Sisaala', 'Upper West Region'),
  ('Pasaale', 'Upper West Region'),
  ('Chakali', 'Upper West Region'),
  ('Wali', 'Upper West Region'),
  ('Birifor', 'Upper West and Savannah Regions'),
  ('Vagla', 'Savannah Region'),
  ('Tampulma', 'Savannah Region'),
  ('Safaliba', 'Savannah Region'),
  ('Hanga', 'Savannah Region'),
  ('Deg', 'Also called Mo; Savannah, Bono and Bono East Regions'),

  -- ---------- Bono borderlands ----------
  ('Nafaanra', 'Nafana; Banda area, Bono Region'),
  ('Kulango', 'Bono Region'),
  ('Ligbi', 'Bono Region'),

  -- ---------- Shared with neighbouring countries, spoken by communities in Ghana ----------
  ('Hausa', 'Lingua franca of the zongo communities and parts of the north'),
  ('Fulfulde (Fula)', 'Fulani communities'),
  ('Moore (Mossi)', 'Mossi communities'),
  ('Tem (Kotokoli)', 'Kotokoli communities'),

  -- ---------- Nationwide ----------
  ('Ghanaian Pidgin English', 'Urban lingua franca')
) AS v(name, description)
WHERE NOT EXISTS (
  SELECT 1 FROM language l
  WHERE LOWER(l."Name") = LOWER(v.name) AND l."Name" <> v.name
)
-- Refresh descriptions from earlier versions of this seed
ON CONFLICT ("Name") DO UPDATE SET "Description" = EXCLUDED."Description"
WHERE language."CreatedBy" = 'seed' AND language."UpdatedBy" IS NULL;

COMMIT;
