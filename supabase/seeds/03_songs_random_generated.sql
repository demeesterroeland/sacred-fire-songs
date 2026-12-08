-- 03_songs_random_generated.sql
-- 200 generated songs for local development (`supabase db reset` / `supabase start`).
--
-- GENERATED FILE – do not edit by hand. Regenerate with:
--   npm run seed:generate            (or: node scripts/db/export-random-seed.mjs 200)
-- Source generator: scripts/db/random-seeder.mjs (20 deterministic anchor songs +
-- randomized songs covering every shape in testing/bdd/features/songs/song.feature).
-- Generated: 2026-12-08T01:04:59.799Z
--
-- Depends on 01_auth_users.sql + 02_profiles.sql (owner ids) and the category
-- taxonomy created by the migrations. Timestamps are relative to now() so the
-- data always looks recent. The real song collection lives in the sibling
-- repository sacred-fire-songs-collection.

-- Compositions (200)
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('b9eb72c9-03c7-4dc8-ab31-373f3ac2782d', 'Morning Sunrise', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '0 seconds'),
  ('cf985aaa-6be4-421c-9903-8d53cd4f73ab', 'Danza del Cielo Curandero', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '60 seconds'),
  ('5424ef8e-16cf-455f-9476-5579c6c138a6', 'Down to the River', 'Traditional (Spiritual)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '120 seconds'),
  ('86226484-e557-4270-953d-a525050afee7', 'Donne Ricche', 'Nico Pérez & Fiona Helmer', true, NULL, true, false, now() - interval '180 seconds'),
  ('542259af-72ae-4628-8b05-854e1d71e85a', 'Agüita que Vienes', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '240 seconds'),
  ('638bd7bb-9d6b-49f7-932b-b3e64aad84f9', 'Aguita de la Vida', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '300 seconds'),
  ('a37f9bf4-1c19-4600-9a69-d7d15b82b382', 'Pachamama', 'Medicine Family', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '360 seconds'),
  ('a9fd7a37-7423-442e-9e95-e73480a80b9e', 'Espíritu del agua', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '420 seconds'),
  ('4b60dba6-1dc6-4ab7-a009-f6bec29cf738', 'Grandmother Earth', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '480 seconds'),
  ('c49dd018-d24e-45df-8bd0-d3b4ec20e75a', 'Test Song', 'Test Author', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '540 seconds'),
  ('26ed4a25-4cda-45c0-82ff-75e3995ced7c', 'Test Key Capo', 'Tester', true, NULL, true, false, now() - interval '600 seconds'),
  ('8899b61d-5473-4d6f-a9e5-756f71aa28c8', 'Canto Sem Fim', 'Santo Daime', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '660 seconds'),
  ('3712fcf8-6abc-440c-a438-4d535704fec5', 'Eu sou Santa Maria', 'traditional', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '720 seconds'),
  ('49e1c33d-373d-4b05-96ed-ae11fc5a2a0c', 'Luz Divina', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, false, now() - interval '780 seconds'),
  ('12ba6ce4-309a-4962-98af-fa3fc470b3a0', 'Silent Prayer', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, false, now() - interval '840 seconds'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'Grandmother''s Song of the Thousand Rivers That Flow Together Toward the Ocean of Forgiveness and Peace 🌊', 'Ayla Nereo, Danit / Shimshai and Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '900 seconds'),
  ('c294829f-03fe-401f-bc38-30641f1f1a46', 'Inan Tonanzin', 'Traditional (Nahuatl)', true, NULL, true, false, now() - interval '960 seconds'),
  ('9a1729ba-3c2d-4fa8-b28c-02fae4925b2c', 'Wakan Tanka', 'Herbert  Quinteros', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '1020 seconds'),
  ('5d894c26-6998-4a00-abef-1c8ae4903b1f', 'Mother I Feel You', 'shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '1080 seconds'),
  ('db824ba2-2817-4def-949f-d046adb68d1f', 'Hey Yamayo', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '1140 seconds'),
  ('f6673998-66d1-40b6-b225-db0a8ed30b0b', 'Abuelo Floresta (Abuelita Colibrí version, as sung at the long night ceremony)', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '226377 seconds'),
  ('2a4dd4e7-19e7-4711-9c99-2f179f69f694', 'Rezo al Estrella', 'Nico Pérez', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '462194 seconds'),
  ('f79d777f-4af3-4e99-b5fc-d34e63b2b065', 'Ecos del Jaguar', '  Xavier Rudd ', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '566479 seconds'),
  ('ebecb3dc-8080-489f-a878-456d6455a305', 'Guardián del Mar Universal', 'Cari El', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '905687 seconds'),
  ('18a17635-b610-482b-9a73-012815604744', 'Canto al Águila', 'Diego Palma', true, NULL, true, true, now() - interval '930979 seconds'),
  ('c7a5ae7c-a748-4e65-9479-d2014bb2415c', 'Espíritu de la Estrella Eterno', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '950023 seconds'),
  ('ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'Abuelita Cielo Eterno', 'Ayla Nereo', false, NULL, true, true, now() - interval '951581 seconds'),
  ('f4c7e8b0-006b-492d-a6aa-c72876446ba5', 'Llamado del Pachamama Cielo', 'Danit', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '1110994 seconds'),
  ('c0493086-044a-44c6-9dd9-cd016e99e477', 'Ecos del River', '', true, NULL, true, true, now() - interval '1339236 seconds'),
  ('af5974b5-b6a1-4670-ae9f-b09fbc381c3e', 'Latido de la Cóndor', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '1564387 seconds'),
  ('c77db835-fd2b-4027-89a5-afe3338d2736', 'Ecos del Colibrí Divino', 'Herbert  Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '1643015 seconds'),
  ('32eb8fc9-e55a-47ac-a386-dfae43858698', 'Viento del Montaña', 'Ayla Schafer', true, NULL, true, true, now() - interval '1771796 seconds'),
  ('9dbe1639-1615-41b4-a44c-c9e1c77c09a9', 'Canção do Corazón', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '1964566 seconds'),
  ('c0c777b1-ead8-4235-92d1-790f9ca052a2', 'Abuelita Águila Cielo', NULL, false, NULL, true, false, now() - interval '2035253 seconds'),
  ('385848fc-5c29-4466-bc25-ebe7af50468d', 'Guardián del Fuego', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '2352328 seconds'),
  ('a253bdef-727c-49d9-81e2-c78b6ec5ea89', 'Canto al Floresta Verde', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '2787096 seconds'),
  ('29926088-3f56-4312-87a7-8f4efe6e4766', 'Abuelita Tierra (Latido de la Medicina version, as sung at the long night ceremony)', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', false, false, now() - interval '2898986 seconds'),
  ('3b87cad9-f035-44fe-9f5e-3b4757c466e4', 'Canto al Agua Cósmico', 'Traditional (Camino Rojo) &amp; Traditional and Shimshai', true, NULL, true, true, now() - interval '3039057 seconds'),
  ('135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'Sinfonía del Flor Profundo', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '3122823 seconds'),
  ('0dd49b2d-940d-4042-b571-6b0d033f87b9', 'Fuerza de la Luna', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '3189483 seconds'),
  ('9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'Luz de la Cielo Eterno', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '3214031 seconds'),
  ('09fcf131-53d1-4411-93d2-5c3ac161e329', 'Song of the Águila', 'Ayla Schafer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '3260020 seconds'),
  ('d5916549-ce7c-4243-8a9b-6597269a4965', 'Canto al Pachamama Ancestral', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '3411511 seconds'),
  ('a96a5657-2e24-4c33-b818-f8f6866060ec', 'Latido de la Luna Universal', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '3845447 seconds'),
  ('ec13af7a-3546-45c5-a19a-ab5421f28a89', 'Voz del Lluvia', 'Traditional  (Umbanda)', true, NULL, true, false, now() - interval '3846475 seconds'),
  ('2a551723-7f78-49b8-8c9f-ca1f2eb9a847', 'Abuelita Jaguar Sagrado', 'Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '4584108 seconds'),
  ('e39f30c8-b997-4d29-9b91-00342b0b6571', 'Latido de la Floresta', 'Curawaka', true, NULL, true, true, now() - interval '4673390 seconds'),
  ('7f682fa0-c134-4eed-b3c4-22d630ed992d', 'Viento del Bosque Viejo', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '4917332 seconds'),
  ('f9a115da-3682-43b0-9697-c75ae7d70856', 'Latido de la Medicina', 'Ayla Nereo', true, NULL, true, false, now() - interval '5184721 seconds'),
  ('b5af37b4-d0f3-4786-b05a-682d68588578', 'Song of the Bosque', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '5684858 seconds');
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('12dfd9cf-28c1-4d10-89ff-adf49b9242fd', 'Song of the Montaña Curandero', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '5892057 seconds'),
  ('24dc5b31-d81b-4b76-8c11-30638d879d78', 'Voz del Jaguar', 'Ayla Schafer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '6256640 seconds'),
  ('7a1295da-fa6c-4c26-8a41-ced5fca739f9', 'Luz de la Vida', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '6349181 seconds'),
  ('fd6e60d9-d90e-4f0b-bb82-4a5b30c9333d', 'Luz de la Vida', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '6454241 seconds'),
  ('409d93d8-99b6-4c39-8927-a1fadfe5f26d', 'Canção do Cielo Amor', NULL, true, NULL, true, true, now() - interval '6566507 seconds'),
  ('3a8f3ab0-3fac-4498-befb-13c1a25cdec9', 'Canção do Colibrí Puro', NULL, false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '6648112 seconds'),
  ('56fb01d0-b60c-45f7-9cc7-2820c315ab45', 'Hino da Pachamama', 'Nina', true, NULL, true, true, now() - interval '7224100 seconds'),
  ('6d0e3927-41a5-4b1a-9870-46b982ccf10c', 'Fuerza de la Mar', 'Ayla Nereo', true, NULL, true, true, now() - interval '7344780 seconds'),
  ('f0097007-d4c1-4a61-8001-2bfc47cc68e7', 'Sinfonía del Cóndor Gratitud', 'Diego Palma', true, NULL, true, true, now() - interval '7451408 seconds'),
  ('b9bc92f1-6a98-450e-ad07-5e6a8e476f45', 'Fuerza de la Cóndor Limpio', 'Curawaka', true, NULL, true, true, now() - interval '7591865 seconds'),
  ('69200177-3458-46d9-af14-1ee385af572e', 'Fuerza de la River Curandero', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '7694512 seconds'),
  ('50dac610-dcd1-4cd4-b99d-f597ae0f261b', 'Sinfonía del Mar', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '7893597 seconds'),
  ('003f17bf-9f1f-48dd-96b7-d8770b8ed1d7', 'Prayer for the Selva', '  Herbert Quinteros ', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '7942171 seconds'),
  ('e3a30281-055d-44db-8b70-6a02d3630d74', 'Canto al Cielo Viejo', 'Alonso del Río', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '7966263 seconds'),
  ('3cda0c3b-365d-4724-9b41-f2413cbd6934', 'Ecos del Cielo', 'Alain Merens, Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '8192824 seconds'),
  ('c5f89a4b-7a78-4ff5-ba26-52e740608acf', 'Abuelita River Bendita', 'Fiona Helmer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '8504839 seconds'),
  ('933df6b4-ee54-4ffa-881e-a5aadfac3c39', 'Danza del Floresta Sagrada', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '8745082 seconds'),
  ('a1f5bc4f-6866-4f2f-b8b4-cbc488366d6c', 'Luz de la Flor Viejo', 'Curawaka', true, NULL, true, true, now() - interval '9210966 seconds'),
  ('d805b164-d49a-480a-b952-b9d4aa45d8e4', 'Canto al Lluvia Amor', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, true, now() - interval '9305624 seconds'),
  ('4868a026-65f2-4603-9899-fc38f0726916', 'Hino da Cóndor Limpio', NULL, false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '9311342 seconds'),
  ('b86b502c-1f62-4787-8979-047fc329f67f', 'Pájaro Piedra', 'Santo Daime', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '9520926 seconds'),
  ('60f59516-a32a-4fed-b00a-2f68c90c068e', 'Abuelo Luna', 'Alonso del Río', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '10292187 seconds'),
  ('d3942da0-ff55-4a83-b6bb-242bfb721a22', 'Pájaro Fuego Curandero', 'Nina', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '10444824 seconds'),
  ('4f236aa8-e40b-4e59-8fb2-2623ecaa188d', 'Abuelita Medicina Divino', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '10593773 seconds'),
  ('703ac66e-663b-4e7b-a3f0-ff6e3427b389', 'Sinfonía del Floresta Ancestral', 'Alain Merens', false, NULL, true, false, now() - interval '10616276 seconds'),
  ('d94f3a36-af69-4a0b-a83d-0888eae2f8ec', 'Pájaro Sol Viejo', 'Peia', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '10951223 seconds'),
  ('46c350cd-1f98-494c-ae46-5a4d9c4c365f', 'Fuerza de la Corazón', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '11003063 seconds'),
  ('fc518c64-2694-4aba-8ec2-f64d576fb795', 'Prayer for the Sol', 'Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '11457970 seconds'),
  ('8c955cec-dbaf-4c57-ac84-56c7107a478f', 'Danza del Jaguar', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '12046879 seconds'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'Grandmother''s Danza del Agua Eterno', 'Traditional and Dario Hampi Pakari', true, NULL, true, false, now() - interval '12319519 seconds'),
  ('96fc25d7-7572-4231-af38-cab23674b088', 'Voz del Montaña', 'Shimshai', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '12341030 seconds'),
  ('d9d0b13d-d46b-4d2c-97af-0e993a6fe985', 'Espíritu de la Mar', 'Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '12423521 seconds'),
  ('65ea859b-1890-4439-808d-13fe323958a8', 'Sinfonía del Cielo Ancestral', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '13055098 seconds'),
  ('8ed581ba-ac47-4562-94e5-c8503d454b58', 'Fuerza de la Corazón Cósmico', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '13076330 seconds'),
  ('bf1e36f3-095f-4219-aa76-ff78fa9069d8', 'Luz de la River Brillante', 'Santo Daime', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '13080642 seconds'),
  ('3c778757-4d30-463b-8c17-eb79a8e67a19', 'Rezo al Montaña', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '13269848 seconds'),
  ('ed8f2066-e93b-4af5-8a5a-be2d81a3423a', 'Cura de la Floresta Sagrada', '', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '13445987 seconds'),
  ('dd569e48-e641-4020-b834-0cbba5c21efd', 'Cura de la Piedra', 'Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '13499549 seconds'),
  ('61eb4eeb-01f5-4022-bc07-c9a66602a9cd', 'Hino da Vida', 'Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '13595011 seconds'),
  ('284751c4-ad41-4979-b069-9f20fbebd61e', 'Danza del Luna', 'Traditional (Camino Rojo)', true, NULL, true, true, now() - interval '13620116 seconds'),
  ('31fadf73-979e-449b-b6dc-7f971e007b3a', 'Luz de la Luna Viejo', 'Shimshai', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '13705120 seconds'),
  ('29fd8ea4-c33a-4129-bda4-5ff65a405a5d', 'Latido de la Luna', 'Alain Merens and Alonso del Río / Cari El', true, NULL, true, true, now() - interval '13761310 seconds'),
  ('4702b82c-6acb-4dd4-a864-27625d784f56', 'Rezo al Agua', 'Peia', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '13977159 seconds'),
  ('1e86bea7-1c65-45df-b6c5-8be35e5380f8', 'Latido de la Flor Brillante', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '14022087 seconds'),
  ('0c13cc44-fd05-44c4-982e-9d833d7e544b', 'Camino del Mountain', 'Shimshai and Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', false, true, now() - interval '14172484 seconds'),
  ('74b486a9-3f19-427d-9da6-b4dd789dca26', 'Song of the Jaguar', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '14414878 seconds'),
  ('b83f16c5-91fc-476d-8c4b-d557eb75b54d', 'Fuerza de la Mar', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '14562216 seconds'),
  ('6f39a974-3da9-4d95-a462-2843f05988b9', 'Espíritu de la Lluvia Gratitud', 'Nico Pérez', true, NULL, true, false, now() - interval '14878200 seconds'),
  ('629f0840-e08f-4bd9-9188-2cd0a9105173', 'Abuelita Fuego Puro', 'Fiona Helmer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '15906997 seconds'),
  ('f7d46de1-55e9-48c2-b73d-0576b9a070d4', 'Abuelo River', 'Xavier Rudd', false, NULL, true, true, now() - interval '15923143 seconds');
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('aacf3b77-5c1b-4d35-9eb2-f703b430942a', 'Voz del Corazón', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '16236452 seconds'),
  ('4ba17fbf-778d-4dea-abbe-845b2b41a7b7', 'Latido de la Flor', 'Nico Pérez', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '16390899 seconds'),
  ('86de1b80-32c0-4260-a387-9c94e512cfd1', 'Viento del Floresta', NULL, false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '16766206 seconds'),
  ('fa5398a5-23ea-42b2-a8b9-529be7a8f1b9', 'Camino del Agua Verde', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, false, now() - interval '16970239 seconds'),
  ('89840e8e-10ff-4c40-a2b6-286887f22f57', 'Voz del Jaguar', 'Diego Palma', true, NULL, true, false, now() - interval '17041312 seconds'),
  ('867d6091-f112-46ae-aea2-097b64119b9d', 'Latido de la Mar', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '17071114 seconds'),
  ('43e6cf49-30c6-4786-8535-f83316806269', 'Abuelo Estrella', 'Diego Palma &amp; Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '17660051 seconds'),
  ('bd676058-a03c-44af-ade9-4b92cd163e04', 'Voz del Flor Brillante', 'Shimshai', false, NULL, true, false, now() - interval '17935781 seconds'),
  ('dc48e276-e871-45d3-aed1-6393db28da14', 'Latido de la Luna', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '17950274 seconds'),
  ('96577cc1-48d2-4af1-a643-71d0e134f372', 'Latido de la Selva Sagrado', 'Traditional (Camino Rojo)', false, NULL, true, true, now() - interval '17984663 seconds'),
  ('261dc66d-eed4-4832-8f03-cacf9cf93d7d', 'Llamado del Estrella', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '18252508 seconds'),
  ('767d6cc6-ca0d-43fe-bb0c-d6fee6cfed04', 'Hino da Águila', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '18335726 seconds'),
  ('9b8be127-e570-4399-8ecd-80d611a86b70', 'Camino del Cóndor Viejo', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '18409521 seconds'),
  ('954c6447-7a82-42a2-9c4d-1468ae47d52c', 'Canção do Bosque', 'Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '19427277 seconds'),
  ('851e23d1-4b37-4490-91bb-0635a708f3be', 'Viento del Fuego', 'Ayla Schafer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '19608950 seconds'),
  ('044e1d2e-8058-4e4e-88f0-8361473e9799', 'Llamado del Lluvia Viejo 🔥', '', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '19889564 seconds'),
  ('ce145f5d-977f-452a-9407-1904188f7c31', 'Llamado del Corazón Verde', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, true, now() - interval '20030182 seconds'),
  ('8a0693b4-3a29-43f6-bd69-0dc266300aa8', 'Song of the Bosque', '  Xavier Rudd ', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '20088744 seconds'),
  ('96de657a-49c2-4fa7-949b-b832740d8c62', 'Latido de la Mountain Eterno', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '20349704 seconds'),
  ('adf24cce-ca7c-4761-aa43-dfccb98ee037', 'Prayer for the Vida Limpio', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '20526521 seconds'),
  ('6eca0a5f-516b-4e6c-91d9-429df2e0204c', 'Abuelita Flor Bendita', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '20640789 seconds'),
  ('1a0b0cfb-45dd-4875-8c58-79b7c59861b4', 'Fuerza de la Estrella Amor', NULL, false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '20701317 seconds'),
  ('a388ed78-fe01-400f-9fea-6a26d1481a19', 'Rezo al Mar', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '21011364 seconds'),
  ('66beb04f-3541-40c3-89b4-dacf201d679d', 'Luz de la Lluvia Sagrado', 'Fiona Helmer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '21039838 seconds'),
  ('76756b45-596e-4453-94ab-0a76a5cace20', 'Espíritu de la Colibrí Limpio', 'Cari El', true, NULL, true, true, now() - interval '21344755 seconds'),
  ('0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'Cura de la Colibrí Sagrado', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '21352858 seconds'),
  ('e8ffbc15-fdb9-4e22-8f94-7e7b2cffeca1', 'Rezo al Pachamama Ancestral', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, true, now() - interval '21602373 seconds'),
  ('ac1de735-7d9f-42e0-a578-8195fe3d159f', 'Song of the Agua Brillante', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, true, now() - interval '21651981 seconds'),
  ('8a1c14ed-0eea-49e2-8fa0-c9f54ea371f4', 'Rezo al Fuego Cielo', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '21978044 seconds'),
  ('f18b2161-f506-4e48-a1c4-3796131b6c75', 'Llamado del Estrella Verde', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '22057890 seconds'),
  ('4c38e35b-5316-440e-8ee8-fe31bbfaf66b', 'Pájaro Sol Profundo', 'Cari El', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '22294404 seconds'),
  ('03c9e6f3-3e65-4ad2-9f19-4d065f221101', 'Voz del Cóndor Viejo', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '22365533 seconds'),
  ('be12121c-472c-4d67-a3cb-76e5f618f937', 'Luz de la Floresta', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '22486907 seconds'),
  ('83a1e2ac-6feb-4675-8a88-ac9519f92d2d', 'Espíritu de la Cóndor Bendita', 'Nico Pérez', true, NULL, true, false, now() - interval '22706441 seconds'),
  ('8012544f-542d-4661-aedd-d192b0c8ee6f', 'Viento del Agua', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '22935062 seconds'),
  ('84ec9ef5-a4dd-479d-9b25-e623d6a8308b', 'Voz del Medicina Universal', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '23340627 seconds'),
  ('c02aa456-43d7-4b15-b0ba-3261c734bb3a', 'Ecos del Bosque Gratitud', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '23469091 seconds'),
  ('61017ba1-8755-4c8f-b78a-067d3d975231', 'Latido de la Medicina Gratitud', 'Peia', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '23693858 seconds'),
  ('d1f9080a-7edf-49aa-b217-29f93916748c', 'Luz de la Corazón', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '24031825 seconds'),
  ('0ac65b67-6c5d-4d86-9e27-c28c35fe2cee', 'Llamado del Pachamama', 'Peia &amp; Traditional (Umbanda)', true, NULL, true, false, now() - interval '24052873 seconds'),
  ('301aae74-9a97-4992-b8cf-11c99dd0230b', 'Cura de la Vida Profundo', 'Curawaka', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '24145560 seconds'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'Pájaro Piedra Cielo', 'Cari El and Santo Daime / Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '24320232 seconds'),
  ('3bd35022-39f3-4c39-99b6-079c9ce83ca7', 'Voz del Medicina', 'Fiona Helmer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '24831574 seconds'),
  ('426feece-9f63-4ef7-b248-ccee9893e136', 'Prayer for the Lluvia Curandero', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '24891929 seconds'),
  ('e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'Guardián del River', 'Nico Pérez / Shimshai and Curawaka', true, NULL, true, true, now() - interval '25804691 seconds'),
  ('db1e8bac-82e2-4507-93c5-27bc838c1262', 'Voz del Piedra Viejo', 'Nico Pérez & Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '25968079 seconds'),
  ('8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'Voz del Cielo', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '26700794 seconds'),
  ('edf7dada-8608-4505-a94d-9fba03ef986e', 'Llamado del Floresta Verde', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '26729635 seconds'),
  ('a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'Rezo al Tierra Eterno', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '26738464 seconds'),
  ('81c117d9-e97c-468f-9130-257a6ac8c101', 'Latido de la Águila', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '26900467 seconds');
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('7bce86d5-2764-43df-8e10-2b78263b4250', 'Viento del Piedra', 'Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '27549924 seconds'),
  ('c325290d-157d-4de0-aa52-918858ff922d', 'Voz del Flor Sagrada', 'Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '27568556 seconds'),
  ('d151ccd8-a543-4167-b8d7-7f252b4c66a7', 'Voz del Colibrí', '', true, NULL, true, true, now() - interval '28107960 seconds'),
  ('ca574ae0-4056-4b62-b67f-990ebec21c19', 'Espíritu de la Cóndor Ancestral', 'Nico Pérez', false, NULL, true, true, now() - interval '28132199 seconds'),
  ('0b268825-1f6b-41e1-9a51-0231c7378290', 'Abuelita Mountain', '', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '28216817 seconds'),
  ('3cfd0b63-2ca9-495f-bb96-b1941a052336', 'Llamado del Luna', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '28279475 seconds'),
  ('baf463c0-88a1-43af-85be-b0eef0c899f1', 'Llamado del Estrella Cósmico', 'Diego Palma & Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '28586575 seconds'),
  ('95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'Cura de la Corazón Puro', 'Nico Pérez', true, NULL, false, true, now() - interval '28762828 seconds'),
  ('310dcee1-e268-465f-ad02-80b29461eca0', 'Prayer for the Tierra Gratitud', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '29151274 seconds'),
  ('0b566a00-9d39-4eca-8285-0c1a2a2cbd18', 'Hino da Jaguar Bendita', 'Traditional (Camino Rojo)', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '29358419 seconds'),
  ('a2ec9a58-f1c6-4422-a358-4f251a124c2c', 'Song of the Estrella Eterno', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '29645684 seconds'),
  ('b9e41173-92ec-4553-875f-a0b3a4a2477c', 'Pájaro Cielo Eterno', 'Fiona Helmer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '29755397 seconds'),
  ('f7778018-26b2-4156-acd9-a790de59366f', 'Cura de la Agua', 'Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '29776526 seconds'),
  ('0784b746-c465-453a-b50c-f1e8e7bac2fd', 'Camino del Cóndor Limpio', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '30036372 seconds'),
  ('d6140b36-11ea-4550-941e-e10e1d4e1203', 'Prayer for the Mar Verde', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '30180927 seconds'),
  ('f6c1c5fa-e12f-453c-9d3c-d26498cdcc87', 'Prayer for the Flor Brillante', 'Ayla Nereo', true, NULL, true, false, now() - interval '30196448 seconds'),
  ('8ff0caa9-9113-493e-8067-64797f54b8df', 'Abuelo Floresta Sagrado', 'Peia', true, NULL, true, true, now() - interval '30204441 seconds'),
  ('fa75185f-e22b-4439-94fa-900324f7136b', 'Hino da Pachamama', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '30208624 seconds'),
  ('f7ad3da0-b6d6-475b-b453-b169d5fe63e3', 'Viento del Piedra', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '30283260 seconds'),
  ('b807d81f-c9b2-4f36-9b98-e89303d79f0c', 'Pájaro Agua Puro', 'Fiona Helmer', true, NULL, true, true, now() - interval '30719182 seconds'),
  ('0c094272-7a6d-4968-a920-be710c114e43', 'Abuelo Mar', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '30832165 seconds'),
  ('f4fd0edf-8bed-4b12-b7c4-63e871c2dd38', 'Latido de la Lluvia Divino 🔥', 'Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '30844257 seconds'),
  ('6291b0bd-10bb-4dd7-b668-68ec37605cc0', 'Danza del Corazón Verde', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '31004783 seconds'),
  ('a06d3fb9-3c63-403e-a278-ee2635fb8bba', 'Camino del Águila', NULL, true, NULL, true, false, now() - interval '31170899 seconds'),
  ('b7df7c56-0259-465c-ba6d-9ebfca53516c', 'Voz del Mar Sagrada', 'Nico Pérez', false, NULL, true, false, now() - interval '31215620 seconds'),
  ('0947e048-171f-4426-8685-c7b14aa6c7af', 'Voz del Bosque', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '31473537 seconds'),
  ('2aee5d28-8fb8-4eae-abc1-7353daaf66a5', 'Voz del Floresta Universal (Sinfonía del Flor version, as sung at the long night ceremony)', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '31514780 seconds'),
  ('95d469ca-054c-43d1-ad0d-839883f3fa83', 'Luz de la Jaguar Sagrada', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '31627966 seconds'),
  ('809d9da3-b273-44cc-aa22-c96091ce1a90', 'Cura de la Pachamama Viejo', 'Traditional (Camino Rojo)', true, NULL, true, false, now() - interval '31696341 seconds'),
  ('8d0848f3-b0b7-4920-a066-44c751e997de', 'Guardián del Selva Gratitud', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '31864036 seconds'),
  ('144b319d-317c-4eb2-8321-b411f459df1e', 'Abuelita Águila', 'Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '31918206 seconds'),
  ('67f3e00f-360b-4785-9b85-349b6d5d3e4f', 'Abuelo Luna Bendita', 'Diego Palma', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '32360874 seconds'),
  ('79e4a500-03bf-4eae-9aff-b873d9ed33ab', 'Espíritu de la Montaña Universal 🔥', 'Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '32548040 seconds'),
  ('b0fc5aad-a820-496e-afeb-f430491bad13', 'Voz del Pachamama', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '32568299 seconds'),
  ('5b9684fb-05e8-4a3a-b148-41db33d1d82f', 'Llamado del Floresta', 'ayla schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '32575031 seconds'),
  ('f30c1a0d-faa5-4b33-912d-9ed8bae3d580', 'Abuelita Flor Cósmico', 'Shimshai', true, NULL, true, false, now() - interval '32807066 seconds'),
  ('54730987-2550-4624-bc21-53fbb3c91762', 'Viento del Cóndor Gratitud', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '33070546 seconds'),
  ('4fcc32a1-4fac-4fbc-9cb5-747cd270d51d', 'Abuelita Vida Puro', 'Traditional / Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '33429729 seconds'),
  ('0d66048d-e883-4635-9c90-bd40a362911c', 'Prayer for the Vida', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '33535668 seconds'),
  ('2d0c2ad7-a5e8-4aaf-b3bb-babb5c7c8d3d', 'Ecos del Corazón Bendita', 'Ayla Schafer & Diego Palma and Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '33537998 seconds'),
  ('fc1837f8-b20d-4238-9da1-09d372c7d8b3', 'Fuerza de la Vida Amor', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '33596768 seconds'),
  ('c7166ee8-1957-4295-ba45-20e4d7c5d9a8', 'Prayer for the Selva Cielo', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '33718216 seconds'),
  ('a8c4002e-1b6c-43d4-8124-db2bca62abaa', 'Song of the Lluvia', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '33819589 seconds'),
  ('25b6d08f-6dd7-4464-b5da-1b905f408f3d', 'Guardián del Floresta Sagrada', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '34007478 seconds'),
  ('9b5ca99b-1afa-43bc-bffb-328050161eb8', 'Viento del Lluvia Sagrado', 'Shimshai', true, NULL, true, true, now() - interval '34157793 seconds'),
  ('077ea25b-d390-4b5c-8572-a6f400d5dd7b', 'Abuelo Mountain', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '34174449 seconds'),
  ('2090b18a-2a4b-4f03-8bd2-d08f14c6797c', 'Fuerza de la Fuego Universal', 'Alain Merens / Santo Daime &amp; Peia', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '34182956 seconds'),
  ('9eb9b30e-51ff-4d2a-99de-774f804ad0cf', 'Prayer for the Lluvia Curandero', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '34257274 seconds'),
  ('4347326b-c99f-4169-a2e1-8bacef07fa31', 'Sinfonía del Piedra', 'Dario Hampi Pakari and Traditional (Umbanda) and Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '34280757 seconds'),
  ('3e0bf9d9-0e8c-4c7f-8b26-02efcc5bdead', 'Latido de la Cóndor', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '34488631 seconds');

-- Song versions (217)
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('b18b64af-37e5-4f3e-92a5-4c57cf45f658', 'b9eb72c9-03c7-4dc8-ab31-373f3ac2782d', 'Standard', '{title: Morning Sunrise}
{artist: Shimshai}
{key: C}
{Capo: 2}
[C]Morning sun [G]rising high
[Am]Over the [F]mountain top
[Em]And there is [G]light

{subtitle: Another song}', NULL, 'C', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '0 seconds'),
  ('7b8bed0f-89fe-4879-bb58-fddd9bb5edbd', 'cf985aaa-6be4-421c-9903-8d53cd4f73ab', 'Standard', '{title: Danza del Cielo Curandero}
{artist: Herbert Quinteros}
{key: E}
{c: Canto para abrir el fuego}

[E]Danza del cielo [A]curandero
[B]Baila con el [E]viento entero
[E]Luna, luna, [A]luna llena
[B]Brilla en la [E]noche entera', NULL, 'E', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '60 seconds'),
  ('cfa6eee4-e3b8-4071-9e27-86263d1ed524', '5424ef8e-16cf-455f-9476-5579c6c138a6', 'Standard', '{title: Down to the River}
{artist: Traditional (Spiritual)}

              G
As I went down in the river to pray
D                      G
Studying about that good old way
                     D      G
And who shall wear the starry crown

Page 1/2

   D         G
O sisters, let’s go down
Let’s go down, come on down
       D                G
O sisters, let’s go down, don’t you wait
Down in the river to pray

Page 2/2

And who shall wear the robe and crown', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=6R7pxNzEAaM', NULL, NULL, now() - interval '120 seconds'),
  ('3df5ea76-fcc4-40b9-849a-9e9f2c7e92d4', '86226484-e557-4270-953d-a525050afee7', 'Standard', '{title: Donne Ricche}
{artist: Nico Pérez & Fiona Helmer}
{key: Gb}

Gbmaj7
Mia nonna quando è morta
Db                Eb
Non mi ha lasciato niente
Gbmaj7  Dbmaj7  Ebmaj7
Andrè, Raffaè, cantate con me
       Bbm        Fm
Comprami- un vestito nuovo
       Ab
Che del cu-lo non ne ho più

Page 1/2', NULL, 'Gb', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '180 seconds'),
  ('ab60e8de-09a5-4143-86e0-d74f3732fd36', '542259af-72ae-4628-8b05-854e1d71e85a', 'Temazcal version', '{title: Agüita que Vienes}
{artist: Traditional}
{key: Am}
{capo: 2}
{ci: Temazcal version – slower, no chorus}

[Am]Agüitay, [G]agüita
[F]Agüita que [Em]vienes', NULL, 'Am', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '180 seconds'),
  ('f1a0c7ec-422c-4619-a15b-ac69a01ee596', '542259af-72ae-4628-8b05-854e1d71e85a', 'Standard', '{title: Agüita que Vienes}
{artist: Traditional}
{key: Bm}

[Bm]Agüitay, [A]agüita
[G]Agüita que [F#m]vienes
[Bm]Del cielo a la [A]tierra
[G]Lavando mis [Bm]penas', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '240 seconds'),
  ('b45ebfca-5fb9-4e9f-9533-65790bbef6da', '638bd7bb-9d6b-49f7-932b-b3e64aad84f9', 'Standard', '{title: Aguita de la Vida}
{artist: Danit}
{key: Em}

[Em]Aguita de la [C]vida
[G]Lava mi co[D]razón
[Em]Aguita de la [C]vida
[G]Dame tu ben[D]dición', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '300 seconds'),
  ('7a623294-5c32-4d59-918c-0b08251f3306', 'a37f9bf4-1c19-4600-9a69-d7d15b82b382', 'Standard', '{title: Pachamama}
{artist: Medicine Family}
{key: G}
{ci: Temazcal version}

{soc}
[G]Pachamama, [C]Pachamama
[D]Madre tierra, [G]te canto
{eoc}

[Em]Agua, [C]fuego, [G]tierra y [D]viento
[Em]Cuatro [C]fuerzas en mi [G]cuerpo

{c: Repetir el coro tres veces}
{tag: Santa Maria}', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '360 seconds'),
  ('69fd39fc-0439-4a87-a140-cd7922a781e6', 'a9fd7a37-7423-442e-9e95-e73480a80b9e', 'Standard', '{title: Espíritu del agua}
{artist: Traditional}
{key: Am}

[Am]Espíritu del [G]agua
[F]Límpiame el co[E]razón
[Am]Espíritu del [G]agua
[F]Llévate mi do[E]lor', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '420 seconds'),
  ('b4fd551c-12c3-44a0-8dae-f597cfd4cfce', '4b60dba6-1dc6-4ab7-a009-f6bec29cf738', 'Standard', '{title: Grandmother Earth}
{artist: Traditional}

Grandmother Earth, I feel you under my feet
Grandmother Earth, I hear your heartbeat
Grandmother Earth, carry me home
Grandmother Earth, I am never alone', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '480 seconds'),
  ('5963935b-4e86-48ae-9a9d-83280e638139', 'c49dd018-d24e-45df-8bd0-d3b4ec20e75a', 'Standard', '{title: Test Song}
[Am]Hello [G]World', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '540 seconds'),
  ('23f378c6-a681-4652-9776-48e680f415d4', '26ed4a25-4cda-45c0-82ff-75e3995ced7c', 'Standard', '{t: Test Key Capo}
{a: Tester}
{k: Em}
{capo: 3}
[Em]Testing [G]Key and Capo', NULL, 'Em', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '600 seconds'),
  ('c9cea360-48e1-4b18-b466-78a5ec825b9f', '8899b61d-5473-4d6f-a9e5-756f71aa28c8', 'Standard', '{title: Canto Sem Fim}
{artist: Santo Daime}
{key: G}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', 'X:1
T:Canto Sem Fim
M:4/4
L:1/8
K:G
G2 B2 d2 B2 | A2 c2 e2 c2 | G4 z4 |]', 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '660 seconds'),
  ('69fc9ba4-2398-4bd3-aa85-00a79f2b119a', '3712fcf8-6abc-440c-a438-4d535704fec5', 'Standard', '{title: Eu sou Santa Maria}
{author: traditional}
{key: D}

[D]Eu sou Santa [A]Maria
[G]Eu sou a [D]luz do dia', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '720 seconds'),
  ('d43f8f52-76ed-4588-9a8a-7f842451829f', '12ba6ce4-309a-4962-98af-fa3fc470b3a0', 'Standard', '', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '840 seconds'),
  ('81cbca2c-296b-4c40-945e-5f5b6586140a', '0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'Standard', '{title: Grandmother''s Song of the Thousand Rivers That Flow Together Toward the Ocean of Forgiveness and Peace 🌊}
{artist: Ayla Nereo, Danit / Shimshai and Cari El}
{key: D}
{capo: 1}

[D]River number 1 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 2 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 3 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 4 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 5 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 6 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 7 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 8 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 9 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 10 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 11 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 12 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 13 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 14 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 15 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 16 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 17 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 18 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 19 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 20 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 21 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 22 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 23 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 24 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 25 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 26 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 27 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 28 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 29 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free

[D]River number 30 is [G]flowing to the [A]sea
[Bm]Carry my [G]sorrow, [A]set my spirit [D]free', NULL, 'D', 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '900 seconds'),
  ('9afe9377-5cf5-4792-934b-ecd48b01b261', 'c294829f-03fe-401f-bc38-30641f1f1a46', 'Standard', '{title: Inan Tonanzin}
{artist: Traditional (Nahuatl)}
{key: D}

[D]Inan [D/F#]Tonanzin, [G]madre de la [C#m7]tierra
[F#m]Inan [Bm]Tonanzin, [A]tlazohcamati', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '960 seconds'),
  ('c4e5fd3f-eed0-434e-a7ae-977807d74b7a', '9a1729ba-3c2d-4fa8-b28c-02fae4925b2c', 'Standard', '{title: Wakan Tanka}
{artist: Herbert  Quinteros}

Wakan Tanka, tunkashila
Wakan Tanka, unshimala ye', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '1020 seconds'),
  ('82e4ec5e-1994-4a2e-a104-758bbdf74f3b', '5d894c26-6998-4a00-abef-1c8ae4903b1f', 'Standard', '{title: Mother I Feel You}
{artist: shimshai}
{key: C}

[C]Mother I feel you [F]under my feet
[G]Mother I hear your [C]heartbeat', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '1080 seconds'),
  ('9abd9a78-7ee4-422d-9040-955422ffa152', 'db824ba2-2817-4def-949f-d046adb68d1f', 'Standard', '{title: Hey Yamayo}
{artist: Curawaka}
{key: Dm}

[Dm]Hey yamayo, [C]hey yamayo
[Bb]Hey yama [A]yama yo', NULL, 'Dm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '1140 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('cc8e1c4a-068d-4f17-ad04-29ef7924c4bd', 'f6673998-66d1-40b6-b225-db0a8ed30b0b', 'Standard', '{title: Abuelo Floresta (Abuelita Colibrí version, as sung at the long night ceremony)}
{artist: Danit}
{key: F}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '226377 seconds'),
  ('ceb97aef-cf48-4cd6-8ed4-792c46c0f3e6', '2a4dd4e7-19e7-4711-9c99-2f179f69f694', 'Standard', '{title: Rezo al Estrella}
{artist: Nico Pérez}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '462194 seconds'),
  ('b730c2aa-b309-4bfd-8ba5-9078b56dde25', 'f79d777f-4af3-4e99-b5fc-d34e63b2b065', 'Standard', '{title: Ecos del Jaguar}
{artist:   Xavier Rudd }
{key: Bb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '566479 seconds'),
  ('68d97e82-659e-4d02-8f12-0effebc3f6ec', 'ebecb3dc-8080-489f-a878-456d6455a305', 'Standard', '{title: Guardián del Mar Universal}
{artist: Cari El}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Bm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '905687 seconds'),
  ('d6fdacac-7176-4504-8a72-f26aeddb026a', '18a17635-b610-482b-9a73-012815604744', 'Standard', '{title: Canto al Águila}
{artist: Diego Palma}
{key: Em}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Em', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '930979 seconds'),
  ('2e762346-96cf-40fb-9440-eb76fc5fae9b', 'c7a5ae7c-a748-4e65-9479-d2014bb2415c', 'Standard', '{title: Espíritu de la Estrella Eterno}
{artist: Shimshai}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Dm', 5, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '950023 seconds'),
  ('b145d91a-f71e-41d9-9e10-4ebc9a9bf647', 'ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'Standard', '{title: Abuelita Cielo Eterno}
{artist: Ayla Nereo}
{key: E}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'E', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '951581 seconds'),
  ('54d2c838-3d99-4fcd-8d77-40bc79f7d0c0', 'f4c7e8b0-006b-492d-a6aa-c72876446ba5', 'Standard', '{title: Llamado del Pachamama Cielo}
{artist: Danit}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '1110994 seconds'),
  ('73e872dc-a530-4cdf-90b8-9b9786adcbac', 'c0493086-044a-44c6-9dd9-cd016e99e477', 'Standard', '{title: Ecos del River}
{key: Am}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '1339236 seconds'),
  ('4c2a5daa-b598-4686-9e17-afc05f8fbc7c', 'af5974b5-b6a1-4670-ae9f-b09fbc381c3e', 'Standard', '{title: Latido de la Cóndor}
{artist: Diego Palma}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '1564387 seconds'),
  ('990ea21b-4931-4595-9b99-dd254281fb84', 'c77db835-fd2b-4027-89a5-afe3338d2736', 'Standard', '{title: Ecos del Colibrí Divino}
{artist: Herbert  Quinteros}
{key: G}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'G', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '1643015 seconds'),
  ('cad91125-1e7a-4f1f-970f-ab1a3b8f592b', '32eb8fc9-e55a-47ac-a386-dfae43858698', 'Standard', '{title: Viento del Montaña}
{artist: Ayla Schafer}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '1771796 seconds'),
  ('b6f224d0-7288-45a5-bb2b-d09588e3a744', '9dbe1639-1615-41b4-a44c-c9e1c77c09a9', 'Standard', '{title: Canção do Corazón}
{artist: Nina}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'F#m', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '1964566 seconds'),
  ('f3d7b700-0a0f-4d33-951a-6217c60e6353', 'c0c777b1-ead8-4235-92d1-790f9ca052a2', 'Standard', '{title: Abuelita Águila Cielo}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '2035253 seconds'),
  ('4fc5f288-3b64-4b46-b29b-e6f6f5c19d58', '385848fc-5c29-4466-bc25-ebe7af50468d', 'Standard', '{title: Guardián del Fuego}
{artist: Alonso del Río}
{key: A}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'A', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://youtu.be/6R7pxNzEAaM', NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '2352328 seconds'),
  ('3d818330-6c14-4351-a598-6cc0042e49bc', 'a253bdef-727c-49d9-81e2-c78b6ec5ea89', 'Standard', '{title: Canto al Floresta Verde}
{artist: Alain Merens}
{key: D}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 4, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '2787096 seconds'),
  ('fc738316-25ee-4325-8004-6a92690c9f02', '29926088-3f56-4312-87a7-8f4efe6e4766', 'Standard', '{title: Abuelita Tierra (Latido de la Medicina version, as sung at the long night ceremony)}
{artist: Shimshai}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'A', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '2898986 seconds'),
  ('1c8a8ccd-4e8c-43f2-8935-a170ea19156e', '3b87cad9-f035-44fe-9f5e-3b4757c466e4', 'Standard', '{title: Canto al Agua Cósmico}
{artist: Traditional (Camino Rojo) &amp; Traditional and Shimshai}
{key: G}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'G', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '3039057 seconds'),
  ('1e6d6a62-b853-497d-809d-c655fbf078ce', '0dd49b2d-940d-4042-b571-6b0d033f87b9', 'Live version', '{title: Fuerza de la Luna}
{ci: alternative version}
{artist: Ayla Nereo}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Gb', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '3103083 seconds'),
  ('4b8c0879-2813-4807-87c7-44f52d236af4', '135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'Standard', '{title: Sinfonía del Flor Profundo}
{artist: Danit}
{key: Gb}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Gb', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '3122823 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('6e884403-fa12-4e56-a8b3-442f31c3d3bb', '0dd49b2d-940d-4042-b571-6b0d033f87b9', 'Standard', '{title: Fuerza de la Luna}
{artist: Ayla Nereo}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'A', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://youtu.be/6R7pxNzEAaM', NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '3189483 seconds'),
  ('bd0526c3-335d-4521-910f-f50884c3661d', '9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'Standard', '{title: Luz de la Cielo Eterno}
{artist: Curawaka}
{key: Bb}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Bb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '3214031 seconds'),
  ('4c21b5b4-37bd-4c8b-a1fa-15a8d9cdb979', '09fcf131-53d1-4411-93d2-5c3ac161e329', 'Standard', '{title: Song of the Águila}
{artist: Ayla Schafer}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '3260020 seconds'),
  ('2337b55e-27e2-497d-94ba-93a0bc0c4d7e', 'd5916549-ce7c-4243-8a9b-6597269a4965', 'Standard', '{title: Canto al Pachamama Ancestral}
{artist: Diego Palma}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'E', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '3411511 seconds'),
  ('4abbdb97-f39a-4cfc-ba52-5fb09d8a80c9', 'a96a5657-2e24-4c33-b818-f8f6866060ec', 'Live version', '{title: Latido de la Luna Universal}
{ci: alternative version}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Am', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '3759047 seconds'),
  ('4272b295-b2ab-4e27-8e80-8262bc54f4f4', 'a96a5657-2e24-4c33-b818-f8f6866060ec', 'Standard', '{title: Latido de la Luna Universal}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Gb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '3845447 seconds'),
  ('cd527582-55b8-42eb-ba8b-2175c71d9b3d', 'ec13af7a-3546-45c5-a19a-ab5421f28a89', 'Standard', '{title: Voz del Lluvia}
{artist: Traditional  (Umbanda)}
{key: C}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '3846475 seconds'),
  ('08c1cb62-69c9-40e7-bd5a-788715374541', '2a551723-7f78-49b8-8c9f-ca1f2eb9a847', 'Standard', '{title: Abuelita Jaguar Sagrado}
{artist: Traditional (Umbanda)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'A', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '4584108 seconds'),
  ('7ac6d2a4-1abc-492c-ad2e-a97ecabc1472', 'e39f30c8-b997-4d29-9b91-00342b0b6571', 'Standard', '{title: Latido de la Floresta}
{artist: Curawaka}
{key: Bm}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '4673390 seconds'),
  ('9ca75552-7041-493f-881d-1f33f7dc2951', '7f682fa0-c134-4eed-b3c4-22d630ed992d', 'Standard', '{title: Viento del Bosque Viejo}
{artist: Xavier Rudd}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '4917332 seconds'),
  ('d770c110-690f-4bd7-b7c8-c6114df8a5c0', 'f9a115da-3682-43b0-9697-c75ae7d70856', 'Standard', '{title: Latido de la Medicina}
{artist: Ayla Nereo}
{key: F#m}
{capo: 3}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '5184721 seconds'),
  ('e62874ff-6692-45e2-b718-812615cc9fc6', 'b5af37b4-d0f3-4786-b05a-682d68588578', 'Standard', '{title: Song of the Bosque}
{artist: Herbert Quinteros}
{key: E}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'E', 5, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '5684858 seconds'),
  ('bf3da578-fc55-474f-9438-a00ae84506a6', '12dfd9cf-28c1-4d10-89ff-adf49b9242fd', 'Standard', '{title: Song of the Montaña Curandero}
{artist: Traditional (Camino Rojo)}
{key: F}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '5892057 seconds'),
  ('ca1a6cd4-1040-4417-958c-641209595c1c', '24dc5b31-d81b-4b76-8c11-30638d879d78', 'Standard', '{title: Voz del Jaguar}
{artist: Ayla Schafer}
{key: Dm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '6256640 seconds'),
  ('1fab20b1-b33c-480f-bc4d-37cbaf3080c5', '7a1295da-fa6c-4c26-8a41-ced5fca739f9', 'Standard', '{title: Luz de la Vida}
{artist: Nico Pérez}
{key: F}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 3, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '6349181 seconds'),
  ('e432debb-73d7-46b3-8779-ed71817de37d', 'fd6e60d9-d90e-4f0b-bb82-4a5b30c9333d', 'Standard', '{title: Luz de la Vida}
{artist: Diego Palma}
{key: D}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '6454241 seconds'),
  ('bb35e1d9-397d-4a03-8eb0-55e244bf67c1', '3a8f3ab0-3fac-4498-befb-13c1a25cdec9', 'Capo version', '{title: Canção do Colibrí Puro}
{ci: alternative version}
{key: C}
{capo: 3}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '6561712 seconds'),
  ('0217958f-ae20-4ba8-80a9-460bfc87e25f', '409d93d8-99b6-4c39-8927-a1fadfe5f26d', 'Standard', '{title: Canção do Cielo Amor}
{key: C}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '6566507 seconds'),
  ('e71db556-4a2a-4887-b36a-7b9fa8ec8c9a', '3a8f3ab0-3fac-4498-befb-13c1a25cdec9', 'Standard', '{title: Canção do Colibrí Puro}
{key: C}
{capo: 3}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '6648112 seconds'),
  ('c090f834-cd53-4f92-b459-c3ea812fb4ff', '56fb01d0-b60c-45f7-9cc7-2820c315ab45', 'Standard', '{title: Hino da Pachamama}
{artist: Nina}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '7224100 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('7d602ece-2704-4f8d-9ab0-84812520a0f7', '6d0e3927-41a5-4b1a-9870-46b982ccf10c', 'Standard', '{title: Fuerza de la Mar}
{artist: Ayla Nereo}
{key: G}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'G', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '7344780 seconds'),
  ('037bb445-c9bc-4dfd-8815-97fbe6d8d5bb', 'f0097007-d4c1-4a61-8001-2bfc47cc68e7', 'Standard', '{title: Sinfonía del Cóndor Gratitud}
{artist: Diego Palma}
{key: F}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '7451408 seconds'),
  ('4bf799b0-bae8-497b-aa0e-ff2400bd00bb', 'b9bc92f1-6a98-450e-ad07-5e6a8e476f45', 'Standard', '{title: Fuerza de la Cóndor Limpio}
{artist: Curawaka}
{key: Dm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Dm', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '7591865 seconds'),
  ('f91df89e-7569-48f7-bb5e-788e2becff0f', '69200177-3458-46d9-af14-1ee385af572e', 'Standard', '{title: Fuerza de la River Curandero}
{capo: 2}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', NULL, 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '7694512 seconds'),
  ('14f7b0a8-3f86-446e-9b58-1c743314531e', '50dac610-dcd1-4cd4-b99d-f597ae0f261b', 'Standard', '{title: Sinfonía del Mar}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '7893597 seconds'),
  ('1580edaa-2b0a-43df-8c27-9727cf3248e2', '003f17bf-9f1f-48dd-96b7-d8770b8ed1d7', 'Standard', '{title: Prayer for the Selva}
{artist:   Herbert Quinteros }

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Gb', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '7942171 seconds'),
  ('ec3c2762-ed41-4c15-baee-2098b00c7faa', 'e3a30281-055d-44db-8b70-6a02d3630d74', 'Standard', '{title: Canto al Cielo Viejo}
{artist: Alonso del Río}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '7966263 seconds'),
  ('327c8d23-0a16-41fe-af77-85829510ce6f', '3cda0c3b-365d-4724-9b41-f2413cbd6934', 'Standard', '{title: Ecos del Cielo}
{artist: Alain Merens, Shimshai}
{key: C#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '8192824 seconds'),
  ('c073bf59-37c7-4dff-bdaa-facf86e71602', 'c5f89a4b-7a78-4ff5-ba26-52e740608acf', 'Standard', '{title: Abuelita River Bendita}
{artist: Fiona Helmer}
{key: C}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '8504839 seconds'),
  ('4c9d588f-5b9a-4589-96c0-51a20df29319', '933df6b4-ee54-4ffa-881e-a5aadfac3c39', 'Standard', '{title: Danza del Floresta Sagrada}
{artist: Nico Pérez}
{key: F}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '8745082 seconds'),
  ('a8353ee7-74d9-4079-bbd5-c221dd702afd', 'a1f5bc4f-6866-4f2f-b8b4-cbc488366d6c', 'Standard', '{title: Luz de la Flor Viejo}
{artist: Curawaka}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '9210966 seconds'),
  ('dd3c0c4f-c802-4591-94c8-9b4f3573269b', 'd805b164-d49a-480a-b952-b9d4aa45d8e4', 'Standard', '{title: Canto al Lluvia Amor}
{artist: Shimshai}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'A', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '9305624 seconds'),
  ('d16f2adb-f633-42a3-8a3e-2e24ae58d51e', '4868a026-65f2-4603-9899-fc38f0726916', 'Standard', '{title: Hino da Cóndor Limpio}
[Am]Hello [G]World', NULL, 'Bm', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '9311342 seconds'),
  ('7736e3be-73b9-47bf-82f6-cb2d45df209e', 'b86b502c-1f62-4787-8979-047fc329f67f', 'Standard', '{title: Pájaro Piedra}
{artist: Santo Daime}
{key: Bm}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '9520926 seconds'),
  ('62d411ef-754a-411f-be1c-1e9fdf4ffc15', '60f59516-a32a-4fed-b00a-2f68c90c068e', 'Standard', '{title: Abuelo Luna}
{artist: Alonso del Río}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '10292187 seconds'),
  ('8d33c631-2aa4-47e8-a23d-8dcacd78c993', 'd3942da0-ff55-4a83-b6bb-242bfb721a22', 'Standard', '{title: Pájaro Fuego Curandero}
{artist: Nina}
{key: Bb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Bb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '10444824 seconds'),
  ('401beaf8-e876-4f51-a6ac-b489fa1147a3', '4f236aa8-e40b-4e59-8fb2-2623ecaa188d', 'Standard', '{title: Abuelita Medicina Divino}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '10593773 seconds'),
  ('6ec66bce-b190-4546-995a-c21444ed98c8', '703ac66e-663b-4e7b-a3f0-ff6e3427b389', 'Standard', '{title: Sinfonía del Floresta Ancestral}
{artist: Alain Merens}
{key: F#m}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'F#m', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '10616276 seconds'),
  ('0330d268-c66a-44f0-a8b0-6ece789c59c7', 'd94f3a36-af69-4a0b-a83d-0888eae2f8ec', 'Standard', '{title: Pájaro Sol Viejo}
{artist: Peia}
{key: E}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'E', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '10951223 seconds'),
  ('ba17aef7-bfa3-4e81-82b4-ffb6402c7886', '46c350cd-1f98-494c-ae46-5a4d9c4c365f', 'Standard', '{title: Fuerza de la Corazón}
{artist: Traditional (Camino Rojo)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '11003063 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('bb31256d-9a32-4a5e-8b82-ae9cae6e8acc', 'fc518c64-2694-4aba-8ec2-f64d576fb795', 'Standard', '{title: Prayer for the Sol}
{artist: Cari El}
{key: Bb}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Bb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '11457970 seconds'),
  ('d3f699eb-5c57-4ed6-afbb-9ec459112115', '8c955cec-dbaf-4c57-ac84-56c7107a478f', 'Standard', '{title: Danza del Jaguar}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '12046879 seconds'),
  ('a0abcdc2-71df-4a3a-a7b4-95effada300b', 'a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'Standard', '{title: Grandmother''s Danza del Agua Eterno}
{artist: Traditional and Dario Hampi Pakari}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C#m', 2, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '12319519 seconds'),
  ('f37489cf-6bc8-4594-8fa1-82028618bb8f', '96fc25d7-7572-4231-af38-cab23674b088', 'Standard', '{title: Voz del Montaña}
{artist: Shimshai}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Em', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '12341030 seconds'),
  ('262dace9-2a3b-41ab-bae8-616889cc8e40', 'd9d0b13d-d46b-4d2c-97af-0e993a6fe985', 'Standard', '{title: Espíritu de la Mar}
{artist: Ayla Schafer}
{key: G}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'G', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '12423521 seconds'),
  ('bb4f704c-193c-4cfc-b8c8-bdc2a5edb203', '65ea859b-1890-4439-808d-13fe323958a8', 'Live version', '{title: Sinfonía del Cielo Ancestral}
{ci: alternative version}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Gb', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '12968698 seconds'),
  ('31ea0040-5f65-4557-8e95-13c02c956ebf', '65ea859b-1890-4439-808d-13fe323958a8', 'Standard', '{title: Sinfonía del Cielo Ancestral}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Em', 4, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '13055098 seconds'),
  ('61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3', '8ed581ba-ac47-4562-94e5-c8503d454b58', 'Standard', '{title: Fuerza de la Corazón Cósmico}
{artist: Curawaka}
{key: Em}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Em', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '13076330 seconds'),
  ('23ecab45-38c6-4d4c-9cb8-94da61c4f2f5', 'bf1e36f3-095f-4219-aa76-ff78fa9069d8', 'Standard', '{title: Luz de la River Brillante}
{artist: Santo Daime}
{key: A}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '13080642 seconds'),
  ('a353641e-5af2-4ce0-a9e0-88716613c044', '3c778757-4d30-463b-8c17-eb79a8e67a19', 'Standard', '{title: Rezo al Montaña}
{artist: Xavier Rudd}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Em', 1, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '13269848 seconds'),
  ('43f3a7a6-4622-4870-a15c-077f5e1c01b0', 'ed8f2066-e93b-4af5-8a5a-be2d81a3423a', 'Standard', '{title: Cura de la Floresta Sagrada}
{key: Bm}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Bm', 4, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '13445987 seconds'),
  ('c7f5ae06-fc7f-44d3-a393-8aaaaf9cd731', 'dd569e48-e641-4020-b834-0cbba5c21efd', 'Standard', '{title: Cura de la Piedra}
{artist: Ayla Schafer}
{key: F}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 2, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '13499549 seconds'),
  ('f9b5184b-aa74-4434-b7c6-dbc1cbae1dbb', '61eb4eeb-01f5-4022-bc07-c9a66602a9cd', 'Live version', '{title: Hino da Vida}
{ci: alternative version}
{artist: Cari El}
{key: Dm}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'C#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '13508611 seconds'),
  ('b072da39-8e37-4728-977e-f6a29d552f13', '61eb4eeb-01f5-4022-bc07-c9a66602a9cd', 'Standard', '{title: Hino da Vida}
{artist: Cari El}
{key: Dm}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '13595011 seconds'),
  ('9bd1b7f7-7156-436b-87ab-64fdabf173f2', '284751c4-ad41-4979-b069-9f20fbebd61e', 'Standard', '{title: Danza del Luna}
{artist: Traditional (Camino Rojo)}
{key: D}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '13620116 seconds'),
  ('9933b5c6-74e0-4bf8-a005-31cca1ffabb0', '31fadf73-979e-449b-b6dc-7f971e007b3a', 'Standard', '{title: Luz de la Luna Viejo}
{artist: Shimshai}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '13705120 seconds'),
  ('ba328e7f-5941-435e-9a47-597fee784f40', '29fd8ea4-c33a-4129-bda4-5ff65a405a5d', 'Standard', '{title: Latido de la Luna}
{artist: Alain Merens and Alonso del Río / Cari El}
{key: F#m}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'F#m', 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '13761310 seconds'),
  ('fd5ce190-433d-4085-bb25-def2074980f8', '4702b82c-6acb-4dd4-a864-27625d784f56', 'Standard', '{title: Rezo al Agua}
{artist: Peia}
{key: Gb}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Gb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '13977159 seconds'),
  ('faf5235d-7fe4-483e-a28c-43d60f2af5aa', '1e86bea7-1c65-45df-b6c5-8be35e5380f8', 'Standard', '{title: Latido de la Flor Brillante}
{artist: Shimshai}
{key: A}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'A', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '14022087 seconds'),
  ('4d449eb0-1432-4549-a2c0-1ed27e1e8756', '0c13cc44-fd05-44c4-982e-9d833d7e544b', 'Standard', '{title: Camino del Mountain}
{artist: Shimshai and Traditional (Umbanda)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'G', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://youtu.be/6R7pxNzEAaM', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '14172484 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('3a51231b-e678-422c-a906-97192b80285f', '74b486a9-3f19-427d-9da6-b4dd789dca26', 'Capo version', '{title: Song of the Jaguar}
{ci: alternative version}
{artist: Xavier Rudd}
{key: Em}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '14328478 seconds'),
  ('05e45d08-bf77-4e5a-802c-cd5d507e78f1', '74b486a9-3f19-427d-9da6-b4dd789dca26', 'Standard', '{title: Song of the Jaguar}
{artist: Xavier Rudd}
{key: Em}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 1, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '14414878 seconds'),
  ('564824cf-b4b0-4e9e-bd71-4b877667ae5e', 'b83f16c5-91fc-476d-8c4b-d557eb75b54d', 'Standard', '{title: Fuerza de la Mar}
{artist: Herbert Quinteros}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '14562216 seconds'),
  ('8581ca80-dd7f-4d29-bfb7-6b9837c99e1b', '6f39a974-3da9-4d95-a462-2843f05988b9', 'Standard', '{title: Espíritu de la Lluvia Gratitud}
{artist: Nico Pérez}
{key: C}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '14878200 seconds'),
  ('3ce585cb-16cf-4277-9784-5d1a203d5081', '629f0840-e08f-4bd9-9188-2cd0a9105173', 'Standard', '{title: Abuelita Fuego Puro}
{artist: Fiona Helmer}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Am', 4, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '15906997 seconds'),
  ('6c0a9451-158e-4f71-a052-dae0fe2d84a3', 'f7d46de1-55e9-48c2-b73d-0576b9a070d4', 'Standard', '{title: Abuelo River}
{artist: Xavier Rudd}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '15923143 seconds'),
  ('f6afe2cd-9b93-4fef-8edd-06dc3dd12d6a', 'aacf3b77-5c1b-4d35-9eb2-f703b430942a', 'Standard', '{title: Voz del Corazón}
{artist: Nina}
{key: E}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'E', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '16236452 seconds'),
  ('5a4978ef-cd0c-4d67-9592-ff9adf5fe103', '4ba17fbf-778d-4dea-abbe-845b2b41a7b7', 'Standard', '{title: Latido de la Flor}
{artist: Nico Pérez}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', NULL, 2, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '16390899 seconds'),
  ('373595e8-e64e-4839-b535-bdadbc40c430', '86de1b80-32c0-4260-a387-9c94e512cfd1', 'Standard', '{title: Viento del Floresta}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '16766206 seconds'),
  ('859b2484-c6ab-4e12-a5c1-caf7a1004d86', 'fa5398a5-23ea-42b2-a8b9-529be7a8f1b9', 'Standard', '{title: Camino del Agua Verde}
{artist: Curawaka}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'E', 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '16970239 seconds'),
  ('4af5a091-26dd-42ff-955e-f0c8c773817f', '89840e8e-10ff-4c40-a2b6-286887f22f57', 'Standard', '{title: Voz del Jaguar}
{artist: Diego Palma}
[Am]Hello [G]World', NULL, 'E', 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '17041312 seconds'),
  ('066fd12a-14e3-46ff-beed-c4a27e00cf30', '867d6091-f112-46ae-aea2-097b64119b9d', 'Standard', '{title: Latido de la Mar}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '17071114 seconds'),
  ('3f1b6959-863e-4df8-8881-f6b3dccc17c6', '43e6cf49-30c6-4786-8535-f83316806269', 'Standard', '{title: Abuelo Estrella}
{artist: Diego Palma &amp; Xavier Rudd}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', NULL, 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '17660051 seconds'),
  ('6b28944c-af09-40bd-af75-ca2f32ad6b55', 'bd676058-a03c-44af-ade9-4b92cd163e04', 'Standard', '{title: Voz del Flor Brillante}
{artist: Shimshai}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '17935781 seconds'),
  ('34c04df2-0ef3-48a7-b47c-ee3f95ed1284', 'dc48e276-e871-45d3-aed1-6393db28da14', 'Standard', '{title: Latido de la Luna}
{artist: Alonso del Río}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Bm', 5, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '17950274 seconds'),
  ('03d32c88-82e9-4c70-9595-426a0316bd8c', '96577cc1-48d2-4af1-a643-71d0e134f372', 'Standard', '{title: Latido de la Selva Sagrado}
{artist: Traditional (Camino Rojo)}
{key: Dm}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'Dm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '17984663 seconds'),
  ('500abf82-eb5a-400a-86f5-d95a980cd938', '261dc66d-eed4-4832-8f03-cacf9cf93d7d', 'Standard', '{title: Llamado del Estrella}
{artist: Curawaka}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, NULL, 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '18252508 seconds'),
  ('f5ce431f-8284-483c-a38e-6e6d95fe705f', '767d6cc6-ca0d-43fe-bb0c-d6fee6cfed04', 'Standard', '{title: Hino da Águila}
{artist: Curawaka}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, NULL, 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '18335726 seconds'),
  ('7a4925a8-903b-4a47-827c-4668a5f28f55', '9b8be127-e570-4399-8ecd-80d611a86b70', 'Standard', '{title: Camino del Cóndor Viejo}
{artist: Herbert Quinteros}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, NULL, 3, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '18409521 seconds'),
  ('7853b03d-27f5-4db5-86e9-1ad840905d50', '954c6447-7a82-42a2-9c4d-1468ae47d52c', 'Standard', '{title: Canção do Bosque}
{artist: Traditional (Umbanda)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Am', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '19427277 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('186232f2-85d1-4efa-9bb4-10fc690c9886', '851e23d1-4b37-4490-91bb-0635a708f3be', 'Standard', '{title: Viento del Fuego}
{artist: Ayla Schafer}
{key: Dm}
{capo: 3}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Dm', 3, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '19608950 seconds'),
  ('fe3f3df2-3b1d-4be2-8ba0-129b42fe5251', '044e1d2e-8058-4e4e-88f0-8361473e9799', 'Standard', '{title: Llamado del Lluvia Viejo 🔥}
{key: E}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'E', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '19889564 seconds'),
  ('688cc255-dbe2-4508-8745-c930dd5c2de0', 'ce145f5d-977f-452a-9407-1904188f7c31', 'Standard', '{title: Llamado del Corazón Verde}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', NULL, 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '20030182 seconds'),
  ('5814dc63-0b88-4df2-bf7e-25eddca24a92', '8a0693b4-3a29-43f6-bd69-0dc266300aa8', 'Standard', '{title: Song of the Bosque}
{artist:   Xavier Rudd }
{key: F#m}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '20088744 seconds'),
  ('7e720c5c-3cad-42f9-8547-e3df89980fab', '96de657a-49c2-4fa7-949b-b832740d8c62', 'Standard', '{title: Latido de la Mountain Eterno}
{artist: Diego Palma}
{key: A}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'A', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '20349704 seconds'),
  ('3a9170e1-a8d1-4da3-9f96-3656ccac17a1', 'adf24cce-ca7c-4761-aa43-dfccb98ee037', 'Capo version', '{title: Prayer for the Vida Limpio}
{ci: alternative version}
{key: D}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Gb', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '20440121 seconds'),
  ('eff12b9e-6e4e-4c18-981d-afc66ef660e2', 'adf24cce-ca7c-4761-aa43-dfccb98ee037', 'Standard', '{title: Prayer for the Vida Limpio}
{key: D}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '20526521 seconds'),
  ('988f55e9-59e9-4256-9a83-68c61bc1fa6f', '6eca0a5f-516b-4e6c-91d9-429df2e0204c', 'Standard', '{title: Abuelita Flor Bendita}
{artist: Xavier Rudd}
{key: A}
{capo: 3}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 3, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '20640789 seconds'),
  ('07a73684-7af2-441c-ab56-7719909ab7b0', '1a0b0cfb-45dd-4875-8c58-79b7c59861b4', 'Standard', '{title: Fuerza de la Estrella Amor}
{key: Bb}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Bb', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '20701317 seconds'),
  ('033c093c-f1f1-45c5-bf24-125e3e8b007a', 'a388ed78-fe01-400f-9fea-6a26d1481a19', 'Live version', '{title: Rezo al Mar}
{ci: alternative version}
{artist: Nico Pérez}
{key: Bm}
{capo: 2}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '20924964 seconds'),
  ('850e5863-98ee-46e5-a244-94873f04d45a', 'a388ed78-fe01-400f-9fea-6a26d1481a19', 'Standard', '{title: Rezo al Mar}
{artist: Nico Pérez}
{key: Bm}
{capo: 2}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 2, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '21011364 seconds'),
  ('b11b6563-8430-41eb-8b89-39ba3b699890', '66beb04f-3541-40c3-89b4-dacf201d679d', 'Standard', '{title: Luz de la Lluvia Sagrado}
{artist: Fiona Helmer}
{key: A}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'A', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '21039838 seconds'),
  ('0123fc40-2abd-4ce5-9757-86810e8d3fe7', '76756b45-596e-4453-94ab-0a76a5cace20', 'Standard', '{title: Espíritu de la Colibrí Limpio}
{artist: Cari El}
{key: Gb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Gb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '21344755 seconds'),
  ('c16e8340-84b2-46e6-acaf-a4ad0d895f43', '0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'Standard', '{title: Cura de la Colibrí Sagrado}
{artist: Alonso del Río}
{key: Em}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Em', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '21352858 seconds'),
  ('7af4b94f-379c-423c-a38d-c74055ad07ef', 'e8ffbc15-fdb9-4e22-8f94-7e7b2cffeca1', 'Live version', '{title: Rezo al Pachamama Ancestral}
{ci: alternative version}
{artist: Traditional (Camino Rojo)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'G', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '21515973 seconds'),
  ('cc50bff4-6314-4c64-b3da-096330f1876e', 'e8ffbc15-fdb9-4e22-8f94-7e7b2cffeca1', 'Standard', '{title: Rezo al Pachamama Ancestral}
{artist: Traditional (Camino Rojo)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Am', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '21602373 seconds'),
  ('870f21d1-e9a9-44be-b9ad-17c2913cf546', 'ac1de735-7d9f-42e0-a578-8195fe3d159f', 'Standard', '{title: Song of the Agua Brillante}
{artist: Xavier Rudd}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Dm', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '21651981 seconds'),
  ('38b4c17e-e5e8-445c-89ef-48efae858ec4', '8a1c14ed-0eea-49e2-8fa0-c9f54ea371f4', 'Standard', '{title: Rezo al Fuego Cielo}
{artist: Alain Merens}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '21978044 seconds'),
  ('7fb78c0f-e49f-459d-b39b-7d3c1a7fc928', 'f18b2161-f506-4e48-a1c4-3796131b6c75', 'Standard', '{title: Llamado del Estrella Verde}
{artist: Danit}
{key: Gb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Gb', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '22057890 seconds'),
  ('159921ee-5a23-4067-8203-c7a8a2e05ac2', '4c38e35b-5316-440e-8ee8-fe31bbfaf66b', 'Standard', '{title: Pájaro Sol Profundo}
{artist: Cari El}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '22294404 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('ba5dba80-4337-4a3e-a484-575b818756ce', '03c9e6f3-3e65-4ad2-9f19-4d065f221101', 'Standard', '{title: Voz del Cóndor Viejo}
{artist: Ayla Nereo}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '22365533 seconds'),
  ('2b6a0ba0-4235-4049-9b64-ba37409cdac1', 'be12121c-472c-4d67-a3cb-76e5f618f937', 'Standard', '{title: Luz de la Floresta}
{artist: Traditional}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'C#m', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '22486907 seconds'),
  ('c1efad01-99f8-4f22-9160-01db61ec2f85', '83a1e2ac-6feb-4675-8a88-ac9519f92d2d', 'Standard', '{title: Espíritu de la Cóndor Bendita}
{artist: Nico Pérez}
{key: C#m}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'C#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '22706441 seconds'),
  ('fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c', '8012544f-542d-4661-aedd-d192b0c8ee6f', 'Standard', '{title: Viento del Agua}
{artist: Xavier Rudd}
{key: F#m}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 4, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '22935062 seconds'),
  ('e481e00d-c663-4b32-ae69-9becbe603114', '84ec9ef5-a4dd-479d-9b25-e623d6a8308b', 'Standard', '{title: Voz del Medicina Universal}
{artist: Traditional (Camino Rojo)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'D', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '23340627 seconds'),
  ('79b7777a-924c-416f-8257-1e1e6d412413', 'c02aa456-43d7-4b15-b0ba-3261c734bb3a', 'Standard', '{title: Ecos del Bosque Gratitud}
{artist: Ayla Nereo}
[Am]Hello [G]World', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '23469091 seconds'),
  ('f559f2e7-9fd4-44e3-b446-5a91c9df179e', '61017ba1-8755-4c8f-b78a-067d3d975231', 'Standard', '{title: Latido de la Medicina Gratitud}
{artist: Peia}
{key: A}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'A', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '23693858 seconds'),
  ('bc02b79f-aa99-499a-a4ce-be6f481607dd', '0ac65b67-6c5d-4d86-9e27-c28c35fe2cee', 'Capo version', '{title: Llamado del Pachamama}
{ci: alternative version}
{artist: Peia &amp; Traditional (Umbanda)}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '23966473 seconds'),
  ('309c59cd-cbf2-4f6e-889a-8126617e6e3d', 'd1f9080a-7edf-49aa-b217-29f93916748c', 'Standard', '{title: Luz de la Corazón}
{key: F}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'F', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '24031825 seconds'),
  ('48e7e8c8-7b1d-4138-b3a8-be6540d71cd0', '0ac65b67-6c5d-4d86-9e27-c28c35fe2cee', 'Standard', '{title: Llamado del Pachamama}
{artist: Peia &amp; Traditional (Umbanda)}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '24052873 seconds'),
  ('8318b6db-0c46-4a57-a21b-c5a5cbc06e23', '301aae74-9a97-4992-b8cf-11c99dd0230b', 'Capo version', '{title: Cura de la Vida Profundo}
{ci: alternative version}
{artist: Curawaka}
{key: Bb}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '24059160 seconds'),
  ('d021d4fa-86ce-47f9-ac5b-75df629ef96b', '301aae74-9a97-4992-b8cf-11c99dd0230b', 'Standard', '{title: Cura de la Vida Profundo}
{artist: Curawaka}
{key: Bb}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Bb', 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '24145560 seconds'),
  ('ba57c75a-142d-41b9-8563-1fe1fbfc71af', '88fb381e-a633-4f01-817c-1869b81500cb', 'Standard', '{title: Pájaro Piedra Cielo}
{artist: Cari El and Santo Daime / Traditional}
{key: E}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'E', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '24320232 seconds'),
  ('1a3766eb-e18a-47b1-b183-c0133080a328', '3bd35022-39f3-4c39-99b6-079c9ce83ca7', 'Standard', '{title: Voz del Medicina}
{artist: Fiona Helmer}
{key: Gb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Gb', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '24831574 seconds'),
  ('eaf5ec3c-5636-493e-b302-691d6ae41492', '426feece-9f63-4ef7-b248-ccee9893e136', 'Standard', '{title: Prayer for the Lluvia Curandero}
{artist: Ayla Nereo}
[Am]Hello [G]World', NULL, 'D', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '24891929 seconds'),
  ('4a7d484f-1998-452d-894d-351e17789680', 'e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'Standard', '{title: Guardián del River}
{artist: Nico Pérez / Shimshai and Curawaka}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'A', 5, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '25804691 seconds'),
  ('5e7995bf-d91c-43e2-b774-24fab07839fe', 'db1e8bac-82e2-4507-93c5-27bc838c1262', 'Standard', '{title: Voz del Piedra Viejo}
{artist: Nico Pérez & Shimshai}
{key: A}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '25968079 seconds'),
  ('ac0ae68d-02db-4074-b635-aace8a8418eb', '8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'Capo version', '{title: Voz del Cielo}
{ci: alternative version}
{artist: Traditional (Camino Rojo)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Em', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '26614394 seconds'),
  ('a90ba0a8-8a63-4584-abed-1f11de810c1e', 'a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'Capo version', '{title: Rezo al Tierra Eterno}
{ci: alternative version}
{artist: Xavier Rudd}
{key: C#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '26652064 seconds'),
  ('6665be0b-05e2-4a2e-82e8-2714f623e515', '8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'Standard', '{title: Voz del Cielo}
{artist: Traditional (Camino Rojo)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '26700794 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('9a12c919-7152-45d1-9019-187ba094196b', 'edf7dada-8608-4505-a94d-9fba03ef986e', 'Standard', '{title: Llamado del Floresta Verde}
{artist: Danit}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'E', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '26729635 seconds'),
  ('a5ba12f1-8f36-48f7-bdf4-69058c703534', 'a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'Standard', '{title: Rezo al Tierra Eterno}
{artist: Xavier Rudd}
{key: C#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '26738464 seconds'),
  ('d302cb64-dbbc-44c2-9ff8-3bb328789d0a', '81c117d9-e97c-468f-9130-257a6ac8c101', 'Standard', '{title: Latido de la Águila}
{artist: Herbert Quinteros}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Bm', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '26900467 seconds'),
  ('8d07a63a-5c18-4fa3-bf58-403b451b3bba', '7bce86d5-2764-43df-8e10-2b78263b4250', 'Standard', '{title: Viento del Piedra}
{artist: Ayla Schafer}
{key: Bb}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Bb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '27549924 seconds'),
  ('463e4507-0673-4587-b46a-469c2b7ad030', 'c325290d-157d-4de0-aa52-918858ff922d', 'Standard', '{title: Voz del Flor Sagrada}
{artist: Ayla Schafer}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '27568556 seconds'),
  ('3cfaffd3-0082-4659-8969-925898895f52', 'd151ccd8-a543-4167-b8d7-7f252b4c66a7', 'Live version', '{title: Voz del Colibrí}
{ci: alternative version}
{key: E}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '28021560 seconds'),
  ('b046af91-79cf-45b8-9adf-7ae6037d2947', 'd151ccd8-a543-4167-b8d7-7f252b4c66a7', 'Standard', '{title: Voz del Colibrí}
{key: E}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'E', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '28107960 seconds'),
  ('ceb39fd3-2272-43ea-88ef-672092b50f41', 'ca574ae0-4056-4b62-b67f-990ebec21c19', 'Standard', '{title: Espíritu de la Cóndor Ancestral}
{artist: Nico Pérez}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '28132199 seconds'),
  ('3c0d3add-193f-4a81-b1a4-5b320db59fb5', '0b268825-1f6b-41e1-9a51-0231c7378290', 'Standard', '{title: Abuelita Mountain}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, NULL, 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '28216817 seconds'),
  ('361869ad-f4bf-46ba-acf5-2e191131655f', '3cfd0b63-2ca9-495f-bb96-b1941a052336', 'Standard', '{title: Llamado del Luna}
{key: D}
{capo: 1}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'D', 1, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '28279475 seconds'),
  ('7af4d9c2-cd2d-4909-a275-a9d2887e92e8', 'baf463c0-88a1-43af-85be-b0eef0c899f1', 'Standard', '{title: Llamado del Estrella Cósmico}
{artist: Diego Palma & Xavier Rudd}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '28586575 seconds'),
  ('34179a95-a530-4f7e-95fd-ca37d99b78ac', '95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'Standard', '{title: Cura de la Corazón Puro}
{artist: Nico Pérez}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Am', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '28762828 seconds'),
  ('988bfa54-345c-4824-94a5-d0ab5b6c09e0', '310dcee1-e268-465f-ad02-80b29461eca0', 'Standard', '{title: Prayer for the Tierra Gratitud}
{key: Am}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Am', 4, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '29151274 seconds'),
  ('9091d073-e7c5-4c7b-b06c-fc9a3f641989', '0b566a00-9d39-4eca-8285-0c1a2a2cbd18', 'Standard', '{title: Hino da Jaguar Bendita}
{artist: Traditional (Camino Rojo)}
{key: E}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'E', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '29358419 seconds'),
  ('fd4ef6c7-fffc-4652-a309-89dc0fbe9321', 'a2ec9a58-f1c6-4422-a358-4f251a124c2c', 'Standard', '{title: Song of the Estrella Eterno}
{artist: Traditional (Camino Rojo)}
{key: E}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'E', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '29645684 seconds'),
  ('969aa310-f2e6-486f-81e2-a41f829c99cc', 'b9e41173-92ec-4553-875f-a0b3a4a2477c', 'Standard', '{title: Pájaro Cielo Eterno}
{artist: Fiona Helmer}
{key: Dm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Dm', 4, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '29755397 seconds'),
  ('fea006d1-b1b8-4422-9c13-b8353eda2dae', 'f7778018-26b2-4156-acd9-a790de59366f', 'Standard', '{title: Cura de la Agua}
{artist: Dario Hampi Pakari}
[Am]Hello [G]World', NULL, 'E', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '29776526 seconds'),
  ('28bcc3ca-10e2-4204-8fc8-761b1c62cf66', '0784b746-c465-453a-b50c-f1e8e7bac2fd', 'Standard', '{title: Camino del Cóndor Limpio}
[Am]Hello [G]World', NULL, 'Bb', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '30036372 seconds'),
  ('496594d9-2450-483a-a7ad-f7a61a8a6766', 'd6140b36-11ea-4550-941e-e10e1d4e1203', 'Standard', '{title: Prayer for the Mar Verde}
{artist: Nina}
[Am]Hello [G]World', NULL, 'Em', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '30180927 seconds'),
  ('20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e', 'f6c1c5fa-e12f-453c-9d3c-d26498cdcc87', 'Standard', '{title: Prayer for the Flor Brillante}
{artist: Ayla Nereo}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '30196448 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('c2165d9d-e256-47b3-9e2b-6ba26a918216', '8ff0caa9-9113-493e-8067-64797f54b8df', 'Standard', '{title: Abuelo Floresta Sagrado}
{artist: Peia}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '30204441 seconds'),
  ('3e0c4132-1300-4d20-8f34-57ba23c1b585', 'fa75185f-e22b-4439-94fa-900324f7136b', 'Standard', '{title: Hino da Pachamama}
{artist: Nico Pérez}
[Am]Hello [G]World', NULL, 'C', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '30208624 seconds'),
  ('c2603040-cc95-4721-9693-da51e037cb94', 'f7ad3da0-b6d6-475b-b453-b169d5fe63e3', 'Standard', '{title: Viento del Piedra}
{artist: Traditional}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '30283260 seconds'),
  ('ea50fe05-8709-4248-a016-3ad5f7308911', 'b807d81f-c9b2-4f36-9b98-e89303d79f0c', 'Standard', '{title: Pájaro Agua Puro}
{artist: Fiona Helmer}
{key: F}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '30719182 seconds'),
  ('f8d0e948-1d08-48e5-8c31-8eb558cd774e', '0c094272-7a6d-4968-a920-be710c114e43', 'Standard', '{title: Abuelo Mar}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'A', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '30832165 seconds'),
  ('76e829cc-a95a-4a66-86a1-15643a4ce3b0', 'f4fd0edf-8bed-4b12-b7c4-63e871c2dd38', 'Standard', '{title: Latido de la Lluvia Divino 🔥}
{artist: Traditional (Umbanda)}
{key: E}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'E', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '30844257 seconds'),
  ('8871c81d-5acc-47fa-96f3-734babe08ebc', '6291b0bd-10bb-4dd7-b668-68ec37605cc0', 'Standard', '{title: Danza del Corazón Verde}
{artist: Traditional}
{key: F#m}
{capo: 2}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '31004783 seconds'),
  ('a57a3357-5cfa-4918-a3c7-c4f9fdb3727b', 'a06d3fb9-3c63-403e-a278-ee2635fb8bba', 'Standard', '{title: Camino del Águila}
{key: A}
{capo: 5}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'A', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '31170899 seconds'),
  ('af746fbd-6560-423e-b117-c3d7e3b786e6', 'b7df7c56-0259-465c-ba6d-9ebfca53516c', 'Standard', '{title: Voz del Mar Sagrada}
{artist: Nico Pérez}
{key: Em}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'Em', 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '31215620 seconds'),
  ('c8a9e8e2-14b7-400e-aa79-89031509ed80', '0947e048-171f-4426-8685-c7b14aa6c7af', 'Standard', '{title: Voz del Bosque}
{artist: Herbert Quinteros}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '31473537 seconds'),
  ('4c8d3209-2043-4a1c-9c4a-121e639c8ae0', '2aee5d28-8fb8-4eae-abc1-7353daaf66a5', 'Standard', '{title: Voz del Floresta Universal (Sinfonía del Flor version, as sung at the long night ceremony)}
{key: A}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 4, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '31514780 seconds'),
  ('977a6e8e-55fa-4467-a1f4-228017c33fea', '95d469ca-054c-43d1-ad0d-839883f3fa83', 'Standard', '{title: Luz de la Jaguar Sagrada}
{artist: Danit}
{key: Dm}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Dm', 3, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '31627966 seconds'),
  ('252c51aa-0370-436e-9783-a122bb43e623', '809d9da3-b273-44cc-aa22-c96091ce1a90', 'Standard', '{title: Cura de la Pachamama Viejo}
{artist: Traditional (Camino Rojo)}
{key: Dm}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '31696341 seconds'),
  ('79e0a328-4b76-4873-b0f4-31624931722d', '144b319d-317c-4eb2-8321-b411f459df1e', 'Live version', '{title: Abuelita Águila}
{ci: alternative version}
{artist: Ayla Schafer}
{key: Dm}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '31831806 seconds'),
  ('1d35ee63-6b7a-4714-9826-87689af57629', '8d0848f3-b0b7-4920-a066-44c751e997de', 'Standard', '{title: Guardián del Selva Gratitud}
{artist: Shimshai}
{key: Bb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '31864036 seconds'),
  ('816fc603-58fc-4068-b904-0e99b7dd6bd9', '144b319d-317c-4eb2-8321-b411f459df1e', 'Standard', '{title: Abuelita Águila}
{artist: Ayla Schafer}
{key: Dm}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Dm', 5, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '31918206 seconds'),
  ('960977b7-955b-4165-ae27-117ec7735d77', '67f3e00f-360b-4785-9b85-349b6d5d3e4f', 'Standard', '{title: Abuelo Luna Bendita}
{artist: Diego Palma}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '32360874 seconds'),
  ('6630bdbe-f075-4067-87ef-23c43dd82cb3', 'b0fc5aad-a820-496e-afeb-f430491bad13', 'Live version', '{title: Voz del Pachamama}
{ci: alternative version}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '32481899 seconds'),
  ('60655334-ace0-4fac-b42b-9312232cef36', '79e4a500-03bf-4eae-9aff-b873d9ed33ab', 'Standard', '{title: Espíritu de la Montaña Universal 🔥}
{artist: Ayla Schafer}
{key: A}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'A', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '32548040 seconds'),
  ('9d21770c-cb76-46df-974b-cf6358aad501', 'b0fc5aad-a820-496e-afeb-f430491bad13', 'Standard', '{title: Voz del Pachamama}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'F#m', 4, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '32568299 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('b214ad5e-f8ae-497d-b760-13ad909488b3', '5b9684fb-05e8-4a3a-b148-41db33d1d82f', 'Standard', '{title: Llamado del Floresta}
{artist: ayla schafer}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '32575031 seconds'),
  ('ba7db7d5-bf7c-4cdf-a3f5-84ddff9e60b4', 'f30c1a0d-faa5-4b33-912d-9ed8bae3d580', 'Standard', '{title: Abuelita Flor Cósmico}
{artist: Shimshai}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '32807066 seconds'),
  ('49d864e8-8082-4eb2-a51d-18e42028af5f', '54730987-2550-4624-bc21-53fbb3c91762', 'Standard', '{title: Viento del Cóndor Gratitud}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'A', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '33070546 seconds'),
  ('82408671-a1aa-45c6-aba1-99e1b9fd5338', '4fcc32a1-4fac-4fbc-9cb5-747cd270d51d', 'Standard', '{title: Abuelita Vida Puro}
{artist: Traditional / Shimshai}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '33429729 seconds'),
  ('dbd88b80-5647-4610-8b6b-f8f7d0c00f51', '0d66048d-e883-4635-9c90-bd40a362911c', 'Live version', '{title: Prayer for the Vida}
{ci: alternative version}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'E', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '33449268 seconds'),
  ('187306e7-6b73-49b6-a372-25f98e43c2f7', '0d66048d-e883-4635-9c90-bd40a362911c', 'Standard', '{title: Prayer for the Vida}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '33535668 seconds'),
  ('6f6019d8-a3e0-49b3-9b67-c7a0b87dae2c', '2d0c2ad7-a5e8-4aaf-b3bb-babb5c7c8d3d', 'Standard', '{title: Ecos del Corazón Bendita}
{artist: Ayla Schafer & Diego Palma and Ayla Schafer}
{key: G}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 4, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '33537998 seconds'),
  ('07974a69-3c71-49d5-aa3d-df17f199a576', 'fc1837f8-b20d-4238-9da1-09d372c7d8b3', 'Standard', '{title: Fuerza de la Vida Amor}
{key: E}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'E', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '33596768 seconds'),
  ('8eb2318b-00a4-479a-8475-2cfd1db20ca2', 'c7166ee8-1957-4295-ba45-20e4d7c5d9a8', 'Standard', '{title: Prayer for the Selva Cielo}
{artist: Diego Palma}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '33718216 seconds'),
  ('5e2b5865-aaa8-4e69-a6bc-d756f928596e', 'a8c4002e-1b6c-43d4-8124-db2bca62abaa', 'Standard', '{title: Song of the Lluvia}
{artist: Ayla Nereo}
{key: D}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '33819589 seconds'),
  ('35f71d88-27d7-49ef-acd7-a49996cfec49', '25b6d08f-6dd7-4464-b5da-1b905f408f3d', 'Standard', '{title: Guardián del Floresta Sagrada}
{artist: Traditional}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '34007478 seconds'),
  ('a808399a-cd30-4c39-a65d-14ed87ba74bf', '9b5ca99b-1afa-43bc-bffb-328050161eb8', 'Standard', '{title: Viento del Lluvia Sagrado}
{artist: Shimshai}
{key: Gb}
{capo: 1}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Gb', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '34157793 seconds'),
  ('02743c25-91cd-44d1-a0fb-d43ccbf465e7', '077ea25b-d390-4b5c-8572-a6f400d5dd7b', 'Standard', '{title: Abuelo Mountain}
{artist: Alain Merens}
{key: Am}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '34174449 seconds'),
  ('1c3e7176-55a7-440e-a0c2-e26ecf9e7523', '2090b18a-2a4b-4f03-8bd2-d08f14c6797c', 'Standard', '{title: Fuerza de la Fuego Universal}
{artist: Alain Merens / Santo Daime &amp; Peia}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, NULL, 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '34182956 seconds'),
  ('c8a5456d-2f02-4dbf-bbe9-e9d649ed2565', '9eb9b30e-51ff-4d2a-99de-774f804ad0cf', 'Standard', '{title: Prayer for the Lluvia Curandero}
{artist: Shimshai}
{key: Bb}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Bb', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '34257274 seconds'),
  ('0fa62908-1cb8-4834-b7eb-1c77b5371b37', '4347326b-c99f-4169-a2e1-8bacef07fa31', 'Standard', '{title: Sinfonía del Piedra}
{artist: Dario Hampi Pakari and Traditional (Umbanda) and Ayla Nereo}
{key: F}
{capo: 5}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'F', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '34280757 seconds'),
  ('04134358-2867-4a22-8e14-382fe435dead', '3e0bf9d9-0e8c-4c7f-8b26-02efcc5bdead', 'Standard', '{title: Latido de la Cóndor}
{artist: Herbert Quinteros}
{key: Bb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 3, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '34488631 seconds');

-- Artist categories (25); the parent "Artists" category is created when missing
INSERT INTO public.categories (name, slug, emoji, parent_id) VALUES ('Artists', 'artists', '👤', NULL) ON CONFLICT (slug) DO NOTHING;
INSERT INTO public.categories (name, slug, emoji, parent_id)
SELECT v.name, v.slug, v.emoji, p.id FROM (VALUES
  ('Alain Merens', 'artist-alain-merens', '👤'),
  ('Alonso del Río', 'artist-alonso-del-rio', '👤'),
  ('Ayla Nereo', 'artist-ayla-nereo', '👤'),
  ('Ayla Schafer', 'artist-ayla-schafer', '👤'),
  ('Cari El', 'artist-cari-el', '👤'),
  ('Curawaka', 'artist-curawaka', '👤'),
  ('Danit', 'artist-danit', '👤'),
  ('Dario Hampi Pakari', 'artist-dario-hampi-pakari', '👤'),
  ('Diego Palma', 'artist-diego-palma', '👤'),
  ('Fiona Helmer', 'artist-fiona-helmer', '👤'),
  ('Herbert Quinteros', 'artist-herbert-quinteros', '👤'),
  ('Medicine Family', 'artist-medicine-family', '👤'),
  ('Nico Pérez', 'artist-nico-perez', '👤'),
  ('Nina', 'artist-nina', '👤'),
  ('Peia', 'artist-peia', '👤'),
  ('Santo Daime', 'artist-santo-daime', '👤'),
  ('Shimshai', 'artist-shimshai', '👤'),
  ('Test Author', 'artist-test-author', '👤'),
  ('Tester', 'artist-tester', '👤'),
  ('Traditional', 'artist-traditional', '👤'),
  ('Traditional (Camino Rojo)', 'artist-traditional-camino-rojo', '👤'),
  ('Traditional (Nahuatl)', 'artist-traditional-nahuatl', '👤'),
  ('Traditional (Spiritual)', 'artist-traditional-spiritual', '👤'),
  ('Traditional (Umbanda)', 'artist-traditional-umbanda', '👤'),
  ('Xavier Rudd', 'artist-xavier-rudd', '👤')
) AS v(name, slug, emoji), public.categories p WHERE p.slug = 'artists'
ON CONFLICT (slug) DO NOTHING;

-- Song ↔ category links by slug (746)
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('003f17bf-9f1f-48dd-96b7-d8770b8ed1d7', 'animales'),
  ('003f17bf-9f1f-48dd-96b7-d8770b8ed1d7', 'artist-herbert-quinteros'),
  ('003f17bf-9f1f-48dd-96b7-d8770b8ed1d7', 'santa-maria'),
  ('003f17bf-9f1f-48dd-96b7-d8770b8ed1d7', 'traditional'),
  ('03c9e6f3-3e65-4ad2-9f19-4d065f221101', 'artist-ayla-nereo'),
  ('03c9e6f3-3e65-4ad2-9f19-4d065f221101', 'fire'),
  ('03c9e6f3-3e65-4ad2-9f19-4d065f221101', 'italian'),
  ('03c9e6f3-3e65-4ad2-9f19-4d065f221101', 'temazcal'),
  ('044e1d2e-8058-4e4e-88f0-8361473e9799', 'fire'),
  ('044e1d2e-8058-4e4e-88f0-8361473e9799', 'peyote'),
  ('044e1d2e-8058-4e4e-88f0-8361473e9799', 'portuguese'),
  ('077ea25b-d390-4b5c-8572-a6f400d5dd7b', 'artist-alain-merens'),
  ('077ea25b-d390-4b5c-8572-a6f400d5dd7b', 'bird'),
  ('077ea25b-d390-4b5c-8572-a6f400d5dd7b', 'huni-kuin'),
  ('077ea25b-d390-4b5c-8572-a6f400d5dd7b', 'russian'),
  ('0784b746-c465-453a-b50c-f1e8e7bac2fd', 'healing-limpieza'),
  ('0784b746-c465-453a-b50c-f1e8e7bac2fd', 'italian'),
  ('0784b746-c465-453a-b50c-f1e8e7bac2fd', 'love-heart'),
  ('0947e048-171f-4426-8685-c7b14aa6c7af', 'artist-herbert-quinteros'),
  ('0947e048-171f-4426-8685-c7b14aa6c7af', 'san-pedro'),
  ('0947e048-171f-4426-8685-c7b14aa6c7af', 'vocalization'),
  ('09fcf131-53d1-4411-93d2-5c3ac161e329', 'artist-ayla-schafer'),
  ('0ac65b67-6c5d-4d86-9e27-c28c35fe2cee', 'animales'),
  ('0ac65b67-6c5d-4d86-9e27-c28c35fe2cee', 'artist-peia'),
  ('0ac65b67-6c5d-4d86-9e27-c28c35fe2cee', 'artist-traditional-umbanda'),
  ('0ac65b67-6c5d-4d86-9e27-c28c35fe2cee', 'lithuanian'),
  ('0b268825-1f6b-41e1-9a51-0231c7378290', 'gratitude'),
  ('0b268825-1f6b-41e1-9a51-0231c7378290', 'icaros'),
  ('0b268825-1f6b-41e1-9a51-0231c7378290', 'mountain'),
  ('0b268825-1f6b-41e1-9a51-0231c7378290', 'nahuatl'),
  ('0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'artist-alonso-del-rio'),
  ('0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'earth'),
  ('0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'icaros'),
  ('0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'lakota'),
  ('0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'temazcal'),
  ('0b49c24b-6765-433c-bcde-3b97f0a8c0f3', 'vocalization'),
  ('0b566a00-9d39-4eca-8285-0c1a2a2cbd18', 'artist-traditional-camino-rojo'),
  ('0b566a00-9d39-4eca-8285-0c1a2a2cbd18', 'german'),
  ('0b566a00-9d39-4eca-8285-0c1a2a2cbd18', 'moon'),
  ('0b566a00-9d39-4eca-8285-0c1a2a2cbd18', 'peyote'),
  ('0c094272-7a6d-4968-a920-be710c114e43', 'earth'),
  ('0c094272-7a6d-4968-a920-be710c114e43', 'peyote'),
  ('0c13cc44-fd05-44c4-982e-9d833d7e544b', 'artist-shimshai'),
  ('0c13cc44-fd05-44c4-982e-9d833d7e544b', 'artist-traditional-umbanda'),
  ('0c13cc44-fd05-44c4-982e-9d833d7e544b', 'santo-daime'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'artist-ayla-nereo'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'artist-cari-el'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'artist-danit'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'artist-shimshai'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'english'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'love-heart'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'water'),
  ('0c4a6b51-c00b-43bc-9633-25b54204d7cb', 'women'),
  ('0d66048d-e883-4635-9c90-bd40a362911c', 'belarusian'),
  ('0d66048d-e883-4635-9c90-bd40a362911c', 'italian'),
  ('0d66048d-e883-4635-9c90-bd40a362911c', 'love-heart'),
  ('0d66048d-e883-4635-9c90-bd40a362911c', 'rape'),
  ('0dd49b2d-940d-4042-b571-6b0d033f87b9', 'artist-ayla-nereo'),
  ('0dd49b2d-940d-4042-b571-6b0d033f87b9', 'mountain'),
  ('0dd49b2d-940d-4042-b571-6b0d033f87b9', 'vocalization'),
  ('12ba6ce4-309a-4962-98af-fa3fc470b3a0', 'artist-traditional'),
  ('12ba6ce4-309a-4962-98af-fa3fc470b3a0', 'plegarias'),
  ('12dfd9cf-28c1-4d10-89ff-adf49b9242fd', 'artist-traditional-camino-rojo'),
  ('12dfd9cf-28c1-4d10-89ff-adf49b9242fd', 'plegarias'),
  ('12dfd9cf-28c1-4d10-89ff-adf49b9242fd', 'rape'),
  ('12dfd9cf-28c1-4d10-89ff-adf49b9242fd', 'santa-maria'),
  ('12dfd9cf-28c1-4d10-89ff-adf49b9242fd', 'tobacco'),
  ('135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'artist-danit'),
  ('135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'bird'),
  ('135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'plegarias'),
  ('135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'sacred-pipe'),
  ('135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'vocalization'),
  ('135b8c09-7c8e-4fd6-bf9a-733047ef6c0d', 'women'),
  ('144b319d-317c-4eb2-8321-b411f459df1e', 'artist-ayla-schafer'),
  ('18a17635-b610-482b-9a73-012815604744', 'artist-diego-palma'),
  ('18a17635-b610-482b-9a73-012815604744', 'english'),
  ('18a17635-b610-482b-9a73-012815604744', 'selva'),
  ('18a17635-b610-482b-9a73-012815604744', 'vocalization'),
  ('1a0b0cfb-45dd-4875-8c58-79b7c59861b4', 'icaros'),
  ('1a0b0cfb-45dd-4875-8c58-79b7c59861b4', 'moon'),
  ('1a0b0cfb-45dd-4875-8c58-79b7c59861b4', 'spanish'),
  ('1e86bea7-1c65-45df-b6c5-8be35e5380f8', 'artist-shimshai'),
  ('1e86bea7-1c65-45df-b6c5-8be35e5380f8', 'ayahuasca'),
  ('1e86bea7-1c65-45df-b6c5-8be35e5380f8', 'mountain'),
  ('1e86bea7-1c65-45df-b6c5-8be35e5380f8', 'temazcal'),
  ('2090b18a-2a4b-4f03-8bd2-d08f14c6797c', 'artist-alain-merens'),
  ('2090b18a-2a4b-4f03-8bd2-d08f14c6797c', 'artist-peia'),
  ('2090b18a-2a4b-4f03-8bd2-d08f14c6797c', 'artist-santo-daime'),
  ('24dc5b31-d81b-4b76-8c11-30638d879d78', 'artist-ayla-schafer'),
  ('24dc5b31-d81b-4b76-8c11-30638d879d78', 'croatian'),
  ('24dc5b31-d81b-4b76-8c11-30638d879d78', 'lakota'),
  ('24dc5b31-d81b-4b76-8c11-30638d879d78', 'selva'),
  ('25b6d08f-6dd7-4464-b5da-1b905f408f3d', 'animales'),
  ('25b6d08f-6dd7-4464-b5da-1b905f408f3d', 'artist-traditional'),
  ('25b6d08f-6dd7-4464-b5da-1b905f408f3d', 'huni-kuin'),
  ('25b6d08f-6dd7-4464-b5da-1b905f408f3d', 'santo-daime'),
  ('261dc66d-eed4-4832-8f03-cacf9cf93d7d', 'artist-curawaka'),
  ('261dc66d-eed4-4832-8f03-cacf9cf93d7d', 'fire'),
  ('261dc66d-eed4-4832-8f03-cacf9cf93d7d', 'mountain'),
  ('261dc66d-eed4-4832-8f03-cacf9cf93d7d', 'peyote')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('26ed4a25-4cda-45c0-82ff-75e3995ced7c', 'artist-tester'),
  ('284751c4-ad41-4979-b069-9f20fbebd61e', 'artist-traditional-camino-rojo'),
  ('284751c4-ad41-4979-b069-9f20fbebd61e', 'bird'),
  ('284751c4-ad41-4979-b069-9f20fbebd61e', 'selva'),
  ('284751c4-ad41-4979-b069-9f20fbebd61e', 'temazcal'),
  ('29926088-3f56-4312-87a7-8f4efe6e4766', 'air'),
  ('29926088-3f56-4312-87a7-8f4efe6e4766', 'artist-shimshai'),
  ('29926088-3f56-4312-87a7-8f4efe6e4766', 'earth'),
  ('29926088-3f56-4312-87a7-8f4efe6e4766', 'gratitude'),
  ('29926088-3f56-4312-87a7-8f4efe6e4766', 'nahuatl'),
  ('29fd8ea4-c33a-4129-bda4-5ff65a405a5d', 'artist-alain-merens'),
  ('29fd8ea4-c33a-4129-bda4-5ff65a405a5d', 'artist-alonso-del-rio'),
  ('29fd8ea4-c33a-4129-bda4-5ff65a405a5d', 'artist-cari-el'),
  ('29fd8ea4-c33a-4129-bda4-5ff65a405a5d', 'healing-limpieza'),
  ('29fd8ea4-c33a-4129-bda4-5ff65a405a5d', 'italian'),
  ('2a4dd4e7-19e7-4711-9c99-2f179f69f694', 'artist-nico-perez'),
  ('2a4dd4e7-19e7-4711-9c99-2f179f69f694', 'mountain'),
  ('2a4dd4e7-19e7-4711-9c99-2f179f69f694', 'protection'),
  ('2a4dd4e7-19e7-4711-9c99-2f179f69f694', 'traditional'),
  ('2a551723-7f78-49b8-8c9f-ca1f2eb9a847', 'artist-traditional-umbanda'),
  ('2a551723-7f78-49b8-8c9f-ca1f2eb9a847', 'belarusian'),
  ('2a551723-7f78-49b8-8c9f-ca1f2eb9a847', 'huni-kuin'),
  ('2a551723-7f78-49b8-8c9f-ca1f2eb9a847', 'moon'),
  ('2a551723-7f78-49b8-8c9f-ca1f2eb9a847', 'temazcal'),
  ('2aee5d28-8fb8-4eae-abc1-7353daaf66a5', 'love-heart'),
  ('2aee5d28-8fb8-4eae-abc1-7353daaf66a5', 'sun'),
  ('2aee5d28-8fb8-4eae-abc1-7353daaf66a5', 'women'),
  ('2d0c2ad7-a5e8-4aaf-b3bb-babb5c7c8d3d', 'air'),
  ('2d0c2ad7-a5e8-4aaf-b3bb-babb5c7c8d3d', 'artist-ayla-schafer'),
  ('2d0c2ad7-a5e8-4aaf-b3bb-babb5c7c8d3d', 'artist-diego-palma'),
  ('2d0c2ad7-a5e8-4aaf-b3bb-babb5c7c8d3d', 'peyote'),
  ('301aae74-9a97-4992-b8cf-11c99dd0230b', 'air'),
  ('301aae74-9a97-4992-b8cf-11c99dd0230b', 'artist-curawaka'),
  ('301aae74-9a97-4992-b8cf-11c99dd0230b', 'belarusian'),
  ('301aae74-9a97-4992-b8cf-11c99dd0230b', 'quechua-kichwa'),
  ('310dcee1-e268-465f-ad02-80b29461eca0', 'nahuatl'),
  ('310dcee1-e268-465f-ad02-80b29461eca0', 'sun'),
  ('310dcee1-e268-465f-ad02-80b29461eca0', 'traditional'),
  ('31fadf73-979e-449b-b6dc-7f971e007b3a', 'artist-shimshai'),
  ('31fadf73-979e-449b-b6dc-7f971e007b3a', 'sun'),
  ('31fadf73-979e-449b-b6dc-7f971e007b3a', 'temazcal'),
  ('32eb8fc9-e55a-47ac-a386-dfae43858698', 'artist-ayla-schafer'),
  ('32eb8fc9-e55a-47ac-a386-dfae43858698', 'lithuanian'),
  ('32eb8fc9-e55a-47ac-a386-dfae43858698', 'moon'),
  ('3712fcf8-6abc-440c-a438-4d535704fec5', 'artist-traditional'),
  ('3712fcf8-6abc-440c-a438-4d535704fec5', 'portuguese'),
  ('3712fcf8-6abc-440c-a438-4d535704fec5', 'santa-maria'),
  ('385848fc-5c29-4466-bc25-ebe7af50468d', 'artist-alonso-del-rio'),
  ('385848fc-5c29-4466-bc25-ebe7af50468d', 'croatian'),
  ('385848fc-5c29-4466-bc25-ebe7af50468d', 'fire'),
  ('385848fc-5c29-4466-bc25-ebe7af50468d', 'temazcal'),
  ('3a8f3ab0-3fac-4498-befb-13c1a25cdec9', 'animales'),
  ('3a8f3ab0-3fac-4498-befb-13c1a25cdec9', 'lakota'),
  ('3a8f3ab0-3fac-4498-befb-13c1a25cdec9', 'women'),
  ('3b87cad9-f035-44fe-9f5e-3b4757c466e4', 'artist-shimshai'),
  ('3b87cad9-f035-44fe-9f5e-3b4757c466e4', 'artist-traditional'),
  ('3b87cad9-f035-44fe-9f5e-3b4757c466e4', 'artist-traditional-camino-rojo'),
  ('3b87cad9-f035-44fe-9f5e-3b4757c466e4', 'german'),
  ('3b87cad9-f035-44fe-9f5e-3b4757c466e4', 'tobacco'),
  ('3bd35022-39f3-4c39-99b6-079c9ce83ca7', 'artist-fiona-helmer'),
  ('3bd35022-39f3-4c39-99b6-079c9ce83ca7', 'lithuanian'),
  ('3bd35022-39f3-4c39-99b6-079c9ce83ca7', 'russian'),
  ('3bd35022-39f3-4c39-99b6-079c9ce83ca7', 'santa-maria'),
  ('3c778757-4d30-463b-8c17-eb79a8e67a19', 'artist-xavier-rudd'),
  ('3c778757-4d30-463b-8c17-eb79a8e67a19', 'ayahuasca'),
  ('3c778757-4d30-463b-8c17-eb79a8e67a19', 'portuguese'),
  ('3cda0c3b-365d-4724-9b41-f2413cbd6934', 'artist-alain-merens'),
  ('3cda0c3b-365d-4724-9b41-f2413cbd6934', 'artist-shimshai'),
  ('3cda0c3b-365d-4724-9b41-f2413cbd6934', 'rape'),
  ('3cda0c3b-365d-4724-9b41-f2413cbd6934', 'san-pedro'),
  ('3cfd0b63-2ca9-495f-bb96-b1941a052336', 'german'),
  ('3cfd0b63-2ca9-495f-bb96-b1941a052336', 'love-heart'),
  ('3cfd0b63-2ca9-495f-bb96-b1941a052336', 'santo-daime'),
  ('3cfd0b63-2ca9-495f-bb96-b1941a052336', 'spanish'),
  ('3e0bf9d9-0e8c-4c7f-8b26-02efcc5bdead', 'artist-herbert-quinteros'),
  ('3e0bf9d9-0e8c-4c7f-8b26-02efcc5bdead', 'belarusian'),
  ('3e0bf9d9-0e8c-4c7f-8b26-02efcc5bdead', 'bird'),
  ('3e0bf9d9-0e8c-4c7f-8b26-02efcc5bdead', 'spanish'),
  ('3e0bf9d9-0e8c-4c7f-8b26-02efcc5bdead', 'women'),
  ('409d93d8-99b6-4c39-8927-a1fadfe5f26d', 'belarusian'),
  ('409d93d8-99b6-4c39-8927-a1fadfe5f26d', 'healing-limpieza'),
  ('409d93d8-99b6-4c39-8927-a1fadfe5f26d', 'lithuanian'),
  ('409d93d8-99b6-4c39-8927-a1fadfe5f26d', 'spanish'),
  ('426feece-9f63-4ef7-b248-ccee9893e136', 'artist-ayla-nereo'),
  ('426feece-9f63-4ef7-b248-ccee9893e136', 'traditional'),
  ('4347326b-c99f-4169-a2e1-8bacef07fa31', 'artist-ayla-nereo'),
  ('4347326b-c99f-4169-a2e1-8bacef07fa31', 'artist-dario-hampi-pakari'),
  ('4347326b-c99f-4169-a2e1-8bacef07fa31', 'artist-traditional-umbanda'),
  ('4347326b-c99f-4169-a2e1-8bacef07fa31', 'german'),
  ('4347326b-c99f-4169-a2e1-8bacef07fa31', 'santa-maria'),
  ('43e6cf49-30c6-4786-8535-f83316806269', 'artist-diego-palma'),
  ('43e6cf49-30c6-4786-8535-f83316806269', 'artist-xavier-rudd'),
  ('43e6cf49-30c6-4786-8535-f83316806269', 'huni-kuin'),
  ('43e6cf49-30c6-4786-8535-f83316806269', 'lithuanian'),
  ('43e6cf49-30c6-4786-8535-f83316806269', 'selva'),
  ('43e6cf49-30c6-4786-8535-f83316806269', 'spanish'),
  ('46c350cd-1f98-494c-ae46-5a4d9c4c365f', 'artist-traditional-camino-rojo'),
  ('46c350cd-1f98-494c-ae46-5a4d9c4c365f', 'healing-limpieza'),
  ('46c350cd-1f98-494c-ae46-5a4d9c4c365f', 'water'),
  ('4702b82c-6acb-4dd4-a864-27625d784f56', 'artist-peia')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('4702b82c-6acb-4dd4-a864-27625d784f56', 'ayahuasca'),
  ('4702b82c-6acb-4dd4-a864-27625d784f56', 'belarusian'),
  ('4702b82c-6acb-4dd4-a864-27625d784f56', 'gratitude'),
  ('4702b82c-6acb-4dd4-a864-27625d784f56', 'quechua-kichwa'),
  ('4868a026-65f2-4603-9899-fc38f0726916', 'ayahuasca'),
  ('4868a026-65f2-4603-9899-fc38f0726916', 'lakota'),
  ('4868a026-65f2-4603-9899-fc38f0726916', 'sacred-pipe'),
  ('4868a026-65f2-4603-9899-fc38f0726916', 'sun'),
  ('49e1c33d-373d-4b05-96ed-ae11fc5a2a0c', 'spanish'),
  ('4b60dba6-1dc6-4ab7-a009-f6bec29cf738', 'artist-traditional'),
  ('4b60dba6-1dc6-4ab7-a009-f6bec29cf738', 'earth'),
  ('4b60dba6-1dc6-4ab7-a009-f6bec29cf738', 'english'),
  ('4ba17fbf-778d-4dea-abbe-845b2b41a7b7', 'artist-nico-perez'),
  ('4ba17fbf-778d-4dea-abbe-845b2b41a7b7', 'bird'),
  ('4ba17fbf-778d-4dea-abbe-845b2b41a7b7', 'santa-maria'),
  ('4c38e35b-5316-440e-8ee8-fe31bbfaf66b', 'animales'),
  ('4c38e35b-5316-440e-8ee8-fe31bbfaf66b', 'artist-cari-el'),
  ('4c38e35b-5316-440e-8ee8-fe31bbfaf66b', 'earth'),
  ('4c38e35b-5316-440e-8ee8-fe31bbfaf66b', 'gratitude'),
  ('4c38e35b-5316-440e-8ee8-fe31bbfaf66b', 'healing-limpieza'),
  ('4f236aa8-e40b-4e59-8fb2-2623ecaa188d', 'german'),
  ('4f236aa8-e40b-4e59-8fb2-2623ecaa188d', 'nahuatl'),
  ('4f236aa8-e40b-4e59-8fb2-2623ecaa188d', 'san-pedro'),
  ('4fcc32a1-4fac-4fbc-9cb5-747cd270d51d', 'artist-shimshai'),
  ('4fcc32a1-4fac-4fbc-9cb5-747cd270d51d', 'artist-traditional'),
  ('4fcc32a1-4fac-4fbc-9cb5-747cd270d51d', 'fire'),
  ('4fcc32a1-4fac-4fbc-9cb5-747cd270d51d', 'santa-maria'),
  ('4fcc32a1-4fac-4fbc-9cb5-747cd270d51d', 'vocalization'),
  ('50dac610-dcd1-4cd4-b99d-f597ae0f261b', 'love-heart'),
  ('50dac610-dcd1-4cd4-b99d-f597ae0f261b', 'nahuatl'),
  ('50dac610-dcd1-4cd4-b99d-f597ae0f261b', 'umbanda'),
  ('542259af-72ae-4628-8b05-854e1d71e85a', 'artist-traditional'),
  ('542259af-72ae-4628-8b05-854e1d71e85a', 'plantas'),
  ('542259af-72ae-4628-8b05-854e1d71e85a', 'spanish'),
  ('542259af-72ae-4628-8b05-854e1d71e85a', 'temazcal'),
  ('542259af-72ae-4628-8b05-854e1d71e85a', 'water'),
  ('5424ef8e-16cf-455f-9476-5579c6c138a6', 'artist-traditional-spiritual'),
  ('5424ef8e-16cf-455f-9476-5579c6c138a6', 'english'),
  ('5424ef8e-16cf-455f-9476-5579c6c138a6', 'traditional'),
  ('5424ef8e-16cf-455f-9476-5579c6c138a6', 'water'),
  ('54730987-2550-4624-bc21-53fbb3c91762', 'plegarias'),
  ('54730987-2550-4624-bc21-53fbb3c91762', 'portuguese'),
  ('54730987-2550-4624-bc21-53fbb3c91762', 'sacred-pipe'),
  ('54730987-2550-4624-bc21-53fbb3c91762', 'sun'),
  ('56fb01d0-b60c-45f7-9cc7-2820c315ab45', 'artist-nina'),
  ('56fb01d0-b60c-45f7-9cc7-2820c315ab45', 'gratitude'),
  ('56fb01d0-b60c-45f7-9cc7-2820c315ab45', 'russian'),
  ('5b9684fb-05e8-4a3a-b148-41db33d1d82f', 'artist-ayla-schafer'),
  ('5b9684fb-05e8-4a3a-b148-41db33d1d82f', 'huni-kuin'),
  ('5b9684fb-05e8-4a3a-b148-41db33d1d82f', 'portuguese'),
  ('5b9684fb-05e8-4a3a-b148-41db33d1d82f', 'protection'),
  ('5b9684fb-05e8-4a3a-b148-41db33d1d82f', 'rape'),
  ('5d894c26-6998-4a00-abef-1c8ae4903b1f', 'artist-shimshai'),
  ('5d894c26-6998-4a00-abef-1c8ae4903b1f', 'earth'),
  ('5d894c26-6998-4a00-abef-1c8ae4903b1f', 'english'),
  ('5d894c26-6998-4a00-abef-1c8ae4903b1f', 'love-heart'),
  ('60f59516-a32a-4fed-b00a-2f68c90c068e', 'artist-alonso-del-rio'),
  ('60f59516-a32a-4fed-b00a-2f68c90c068e', 'nahuatl'),
  ('60f59516-a32a-4fed-b00a-2f68c90c068e', 'protection'),
  ('60f59516-a32a-4fed-b00a-2f68c90c068e', 'sacred-pipe'),
  ('60f59516-a32a-4fed-b00a-2f68c90c068e', 'spanish'),
  ('61017ba1-8755-4c8f-b78a-067d3d975231', 'air'),
  ('61017ba1-8755-4c8f-b78a-067d3d975231', 'artist-peia'),
  ('61017ba1-8755-4c8f-b78a-067d3d975231', 'vocalization'),
  ('61eb4eeb-01f5-4022-bc07-c9a66602a9cd', 'artist-cari-el'),
  ('61eb4eeb-01f5-4022-bc07-c9a66602a9cd', 'huni-kuin'),
  ('61eb4eeb-01f5-4022-bc07-c9a66602a9cd', 'icaros'),
  ('6291b0bd-10bb-4dd7-b668-68ec37605cc0', 'artist-traditional'),
  ('6291b0bd-10bb-4dd7-b668-68ec37605cc0', 'fire'),
  ('6291b0bd-10bb-4dd7-b668-68ec37605cc0', 'selva'),
  ('629f0840-e08f-4bd9-9188-2cd0a9105173', 'artist-fiona-helmer'),
  ('629f0840-e08f-4bd9-9188-2cd0a9105173', 'quechua-kichwa'),
  ('629f0840-e08f-4bd9-9188-2cd0a9105173', 'san-pedro'),
  ('629f0840-e08f-4bd9-9188-2cd0a9105173', 'santo-daime'),
  ('638bd7bb-9d6b-49f7-932b-b3e64aad84f9', 'artist-danit'),
  ('638bd7bb-9d6b-49f7-932b-b3e64aad84f9', 'spanish'),
  ('638bd7bb-9d6b-49f7-932b-b3e64aad84f9', 'water'),
  ('65ea859b-1890-4439-808d-13fe323958a8', 'huni-kuin'),
  ('65ea859b-1890-4439-808d-13fe323958a8', 'nahuatl'),
  ('65ea859b-1890-4439-808d-13fe323958a8', 'plantas'),
  ('65ea859b-1890-4439-808d-13fe323958a8', 'santo-daime'),
  ('66beb04f-3541-40c3-89b4-dacf201d679d', 'artist-fiona-helmer'),
  ('66beb04f-3541-40c3-89b4-dacf201d679d', 'russian'),
  ('67f3e00f-360b-4785-9b85-349b6d5d3e4f', 'artist-diego-palma'),
  ('67f3e00f-360b-4785-9b85-349b6d5d3e4f', 'healing-limpieza'),
  ('67f3e00f-360b-4785-9b85-349b6d5d3e4f', 'nahuatl'),
  ('67f3e00f-360b-4785-9b85-349b6d5d3e4f', 'peyote'),
  ('69200177-3458-46d9-af14-1ee385af572e', 'icaros'),
  ('69200177-3458-46d9-af14-1ee385af572e', 'protection'),
  ('6d0e3927-41a5-4b1a-9870-46b982ccf10c', 'artist-ayla-nereo'),
  ('6d0e3927-41a5-4b1a-9870-46b982ccf10c', 'earth'),
  ('6d0e3927-41a5-4b1a-9870-46b982ccf10c', 'huni-kuin'),
  ('6d0e3927-41a5-4b1a-9870-46b982ccf10c', 'tobacco'),
  ('6eca0a5f-516b-4e6c-91d9-429df2e0204c', 'artist-xavier-rudd'),
  ('6eca0a5f-516b-4e6c-91d9-429df2e0204c', 'huni-kuin'),
  ('6eca0a5f-516b-4e6c-91d9-429df2e0204c', 'traditional'),
  ('6f39a974-3da9-4d95-a462-2843f05988b9', 'artist-nico-perez'),
  ('6f39a974-3da9-4d95-a462-2843f05988b9', 'plegarias'),
  ('703ac66e-663b-4e7b-a3f0-ff6e3427b389', 'artist-alain-merens'),
  ('703ac66e-663b-4e7b-a3f0-ff6e3427b389', 'rape')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('703ac66e-663b-4e7b-a3f0-ff6e3427b389', 'sacred-pipe'),
  ('74b486a9-3f19-427d-9da6-b4dd789dca26', 'artist-xavier-rudd'),
  ('74b486a9-3f19-427d-9da6-b4dd789dca26', 'traditional'),
  ('76756b45-596e-4453-94ab-0a76a5cace20', 'artist-cari-el'),
  ('76756b45-596e-4453-94ab-0a76a5cace20', 'english'),
  ('767d6cc6-ca0d-43fe-bb0c-d6fee6cfed04', 'artist-curawaka'),
  ('767d6cc6-ca0d-43fe-bb0c-d6fee6cfed04', 'german'),
  ('767d6cc6-ca0d-43fe-bb0c-d6fee6cfed04', 'portuguese'),
  ('767d6cc6-ca0d-43fe-bb0c-d6fee6cfed04', 'russian'),
  ('79e4a500-03bf-4eae-9aff-b873d9ed33ab', 'animales'),
  ('79e4a500-03bf-4eae-9aff-b873d9ed33ab', 'artist-ayla-schafer'),
  ('79e4a500-03bf-4eae-9aff-b873d9ed33ab', 'earth'),
  ('79e4a500-03bf-4eae-9aff-b873d9ed33ab', 'sun'),
  ('7a1295da-fa6c-4c26-8a41-ced5fca739f9', 'animales'),
  ('7a1295da-fa6c-4c26-8a41-ced5fca739f9', 'artist-nico-perez'),
  ('7a1295da-fa6c-4c26-8a41-ced5fca739f9', 'ayahuasca'),
  ('7a1295da-fa6c-4c26-8a41-ced5fca739f9', 'croatian'),
  ('7a1295da-fa6c-4c26-8a41-ced5fca739f9', 'icaros'),
  ('7bce86d5-2764-43df-8e10-2b78263b4250', 'artist-ayla-schafer'),
  ('7f682fa0-c134-4eed-b3c4-22d630ed992d', 'air'),
  ('7f682fa0-c134-4eed-b3c4-22d630ed992d', 'artist-xavier-rudd'),
  ('7f682fa0-c134-4eed-b3c4-22d630ed992d', 'plantas'),
  ('7f682fa0-c134-4eed-b3c4-22d630ed992d', 'quechua-kichwa'),
  ('8012544f-542d-4661-aedd-d192b0c8ee6f', 'artist-xavier-rudd'),
  ('8012544f-542d-4661-aedd-d192b0c8ee6f', 'opening-closing'),
  ('8012544f-542d-4661-aedd-d192b0c8ee6f', 'temazcal'),
  ('809d9da3-b273-44cc-aa22-c96091ce1a90', 'artist-traditional-camino-rojo'),
  ('809d9da3-b273-44cc-aa22-c96091ce1a90', 'earth'),
  ('809d9da3-b273-44cc-aa22-c96091ce1a90', 'love-heart'),
  ('809d9da3-b273-44cc-aa22-c96091ce1a90', 'peyote'),
  ('81c117d9-e97c-468f-9130-257a6ac8c101', 'artist-herbert-quinteros'),
  ('81c117d9-e97c-468f-9130-257a6ac8c101', 'belarusian'),
  ('81c117d9-e97c-468f-9130-257a6ac8c101', 'bird'),
  ('83a1e2ac-6feb-4675-8a88-ac9519f92d2d', 'air'),
  ('83a1e2ac-6feb-4675-8a88-ac9519f92d2d', 'artist-nico-perez'),
  ('83a1e2ac-6feb-4675-8a88-ac9519f92d2d', 'moon'),
  ('83a1e2ac-6feb-4675-8a88-ac9519f92d2d', 'santa-maria'),
  ('84ec9ef5-a4dd-479d-9b25-e623d6a8308b', 'artist-traditional-camino-rojo'),
  ('84ec9ef5-a4dd-479d-9b25-e623d6a8308b', 'love-heart'),
  ('84ec9ef5-a4dd-479d-9b25-e623d6a8308b', 'santo-daime'),
  ('851e23d1-4b37-4490-91bb-0635a708f3be', 'air'),
  ('851e23d1-4b37-4490-91bb-0635a708f3be', 'artist-ayla-schafer'),
  ('851e23d1-4b37-4490-91bb-0635a708f3be', 'croatian'),
  ('851e23d1-4b37-4490-91bb-0635a708f3be', 'plantas'),
  ('86226484-e557-4270-953d-a525050afee7', 'artist-fiona-helmer'),
  ('86226484-e557-4270-953d-a525050afee7', 'artist-nico-perez'),
  ('86226484-e557-4270-953d-a525050afee7', 'italian'),
  ('86226484-e557-4270-953d-a525050afee7', 'love-heart'),
  ('867d6091-f112-46ae-aea2-097b64119b9d', 'fire'),
  ('867d6091-f112-46ae-aea2-097b64119b9d', 'russian'),
  ('867d6091-f112-46ae-aea2-097b64119b9d', 'water'),
  ('86de1b80-32c0-4260-a387-9c94e512cfd1', 'lakota'),
  ('86de1b80-32c0-4260-a387-9c94e512cfd1', 'plantas'),
  ('86de1b80-32c0-4260-a387-9c94e512cfd1', 'portuguese'),
  ('8899b61d-5473-4d6f-a9e5-756f71aa28c8', 'artist-santo-daime'),
  ('8899b61d-5473-4d6f-a9e5-756f71aa28c8', 'plegarias'),
  ('8899b61d-5473-4d6f-a9e5-756f71aa28c8', 'portuguese'),
  ('8899b61d-5473-4d6f-a9e5-756f71aa28c8', 'santo-daime'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'artist-cari-el'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'artist-santo-daime'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'artist-traditional'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'icaros'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'nahuatl'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'spanish'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'tobacco'),
  ('88fb381e-a633-4f01-817c-1869b81500cb', 'umbanda'),
  ('89840e8e-10ff-4c40-a2b6-286887f22f57', 'artist-diego-palma'),
  ('89840e8e-10ff-4c40-a2b6-286887f22f57', 'healing-limpieza'),
  ('89840e8e-10ff-4c40-a2b6-286887f22f57', 'italian'),
  ('89840e8e-10ff-4c40-a2b6-286887f22f57', 'love-heart'),
  ('8a0693b4-3a29-43f6-bd69-0dc266300aa8', 'artist-xavier-rudd'),
  ('8a0693b4-3a29-43f6-bd69-0dc266300aa8', 'traditional'),
  ('8a0693b4-3a29-43f6-bd69-0dc266300aa8', 'vocalization'),
  ('8a1c14ed-0eea-49e2-8fa0-c9f54ea371f4', 'artist-alain-merens'),
  ('8a1c14ed-0eea-49e2-8fa0-c9f54ea371f4', 'icaros'),
  ('8a1c14ed-0eea-49e2-8fa0-c9f54ea371f4', 'protection'),
  ('8a1c14ed-0eea-49e2-8fa0-c9f54ea371f4', 'spanish'),
  ('8c955cec-dbaf-4c57-ac84-56c7107a478f', 'earth'),
  ('8d0848f3-b0b7-4920-a066-44c751e997de', 'artist-shimshai'),
  ('8d0848f3-b0b7-4920-a066-44c751e997de', 'lakota'),
  ('8d0848f3-b0b7-4920-a066-44c751e997de', 'women'),
  ('8ed581ba-ac47-4562-94e5-c8503d454b58', 'air'),
  ('8ed581ba-ac47-4562-94e5-c8503d454b58', 'artist-curawaka'),
  ('8ed581ba-ac47-4562-94e5-c8503d454b58', 'santa-maria'),
  ('8ed581ba-ac47-4562-94e5-c8503d454b58', 'spanish'),
  ('8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'artist-traditional-camino-rojo'),
  ('8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'fire'),
  ('8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'plegarias'),
  ('8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'san-pedro'),
  ('8f9e9248-0cd3-4ce9-bcd7-483261daba84', 'santa-maria'),
  ('8ff0caa9-9113-493e-8067-64797f54b8df', 'air'),
  ('8ff0caa9-9113-493e-8067-64797f54b8df', 'artist-peia'),
  ('8ff0caa9-9113-493e-8067-64797f54b8df', 'bird'),
  ('8ff0caa9-9113-493e-8067-64797f54b8df', 'earth'),
  ('8ff0caa9-9113-493e-8067-64797f54b8df', 'moon'),
  ('8ff0caa9-9113-493e-8067-64797f54b8df', 'santo-daime'),
  ('933df6b4-ee54-4ffa-881e-a5aadfac3c39', 'artist-nico-perez'),
  ('933df6b4-ee54-4ffa-881e-a5aadfac3c39', 'croatian'),
  ('933df6b4-ee54-4ffa-881e-a5aadfac3c39', 'plantas'),
  ('933df6b4-ee54-4ffa-881e-a5aadfac3c39', 'portuguese')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('933df6b4-ee54-4ffa-881e-a5aadfac3c39', 'protection'),
  ('954c6447-7a82-42a2-9c4d-1468ae47d52c', 'artist-traditional-umbanda'),
  ('954c6447-7a82-42a2-9c4d-1468ae47d52c', 'croatian'),
  ('954c6447-7a82-42a2-9c4d-1468ae47d52c', 'english'),
  ('954c6447-7a82-42a2-9c4d-1468ae47d52c', 'moon'),
  ('954c6447-7a82-42a2-9c4d-1468ae47d52c', 'quechua-kichwa'),
  ('95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'artist-nico-perez'),
  ('95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'bird'),
  ('95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'croatian'),
  ('95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'moon'),
  ('95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'sacred-pipe'),
  ('95b9cffb-9237-44cc-ad0b-59b5eae2a150', 'santo-daime'),
  ('95d469ca-054c-43d1-ad0d-839883f3fa83', 'artist-danit'),
  ('95d469ca-054c-43d1-ad0d-839883f3fa83', 'peyote'),
  ('95d469ca-054c-43d1-ad0d-839883f3fa83', 'umbanda'),
  ('95d469ca-054c-43d1-ad0d-839883f3fa83', 'vocalization'),
  ('96577cc1-48d2-4af1-a643-71d0e134f372', 'artist-traditional-camino-rojo'),
  ('96577cc1-48d2-4af1-a643-71d0e134f372', 'bird'),
  ('96577cc1-48d2-4af1-a643-71d0e134f372', 'healing-limpieza'),
  ('96577cc1-48d2-4af1-a643-71d0e134f372', 'quechua-kichwa'),
  ('96577cc1-48d2-4af1-a643-71d0e134f372', 'santo-daime'),
  ('96de657a-49c2-4fa7-949b-b832740d8c62', 'artist-diego-palma'),
  ('96de657a-49c2-4fa7-949b-b832740d8c62', 'fire'),
  ('96de657a-49c2-4fa7-949b-b832740d8c62', 'healing-limpieza'),
  ('96de657a-49c2-4fa7-949b-b832740d8c62', 'umbanda'),
  ('96fc25d7-7572-4231-af38-cab23674b088', 'artist-shimshai'),
  ('96fc25d7-7572-4231-af38-cab23674b088', 'german'),
  ('96fc25d7-7572-4231-af38-cab23674b088', 'healing-limpieza'),
  ('96fc25d7-7572-4231-af38-cab23674b088', 'portuguese'),
  ('9a1729ba-3c2d-4fa8-b28c-02fae4925b2c', 'artist-herbert-quinteros'),
  ('9a1729ba-3c2d-4fa8-b28c-02fae4925b2c', 'lakota'),
  ('9a1729ba-3c2d-4fa8-b28c-02fae4925b2c', 'plegarias'),
  ('9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'air'),
  ('9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'artist-curawaka'),
  ('9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'moon'),
  ('9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'portuguese'),
  ('9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'quechua-kichwa'),
  ('9b0e7c39-8842-4e07-8f3b-c2958d3ff997', 'vocalization'),
  ('9b5ca99b-1afa-43bc-bffb-328050161eb8', 'artist-shimshai'),
  ('9b5ca99b-1afa-43bc-bffb-328050161eb8', 'fire'),
  ('9b5ca99b-1afa-43bc-bffb-328050161eb8', 'huni-kuin'),
  ('9b5ca99b-1afa-43bc-bffb-328050161eb8', 'spanish'),
  ('9b5ca99b-1afa-43bc-bffb-328050161eb8', 'traditional'),
  ('9b8be127-e570-4399-8ecd-80d611a86b70', 'artist-herbert-quinteros'),
  ('9b8be127-e570-4399-8ecd-80d611a86b70', 'santo-daime'),
  ('9b8be127-e570-4399-8ecd-80d611a86b70', 'selva'),
  ('9dbe1639-1615-41b4-a44c-c9e1c77c09a9', 'artist-nina'),
  ('9dbe1639-1615-41b4-a44c-c9e1c77c09a9', 'ayahuasca'),
  ('9dbe1639-1615-41b4-a44c-c9e1c77c09a9', 'spanish'),
  ('9dbe1639-1615-41b4-a44c-c9e1c77c09a9', 'vocalization'),
  ('9eb9b30e-51ff-4d2a-99de-774f804ad0cf', 'artist-shimshai'),
  ('9eb9b30e-51ff-4d2a-99de-774f804ad0cf', 'ayahuasca'),
  ('a06d3fb9-3c63-403e-a278-ee2635fb8bba', 'peyote'),
  ('a06d3fb9-3c63-403e-a278-ee2635fb8bba', 'temazcal'),
  ('a1f5bc4f-6866-4f2f-b8b4-cbc488366d6c', 'artist-curawaka'),
  ('a1f5bc4f-6866-4f2f-b8b4-cbc488366d6c', 'icaros'),
  ('a1f5bc4f-6866-4f2f-b8b4-cbc488366d6c', 'portuguese'),
  ('a1f5bc4f-6866-4f2f-b8b4-cbc488366d6c', 'traditional'),
  ('a253bdef-727c-49d9-81e2-c78b6ec5ea89', 'artist-alain-merens'),
  ('a253bdef-727c-49d9-81e2-c78b6ec5ea89', 'gratitude'),
  ('a253bdef-727c-49d9-81e2-c78b6ec5ea89', 'italian'),
  ('a253bdef-727c-49d9-81e2-c78b6ec5ea89', 'umbanda'),
  ('a2ec9a58-f1c6-4422-a358-4f251a124c2c', 'artist-traditional-camino-rojo'),
  ('a2ec9a58-f1c6-4422-a358-4f251a124c2c', 'belarusian'),
  ('a2ec9a58-f1c6-4422-a358-4f251a124c2c', 'nahuatl'),
  ('a2ec9a58-f1c6-4422-a358-4f251a124c2c', 'sacred-pipe'),
  ('a2ec9a58-f1c6-4422-a358-4f251a124c2c', 'santo-daime'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'animales'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'artist-dario-hampi-pakari'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'artist-traditional'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'belarusian'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'english'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'plegarias'),
  ('a32449a6-dff2-4fdb-872e-b0dbab7b81b5', 'portuguese'),
  ('a37f9bf4-1c19-4600-9a69-d7d15b82b382', 'artist-medicine-family'),
  ('a37f9bf4-1c19-4600-9a69-d7d15b82b382', 'earth'),
  ('a37f9bf4-1c19-4600-9a69-d7d15b82b382', 'santa-maria'),
  ('a37f9bf4-1c19-4600-9a69-d7d15b82b382', 'spanish'),
  ('a388ed78-fe01-400f-9fea-6a26d1481a19', 'artist-nico-perez'),
  ('a388ed78-fe01-400f-9fea-6a26d1481a19', 'fire'),
  ('a388ed78-fe01-400f-9fea-6a26d1481a19', 'huni-kuin'),
  ('a388ed78-fe01-400f-9fea-6a26d1481a19', 'sacred-pipe'),
  ('a388ed78-fe01-400f-9fea-6a26d1481a19', 'san-pedro'),
  ('a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'artist-xavier-rudd'),
  ('a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'rape'),
  ('a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'russian'),
  ('a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'san-pedro'),
  ('a3e7d6fe-803b-4b6e-ae9b-6f90258b668e', 'santa-maria'),
  ('a8c4002e-1b6c-43d4-8124-db2bca62abaa', 'air'),
  ('a8c4002e-1b6c-43d4-8124-db2bca62abaa', 'artist-ayla-nereo'),
  ('a8c4002e-1b6c-43d4-8124-db2bca62abaa', 'lakota'),
  ('a8c4002e-1b6c-43d4-8124-db2bca62abaa', 'moon'),
  ('a8c4002e-1b6c-43d4-8124-db2bca62abaa', 'sun'),
  ('a96a5657-2e24-4c33-b818-f8f6866060ec', 'moon'),
  ('a96a5657-2e24-4c33-b818-f8f6866060ec', 'russian'),
  ('a9fd7a37-7423-442e-9e95-e73480a80b9e', 'artist-traditional'),
  ('a9fd7a37-7423-442e-9e95-e73480a80b9e', 'healing-limpieza'),
  ('a9fd7a37-7423-442e-9e95-e73480a80b9e', 'spanish'),
  ('a9fd7a37-7423-442e-9e95-e73480a80b9e', 'water'),
  ('aacf3b77-5c1b-4d35-9eb2-f703b430942a', 'artist-nina')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('aacf3b77-5c1b-4d35-9eb2-f703b430942a', 'fire'),
  ('aacf3b77-5c1b-4d35-9eb2-f703b430942a', 'gratitude'),
  ('ac1de735-7d9f-42e0-a578-8195fe3d159f', 'artist-xavier-rudd'),
  ('ac1de735-7d9f-42e0-a578-8195fe3d159f', 'croatian'),
  ('ac1de735-7d9f-42e0-a578-8195fe3d159f', 'huni-kuin'),
  ('ac1de735-7d9f-42e0-a578-8195fe3d159f', 'protection'),
  ('ac1de735-7d9f-42e0-a578-8195fe3d159f', 'rape'),
  ('ac1de735-7d9f-42e0-a578-8195fe3d159f', 'umbanda'),
  ('adf24cce-ca7c-4761-aa43-dfccb98ee037', 'animales'),
  ('adf24cce-ca7c-4761-aa43-dfccb98ee037', 'lakota'),
  ('adf24cce-ca7c-4761-aa43-dfccb98ee037', 'san-pedro'),
  ('af5974b5-b6a1-4670-ae9f-b09fbc381c3e', 'artist-diego-palma'),
  ('af5974b5-b6a1-4670-ae9f-b09fbc381c3e', 'italian'),
  ('b0fc5aad-a820-496e-afeb-f430491bad13', 'plantas'),
  ('b0fc5aad-a820-496e-afeb-f430491bad13', 'rape'),
  ('b5af37b4-d0f3-4786-b05a-682d68588578', 'animales'),
  ('b5af37b4-d0f3-4786-b05a-682d68588578', 'artist-herbert-quinteros'),
  ('b5af37b4-d0f3-4786-b05a-682d68588578', 'healing-limpieza'),
  ('b7df7c56-0259-465c-ba6d-9ebfca53516c', 'artist-nico-perez'),
  ('b7df7c56-0259-465c-ba6d-9ebfca53516c', 'italian'),
  ('b7df7c56-0259-465c-ba6d-9ebfca53516c', 'sacred-pipe'),
  ('b7df7c56-0259-465c-ba6d-9ebfca53516c', 'traditional'),
  ('b807d81f-c9b2-4f36-9b98-e89303d79f0c', 'artist-fiona-helmer'),
  ('b807d81f-c9b2-4f36-9b98-e89303d79f0c', 'croatian'),
  ('b807d81f-c9b2-4f36-9b98-e89303d79f0c', 'rape'),
  ('b807d81f-c9b2-4f36-9b98-e89303d79f0c', 'vocalization'),
  ('b807d81f-c9b2-4f36-9b98-e89303d79f0c', 'water'),
  ('b83f16c5-91fc-476d-8c4b-d557eb75b54d', 'artist-herbert-quinteros'),
  ('b86b502c-1f62-4787-8979-047fc329f67f', 'artist-santo-daime'),
  ('b86b502c-1f62-4787-8979-047fc329f67f', 'belarusian'),
  ('b86b502c-1f62-4787-8979-047fc329f67f', 'selva'),
  ('b86b502c-1f62-4787-8979-047fc329f67f', 'umbanda'),
  ('b86b502c-1f62-4787-8979-047fc329f67f', 'women'),
  ('b9bc92f1-6a98-450e-ad07-5e6a8e476f45', 'artist-curawaka'),
  ('b9bc92f1-6a98-450e-ad07-5e6a8e476f45', 'croatian'),
  ('b9bc92f1-6a98-450e-ad07-5e6a8e476f45', 'huni-kuin'),
  ('b9bc92f1-6a98-450e-ad07-5e6a8e476f45', 'plantas'),
  ('b9bc92f1-6a98-450e-ad07-5e6a8e476f45', 'protection'),
  ('b9e41173-92ec-4553-875f-a0b3a4a2477c', 'artist-fiona-helmer'),
  ('b9e41173-92ec-4553-875f-a0b3a4a2477c', 'english'),
  ('b9e41173-92ec-4553-875f-a0b3a4a2477c', 'german'),
  ('b9eb72c9-03c7-4dc8-ab31-373f3ac2782d', 'artist-shimshai'),
  ('b9eb72c9-03c7-4dc8-ab31-373f3ac2782d', 'english'),
  ('b9eb72c9-03c7-4dc8-ab31-373f3ac2782d', 'gratitude'),
  ('b9eb72c9-03c7-4dc8-ab31-373f3ac2782d', 'sun'),
  ('baf463c0-88a1-43af-85be-b0eef0c899f1', 'artist-diego-palma'),
  ('baf463c0-88a1-43af-85be-b0eef0c899f1', 'artist-xavier-rudd'),
  ('baf463c0-88a1-43af-85be-b0eef0c899f1', 'san-pedro'),
  ('bd676058-a03c-44af-ade9-4b92cd163e04', 'air'),
  ('bd676058-a03c-44af-ade9-4b92cd163e04', 'artist-shimshai'),
  ('bd676058-a03c-44af-ade9-4b92cd163e04', 'german'),
  ('bd676058-a03c-44af-ade9-4b92cd163e04', 'tobacco'),
  ('bd676058-a03c-44af-ade9-4b92cd163e04', 'umbanda'),
  ('be12121c-472c-4d67-a3cb-76e5f618f937', 'artist-traditional'),
  ('be12121c-472c-4d67-a3cb-76e5f618f937', 'healing-limpieza'),
  ('be12121c-472c-4d67-a3cb-76e5f618f937', 'sun'),
  ('bf1e36f3-095f-4219-aa76-ff78fa9069d8', 'artist-santo-daime'),
  ('c02aa456-43d7-4b15-b0ba-3261c734bb3a', 'artist-ayla-nereo'),
  ('c02aa456-43d7-4b15-b0ba-3261c734bb3a', 'mountain'),
  ('c02aa456-43d7-4b15-b0ba-3261c734bb3a', 'plegarias'),
  ('c02aa456-43d7-4b15-b0ba-3261c734bb3a', 'tobacco'),
  ('c0493086-044a-44c6-9dd9-cd016e99e477', 'ayahuasca'),
  ('c0493086-044a-44c6-9dd9-cd016e99e477', 'selva'),
  ('c0493086-044a-44c6-9dd9-cd016e99e477', 'traditional'),
  ('c0493086-044a-44c6-9dd9-cd016e99e477', 'women'),
  ('c0c777b1-ead8-4235-92d1-790f9ca052a2', 'santa-maria'),
  ('c0c777b1-ead8-4235-92d1-790f9ca052a2', 'spanish'),
  ('c294829f-03fe-401f-bc38-30641f1f1a46', 'artist-traditional-nahuatl'),
  ('c294829f-03fe-401f-bc38-30641f1f1a46', 'earth'),
  ('c294829f-03fe-401f-bc38-30641f1f1a46', 'nahuatl'),
  ('c294829f-03fe-401f-bc38-30641f1f1a46', 'women'),
  ('c325290d-157d-4de0-aa52-918858ff922d', 'animales'),
  ('c325290d-157d-4de0-aa52-918858ff922d', 'artist-ayla-schafer'),
  ('c325290d-157d-4de0-aa52-918858ff922d', 'opening-closing'),
  ('c325290d-157d-4de0-aa52-918858ff922d', 'water'),
  ('c49dd018-d24e-45df-8bd0-d3b4ec20e75a', 'artist-test-author'),
  ('c49dd018-d24e-45df-8bd0-d3b4ec20e75a', 'english'),
  ('c5f89a4b-7a78-4ff5-ba26-52e740608acf', 'artist-fiona-helmer'),
  ('c5f89a4b-7a78-4ff5-ba26-52e740608acf', 'bird'),
  ('c5f89a4b-7a78-4ff5-ba26-52e740608acf', 'icaros'),
  ('c5f89a4b-7a78-4ff5-ba26-52e740608acf', 'plantas'),
  ('c7166ee8-1957-4295-ba45-20e4d7c5d9a8', 'artist-diego-palma'),
  ('c7166ee8-1957-4295-ba45-20e4d7c5d9a8', 'lakota'),
  ('c7166ee8-1957-4295-ba45-20e4d7c5d9a8', 'sun'),
  ('c7166ee8-1957-4295-ba45-20e4d7c5d9a8', 'water'),
  ('c77db835-fd2b-4027-89a5-afe3338d2736', 'artist-herbert-quinteros'),
  ('c77db835-fd2b-4027-89a5-afe3338d2736', 'santo-daime'),
  ('c77db835-fd2b-4027-89a5-afe3338d2736', 'temazcal'),
  ('c7a5ae7c-a748-4e65-9479-d2014bb2415c', 'artist-shimshai'),
  ('c7a5ae7c-a748-4e65-9479-d2014bb2415c', 'italian'),
  ('c7a5ae7c-a748-4e65-9479-d2014bb2415c', 'peyote'),
  ('c7a5ae7c-a748-4e65-9479-d2014bb2415c', 'selva'),
  ('ca574ae0-4056-4b62-b67f-990ebec21c19', 'artist-nico-perez'),
  ('ca574ae0-4056-4b62-b67f-990ebec21c19', 'german'),
  ('ca574ae0-4056-4b62-b67f-990ebec21c19', 'rape'),
  ('ca574ae0-4056-4b62-b67f-990ebec21c19', 'selva'),
  ('ce145f5d-977f-452a-9407-1904188f7c31', 'plegarias'),
  ('ce145f5d-977f-452a-9407-1904188f7c31', 'sun'),
  ('cf985aaa-6be4-421c-9903-8d53cd4f73ab', 'artist-herbert-quinteros'),
  ('cf985aaa-6be4-421c-9903-8d53cd4f73ab', 'fire')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('cf985aaa-6be4-421c-9903-8d53cd4f73ab', 'healing-limpieza'),
  ('cf985aaa-6be4-421c-9903-8d53cd4f73ab', 'spanish'),
  ('d151ccd8-a543-4167-b8d7-7f252b4c66a7', 'sun'),
  ('d151ccd8-a543-4167-b8d7-7f252b4c66a7', 'temazcal'),
  ('d3942da0-ff55-4a83-b6bb-242bfb721a22', 'artist-nina'),
  ('d3942da0-ff55-4a83-b6bb-242bfb721a22', 'italian'),
  ('d3942da0-ff55-4a83-b6bb-242bfb721a22', 'sacred-pipe'),
  ('d3942da0-ff55-4a83-b6bb-242bfb721a22', 'traditional'),
  ('d5916549-ce7c-4243-8a9b-6597269a4965', 'artist-diego-palma'),
  ('d5916549-ce7c-4243-8a9b-6597269a4965', 'english'),
  ('d5916549-ce7c-4243-8a9b-6597269a4965', 'mountain'),
  ('d5916549-ce7c-4243-8a9b-6597269a4965', 'sacred-pipe'),
  ('d5916549-ce7c-4243-8a9b-6597269a4965', 'san-pedro'),
  ('d6140b36-11ea-4550-941e-e10e1d4e1203', 'artist-nina'),
  ('d6140b36-11ea-4550-941e-e10e1d4e1203', 'gratitude'),
  ('d6140b36-11ea-4550-941e-e10e1d4e1203', 'peyote'),
  ('d805b164-d49a-480a-b952-b9d4aa45d8e4', 'artist-shimshai'),
  ('d805b164-d49a-480a-b952-b9d4aa45d8e4', 'women'),
  ('d94f3a36-af69-4a0b-a83d-0888eae2f8ec', 'artist-peia'),
  ('d94f3a36-af69-4a0b-a83d-0888eae2f8ec', 'plegarias'),
  ('d94f3a36-af69-4a0b-a83d-0888eae2f8ec', 'protection'),
  ('d94f3a36-af69-4a0b-a83d-0888eae2f8ec', 'san-pedro'),
  ('d94f3a36-af69-4a0b-a83d-0888eae2f8ec', 'temazcal'),
  ('d9d0b13d-d46b-4d2c-97af-0e993a6fe985', 'air'),
  ('d9d0b13d-d46b-4d2c-97af-0e993a6fe985', 'artist-ayla-schafer'),
  ('d9d0b13d-d46b-4d2c-97af-0e993a6fe985', 'plegarias'),
  ('d9d0b13d-d46b-4d2c-97af-0e993a6fe985', 'santo-daime'),
  ('db1e8bac-82e2-4507-93c5-27bc838c1262', 'artist-nico-perez'),
  ('db1e8bac-82e2-4507-93c5-27bc838c1262', 'artist-shimshai'),
  ('db1e8bac-82e2-4507-93c5-27bc838c1262', 'english'),
  ('db1e8bac-82e2-4507-93c5-27bc838c1262', 'quechua-kichwa'),
  ('db1e8bac-82e2-4507-93c5-27bc838c1262', 'umbanda'),
  ('db1e8bac-82e2-4507-93c5-27bc838c1262', 'women'),
  ('db824ba2-2817-4def-949f-d046adb68d1f', 'artist-curawaka'),
  ('db824ba2-2817-4def-949f-d046adb68d1f', 'vocalization'),
  ('db824ba2-2817-4def-949f-d046adb68d1f', 'water'),
  ('dc48e276-e871-45d3-aed1-6393db28da14', 'air'),
  ('dc48e276-e871-45d3-aed1-6393db28da14', 'artist-alonso-del-rio'),
  ('dc48e276-e871-45d3-aed1-6393db28da14', 'ayahuasca'),
  ('dc48e276-e871-45d3-aed1-6393db28da14', 'santo-daime'),
  ('dd569e48-e641-4020-b834-0cbba5c21efd', 'artist-ayla-schafer'),
  ('dd569e48-e641-4020-b834-0cbba5c21efd', 'healing-limpieza'),
  ('dd569e48-e641-4020-b834-0cbba5c21efd', 'nahuatl'),
  ('dd569e48-e641-4020-b834-0cbba5c21efd', 'plegarias'),
  ('dd569e48-e641-4020-b834-0cbba5c21efd', 'sun'),
  ('dd569e48-e641-4020-b834-0cbba5c21efd', 'women'),
  ('e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'air'),
  ('e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'artist-curawaka'),
  ('e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'artist-nico-perez'),
  ('e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'artist-shimshai'),
  ('e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'belarusian'),
  ('e2d9edd6-7afe-4111-a0d3-9e50a79429aa', 'quechua-kichwa'),
  ('e39f30c8-b997-4d29-9b91-00342b0b6571', 'artist-curawaka'),
  ('e39f30c8-b997-4d29-9b91-00342b0b6571', 'gratitude'),
  ('e39f30c8-b997-4d29-9b91-00342b0b6571', 'temazcal'),
  ('e39f30c8-b997-4d29-9b91-00342b0b6571', 'umbanda'),
  ('e3a30281-055d-44db-8b70-6a02d3630d74', 'artist-alonso-del-rio'),
  ('e8ffbc15-fdb9-4e22-8f94-7e7b2cffeca1', 'artist-traditional-camino-rojo'),
  ('e8ffbc15-fdb9-4e22-8f94-7e7b2cffeca1', 'bird'),
  ('e8ffbc15-fdb9-4e22-8f94-7e7b2cffeca1', 'plantas'),
  ('e8ffbc15-fdb9-4e22-8f94-7e7b2cffeca1', 'water'),
  ('ebecb3dc-8080-489f-a878-456d6455a305', 'artist-cari-el'),
  ('ebecb3dc-8080-489f-a878-456d6455a305', 'plantas'),
  ('ebecb3dc-8080-489f-a878-456d6455a305', 'portuguese'),
  ('ebecb3dc-8080-489f-a878-456d6455a305', 'women'),
  ('ec13af7a-3546-45c5-a19a-ab5421f28a89', 'artist-traditional-umbanda'),
  ('ec13af7a-3546-45c5-a19a-ab5421f28a89', 'english'),
  ('ec13af7a-3546-45c5-a19a-ab5421f28a89', 'icaros'),
  ('ed8f2066-e93b-4af5-8a5a-be2d81a3423a', 'love-heart'),
  ('ed8f2066-e93b-4af5-8a5a-be2d81a3423a', 'peyote'),
  ('ed8f2066-e93b-4af5-8a5a-be2d81a3423a', 'quechua-kichwa'),
  ('edf7dada-8608-4505-a94d-9fba03ef986e', 'artist-danit'),
  ('edf7dada-8608-4505-a94d-9fba03ef986e', 'croatian'),
  ('edf7dada-8608-4505-a94d-9fba03ef986e', 'lakota'),
  ('edf7dada-8608-4505-a94d-9fba03ef986e', 'rape'),
  ('f0097007-d4c1-4a61-8001-2bfc47cc68e7', 'artist-diego-palma'),
  ('f0097007-d4c1-4a61-8001-2bfc47cc68e7', 'plantas'),
  ('f18b2161-f506-4e48-a1c4-3796131b6c75', 'artist-danit'),
  ('f18b2161-f506-4e48-a1c4-3796131b6c75', 'fire'),
  ('f18b2161-f506-4e48-a1c4-3796131b6c75', 'quechua-kichwa'),
  ('f30c1a0d-faa5-4b33-912d-9ed8bae3d580', 'air'),
  ('f30c1a0d-faa5-4b33-912d-9ed8bae3d580', 'artist-shimshai'),
  ('f30c1a0d-faa5-4b33-912d-9ed8bae3d580', 'selva'),
  ('f4c7e8b0-006b-492d-a6aa-c72876446ba5', 'artist-danit'),
  ('f4c7e8b0-006b-492d-a6aa-c72876446ba5', 'belarusian'),
  ('f4c7e8b0-006b-492d-a6aa-c72876446ba5', 'plantas'),
  ('f4c7e8b0-006b-492d-a6aa-c72876446ba5', 'spanish'),
  ('f4fd0edf-8bed-4b12-b7c4-63e871c2dd38', 'artist-traditional-umbanda'),
  ('f4fd0edf-8bed-4b12-b7c4-63e871c2dd38', 'nahuatl'),
  ('f4fd0edf-8bed-4b12-b7c4-63e871c2dd38', 'peyote'),
  ('f4fd0edf-8bed-4b12-b7c4-63e871c2dd38', 'san-pedro'),
  ('f4fd0edf-8bed-4b12-b7c4-63e871c2dd38', 'vocalization'),
  ('f6673998-66d1-40b6-b225-db0a8ed30b0b', 'air'),
  ('f6673998-66d1-40b6-b225-db0a8ed30b0b', 'artist-danit'),
  ('f6673998-66d1-40b6-b225-db0a8ed30b0b', 'fire'),
  ('f6673998-66d1-40b6-b225-db0a8ed30b0b', 'gratitude'),
  ('f6673998-66d1-40b6-b225-db0a8ed30b0b', 'nahuatl'),
  ('f6c1c5fa-e12f-453c-9d3c-d26498cdcc87', 'artist-ayla-nereo'),
  ('f6c1c5fa-e12f-453c-9d3c-d26498cdcc87', 'italian'),
  ('f6c1c5fa-e12f-453c-9d3c-d26498cdcc87', 'peyote')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('f6c1c5fa-e12f-453c-9d3c-d26498cdcc87', 'spanish'),
  ('f7778018-26b2-4156-acd9-a790de59366f', 'artist-dario-hampi-pakari'),
  ('f7778018-26b2-4156-acd9-a790de59366f', 'ayahuasca'),
  ('f7778018-26b2-4156-acd9-a790de59366f', 'english'),
  ('f79d777f-4af3-4e99-b5fc-d34e63b2b065', 'artist-xavier-rudd'),
  ('f79d777f-4af3-4e99-b5fc-d34e63b2b065', 'bird'),
  ('f79d777f-4af3-4e99-b5fc-d34e63b2b065', 'fire'),
  ('f79d777f-4af3-4e99-b5fc-d34e63b2b065', 'santo-daime'),
  ('f79d777f-4af3-4e99-b5fc-d34e63b2b065', 'water'),
  ('f7ad3da0-b6d6-475b-b453-b169d5fe63e3', 'artist-traditional'),
  ('f7ad3da0-b6d6-475b-b453-b169d5fe63e3', 'belarusian'),
  ('f7ad3da0-b6d6-475b-b453-b169d5fe63e3', 'croatian'),
  ('f7d46de1-55e9-48c2-b73d-0576b9a070d4', 'artist-xavier-rudd'),
  ('f7d46de1-55e9-48c2-b73d-0576b9a070d4', 'protection'),
  ('f7d46de1-55e9-48c2-b73d-0576b9a070d4', 'rape'),
  ('f7d46de1-55e9-48c2-b73d-0576b9a070d4', 'vocalization'),
  ('f9a115da-3682-43b0-9697-c75ae7d70856', 'artist-ayla-nereo'),
  ('f9a115da-3682-43b0-9697-c75ae7d70856', 'german'),
  ('f9a115da-3682-43b0-9697-c75ae7d70856', 'healing-limpieza'),
  ('f9a115da-3682-43b0-9697-c75ae7d70856', 'rape'),
  ('fa5398a5-23ea-42b2-a8b9-529be7a8f1b9', 'artist-curawaka'),
  ('fa5398a5-23ea-42b2-a8b9-529be7a8f1b9', 'icaros'),
  ('fa5398a5-23ea-42b2-a8b9-529be7a8f1b9', 'portuguese'),
  ('fa75185f-e22b-4439-94fa-900324f7136b', 'artist-nico-perez'),
  ('fa75185f-e22b-4439-94fa-900324f7136b', 'earth'),
  ('fa75185f-e22b-4439-94fa-900324f7136b', 'fire'),
  ('fa75185f-e22b-4439-94fa-900324f7136b', 'italian'),
  ('fc1837f8-b20d-4238-9da1-09d372c7d8b3', 'air'),
  ('fc1837f8-b20d-4238-9da1-09d372c7d8b3', 'fire'),
  ('fc1837f8-b20d-4238-9da1-09d372c7d8b3', 'santo-daime'),
  ('fc518c64-2694-4aba-8ec2-f64d576fb795', 'artist-cari-el'),
  ('fc518c64-2694-4aba-8ec2-f64d576fb795', 'german'),
  ('fc518c64-2694-4aba-8ec2-f64d576fb795', 'mountain'),
  ('fc518c64-2694-4aba-8ec2-f64d576fb795', 'opening-closing'),
  ('fc518c64-2694-4aba-8ec2-f64d576fb795', 'santo-daime'),
  ('fd6e60d9-d90e-4f0b-bb82-4a5b30c9333d', 'air'),
  ('fd6e60d9-d90e-4f0b-bb82-4a5b30c9333d', 'artist-diego-palma'),
  ('fd6e60d9-d90e-4f0b-bb82-4a5b30c9333d', 'belarusian'),
  ('fd6e60d9-d90e-4f0b-bb82-4a5b30c9333d', 'huni-kuin'),
  ('fd6e60d9-d90e-4f0b-bb82-4a5b30c9333d', 'santo-daime'),
  ('ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'artist-ayla-nereo'),
  ('ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'nahuatl'),
  ('ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'rape'),
  ('ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'santo-daime'),
  ('ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'selva'),
  ('ff9c1d02-b84d-4636-81a7-c89ea8179da5', 'umbanda')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;

-- Playlists (10)
INSERT INTO public.playlists (id, owner_id, title, description, is_public, created_at) VALUES
  ('aaaaaaaa-0002-4000-a000-000000000002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin Fire Circle', 'Public playlist curated by the admin.', true, now() - interval '1654407 seconds'),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Fire Songs', 'A collection of songs for the sacred fire circle.', true, now() - interval '1273073 seconds'),
  ('aaaaaaaa-0007-4000-a000-000000000007', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'Gatekeeper Circle', 'Curated by the gatekeeper.', true, now() - interval '1682969 seconds'),
  ('1ff6d300-bb39-4b6a-bdfa-d4dd60bb8d73', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'My Favorites', 'Songs I love', false, now() - interval '0 seconds'),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'My Favorites', 'Songs I love', false, now() - interval '0 seconds'),
  ('a6466221-fa37-44e3-b34e-fbb50e629e0d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'My Favorites', 'Songs I love', false, now() - interval '0 seconds'),
  ('aaaaaaaa-0003-4000-a000-000000000003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'My Healing Practice', 'Private practice list.', false, now() - interval '677712 seconds'),
  ('aaaaaaaa-0004-4000-a000-000000000004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'New Moon Ceremony', 'Private playlist for the next new moon.', false, now() - interval '375022 seconds'),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Water Ceremony', 'Songs for water blessings and river ceremonies.', true, now() - interval '1520228 seconds'),
  ('aaaaaaaa-0005-4000-a000-000000000005', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Work in Progress', 'Empty playlist, nothing added yet.', false, now() - interval '1967181 seconds')
ON CONFLICT (id) DO NOTHING;

-- Playlist items (59)
INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES
  ('1ff6d300-bb39-4b6a-bdfa-d4dd60bb8d73', 'b18b64af-37e5-4f3e-92a5-4c57cf45f658', 1),
  ('1ff6d300-bb39-4b6a-bdfa-d4dd60bb8d73', '7a623294-5c32-4d59-918c-0b08251f3306', 2),
  ('1ff6d300-bb39-4b6a-bdfa-d4dd60bb8d73', '9abd9a78-7ee4-422d-9040-955422ffa152', 3),
  ('1ff6d300-bb39-4b6a-bdfa-d4dd60bb8d73', '3e0c4132-1300-4d20-8f34-57ba23c1b585', 4),
  ('1ff6d300-bb39-4b6a-bdfa-d4dd60bb8d73', '8871c81d-5acc-47fa-96f3-734babe08ebc', 5),
  ('1ff6d300-bb39-4b6a-bdfa-d4dd60bb8d73', '9a12c919-7152-45d1-9019-187ba094196b', 6),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', '7b8bed0f-89fe-4879-bb58-fddd9bb5edbd', 1),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', 'f1a0c7ec-422c-4619-a15b-ac69a01ee596', 2),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', 'b45ebfca-5fb9-4e9f-9533-65790bbef6da', 3),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', '81cbca2c-296b-4c40-945e-5f5b6586140a', 4),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', '3f1b6959-863e-4df8-8881-f6b3dccc17c6', 5),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', '870f21d1-e9a9-44be-b9ad-17c2913cf546', 6),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', 'b072da39-8e37-4728-977e-f6a29d552f13', 7),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', 'a8353ee7-74d9-4079-bbd5-c221dd702afd', 8),
  ('4ae72c3b-b502-4804-80c0-68a3ae6ba84e', 'f91df89e-7569-48f7-bb5e-788e2becff0f', 9),
  ('a6466221-fa37-44e3-b34e-fbb50e629e0d', 'c9cea360-48e1-4b18-b466-78a5ec825b9f', 1),
  ('a6466221-fa37-44e3-b34e-fbb50e629e0d', 'c1efad01-99f8-4f22-9160-01db61ec2f85', 2),
  ('a6466221-fa37-44e3-b34e-fbb50e629e0d', 'e432debb-73d7-46b3-8779-ed71817de37d', 3),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'b45ebfca-5fb9-4e9f-9533-65790bbef6da', 1),
  ('aaaaaaaa-0001-4000-a000-000000000001', '9abd9a78-7ee4-422d-9040-955422ffa152', 2),
  ('aaaaaaaa-0001-4000-a000-000000000001', '8eb2318b-00a4-479a-8475-2cfd1db20ca2', 3),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'f1a0c7ec-422c-4619-a15b-ac69a01ee596', 4),
  ('aaaaaaaa-0001-4000-a000-000000000001', '463e4507-0673-4587-b46a-469c2b7ad030', 5),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'ea50fe05-8709-4248-a016-3ad5f7308911', 6),
  ('aaaaaaaa-0001-4000-a000-000000000001', '066fd12a-14e3-46ff-beed-c4a27e00cf30', 7),
  ('aaaaaaaa-0001-4000-a000-000000000001', '81cbca2c-296b-4c40-945e-5f5b6586140a', 8),
  ('aaaaaaaa-0002-4000-a000-000000000002', '3e0c4132-1300-4d20-8f34-57ba23c1b585', 1),
  ('aaaaaaaa-0002-4000-a000-000000000002', 'a808399a-cd30-4c39-a65d-14ed87ba74bf', 2),
  ('aaaaaaaa-0002-4000-a000-000000000002', 'b730c2aa-b309-4bfd-8ba5-9078b56dde25', 3),
  ('aaaaaaaa-0002-4000-a000-000000000002', 'cc8e1c4a-068d-4f17-ad04-29ef7924c4bd', 4),
  ('aaaaaaaa-0002-4000-a000-000000000002', 'f6afe2cd-9b93-4fef-8edd-06dc3dd12d6a', 5),
  ('aaaaaaaa-0002-4000-a000-000000000002', '7e720c5c-3cad-42f9-8547-e3df89980fab', 6),
  ('aaaaaaaa-0003-4000-a000-000000000003', '870f21d1-e9a9-44be-b9ad-17c2913cf546', 1),
  ('aaaaaaaa-0003-4000-a000-000000000003', '252c51aa-0370-436e-9783-a122bb43e623', 2),
  ('aaaaaaaa-0003-4000-a000-000000000003', '8d07a63a-5c18-4fa3-bf58-403b451b3bba', 3),
  ('aaaaaaaa-0003-4000-a000-000000000003', '500abf82-eb5a-400a-86f5-d95a980cd938', 4),
  ('aaaaaaaa-0003-4000-a000-000000000003', 'f1a0c7ec-422c-4619-a15b-ac69a01ee596', 5),
  ('aaaaaaaa-0003-4000-a000-000000000003', '0217958f-ae20-4ba8-80a9-460bfc87e25f', 6),
  ('aaaaaaaa-0003-4000-a000-000000000003', 'eff12b9e-6e4e-4c18-981d-afc66ef660e2', 7),
  ('aaaaaaaa-0004-4000-a000-000000000004', '7853b03d-27f5-4db5-86e9-1ad840905d50', 1),
  ('aaaaaaaa-0004-4000-a000-000000000004', 'c2165d9d-e256-47b3-9e2b-6ba26a918216', 2),
  ('aaaaaaaa-0004-4000-a000-000000000004', '34179a95-a530-4f7e-95fd-ca37d99b78ac', 3),
  ('aaaaaaaa-0004-4000-a000-000000000004', '07a73684-7af2-441c-ab56-7719909ab7b0', 4),
  ('aaaaaaaa-0004-4000-a000-000000000004', 'cad91125-1e7a-4f1f-970f-ab1a3b8f592b', 5),
  ('aaaaaaaa-0006-4000-a000-000000000006', '500abf82-eb5a-400a-86f5-d95a980cd938', 1),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'cc8e1c4a-068d-4f17-ad04-29ef7924c4bd', 2),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'f6afe2cd-9b93-4fef-8edd-06dc3dd12d6a', 3),
  ('aaaaaaaa-0006-4000-a000-000000000006', '7fb78c0f-e49f-459d-b39b-7d3c1a7fc928', 4),
  ('aaaaaaaa-0006-4000-a000-000000000006', '066fd12a-14e3-46ff-beed-c4a27e00cf30', 5),
  ('aaaaaaaa-0006-4000-a000-000000000006', '8871c81d-5acc-47fa-96f3-734babe08ebc', 6);
INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES
  ('aaaaaaaa-0006-4000-a000-000000000006', 'a808399a-cd30-4c39-a65d-14ed87ba74bf', 7),
  ('aaaaaaaa-0006-4000-a000-000000000006', '3e0c4132-1300-4d20-8f34-57ba23c1b585', 8),
  ('aaaaaaaa-0006-4000-a000-000000000006', '07974a69-3c71-49d5-aa3d-df17f199a576', 9),
  ('aaaaaaaa-0006-4000-a000-000000000006', '4fc5f288-3b64-4b46-b29b-e6f6f5c19d58', 10),
  ('aaaaaaaa-0007-4000-a000-000000000007', 'eff12b9e-6e4e-4c18-981d-afc66ef660e2', 1),
  ('aaaaaaaa-0007-4000-a000-000000000007', '81cbca2c-296b-4c40-945e-5f5b6586140a', 2),
  ('aaaaaaaa-0007-4000-a000-000000000007', '977a6e8e-55fa-4467-a1f4-228017c33fea', 3),
  ('aaaaaaaa-0007-4000-a000-000000000007', '0217958f-ae20-4ba8-80a9-460bfc87e25f', 4),
  ('aaaaaaaa-0007-4000-a000-000000000007', 'f5ce431f-8284-483c-a38e-6e6d95fe705f', 5);

-- Private rehearsal recordings (metadata only, no files in storage) (417)
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('fc98a93f-2e50-42ad-aecc-52cef08d3b27', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0123fc40-2abd-4ce5-9757-86810e8d3fe7', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0123fc40-2abd-4ce5-9757-86810e8d3fe7/fc98a93f-2e50-42ad-aecc-52cef08d3b27.wav', 1, '750519', 58, now() - interval '294037 seconds'),
  ('9ce814bb-47ff-406e-8208-ead2f4d46145', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '0217958f-ae20-4ba8-80a9-460bfc87e25f', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/0217958f-ae20-4ba8-80a9-460bfc87e25f/9ce814bb-47ff-406e-8208-ead2f4d46145.webm', 1, '3656420', 95, now() - interval '436223 seconds'),
  ('fffed374-aa4b-425c-88f6-0442db7b6178', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '0330d268-c66a-44f0-a8b0-6ece789c59c7', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/0330d268-c66a-44f0-a8b0-6ece789c59c7/fffed374-aa4b-425c-88f6-0442db7b6178.webm', 1, '321933', 45, now() - interval '489518 seconds'),
  ('f1647521-a5e8-4787-b6e5-b902bd3a6dd1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '037bb445-c9bc-4dfd-8815-97fbe6d8d5bb', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/037bb445-c9bc-4dfd-8815-97fbe6d8d5bb/f1647521-a5e8-4787-b6e5-b902bd3a6dd1.webm', 1, '2446003', 41, now() - interval '306086 seconds'),
  ('bdff472f-4136-4554-a82f-8a8abd50089e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '037bb445-c9bc-4dfd-8815-97fbe6d8d5bb', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/037bb445-c9bc-4dfd-8815-97fbe6d8d5bb/bdff472f-4136-4554-a82f-8a8abd50089e.webm', 2, '1477524', 167, now() - interval '328509 seconds'),
  ('890e657d-1183-4f44-8724-5831c40113dd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '037bb445-c9bc-4dfd-8815-97fbe6d8d5bb', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/037bb445-c9bc-4dfd-8815-97fbe6d8d5bb/890e657d-1183-4f44-8724-5831c40113dd.webm', 3, '2624959', 117, now() - interval '346149 seconds'),
  ('079ebc98-126c-4ee9-88b2-a46bcb6d8c66', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '05e45d08-bf77-4e5a-802c-cd5d507e78f1', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/05e45d08-bf77-4e5a-802c-cd5d507e78f1/079ebc98-126c-4ee9-88b2-a46bcb6d8c66.webm', 1, '1555171', 78, now() - interval '497786 seconds'),
  ('b68a959f-2bae-48aa-b61a-d9a85363b75a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '05e45d08-bf77-4e5a-802c-cd5d507e78f1', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/05e45d08-bf77-4e5a-802c-cd5d507e78f1/b68a959f-2bae-48aa-b61a-d9a85363b75a.webm', 2, '1379637', 74, now() - interval '445826 seconds'),
  ('e2afac6c-2fe5-4db2-89c5-bfe97ccf9ed6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '066fd12a-14e3-46ff-beed-c4a27e00cf30', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/066fd12a-14e3-46ff-beed-c4a27e00cf30/e2afac6c-2fe5-4db2-89c5-bfe97ccf9ed6.webm', 1, '3243596', 179, now() - interval '293461 seconds'),
  ('b7843aaa-dc15-420a-8601-1dc6449c3592', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '07974a69-3c71-49d5-aa3d-df17f199a576', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/07974a69-3c71-49d5-aa3d-df17f199a576/b7843aaa-dc15-420a-8601-1dc6449c3592.webm', 1, '1886343', 70, now() - interval '365589 seconds'),
  ('bdd78ae8-c303-40e4-9961-67a54fc9bcb0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '07974a69-3c71-49d5-aa3d-df17f199a576', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/07974a69-3c71-49d5-aa3d-df17f199a576/bdd78ae8-c303-40e4-9961-67a54fc9bcb0.webm', 2, '2377829', 54, now() - interval '348301 seconds'),
  ('3b40458a-3167-4f06-934a-b00b015f3281', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '07974a69-3c71-49d5-aa3d-df17f199a576', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/07974a69-3c71-49d5-aa3d-df17f199a576/3b40458a-3167-4f06-934a-b00b015f3281.webm', 3, '1757716', 67, now() - interval '530745 seconds'),
  ('4a30a535-4bc4-48e9-9bc4-b606a608fdb7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '07974a69-3c71-49d5-aa3d-df17f199a576', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/07974a69-3c71-49d5-aa3d-df17f199a576/4a30a535-4bc4-48e9-9bc4-b606a608fdb7.webm', 4, '1847688', 185, now() - interval '353162 seconds'),
  ('3301f72b-7b38-4ea1-880a-46bc434c7bba', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0fa62908-1cb8-4834-b7eb-1c77b5371b37', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0fa62908-1cb8-4834-b7eb-1c77b5371b37/3301f72b-7b38-4ea1-880a-46bc434c7bba.webm', 1, '3127292', 120, now() - interval '499481 seconds'),
  ('28411063-5966-461c-bec8-f561a9ccbea0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0fa62908-1cb8-4834-b7eb-1c77b5371b37', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0fa62908-1cb8-4834-b7eb-1c77b5371b37/28411063-5966-461c-bec8-f561a9ccbea0.webm', 2, '472422', 139, now() - interval '52447 seconds'),
  ('a7c65269-6db7-4cfa-afd8-6229d542c4cd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '14f7b0a8-3f86-446e-9b58-1c743314531e', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/14f7b0a8-3f86-446e-9b58-1c743314531e/a7c65269-6db7-4cfa-afd8-6229d542c4cd.wav', 1, '845400', 94, now() - interval '537583 seconds'),
  ('6d036f2d-0dde-413c-ac7d-91b0780c221a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1580edaa-2b0a-43df-8c27-9727cf3248e2', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1580edaa-2b0a-43df-8c27-9727cf3248e2/6d036f2d-0dde-413c-ac7d-91b0780c221a.webm', 1, '416168', 104, now() - interval '216012 seconds'),
  ('fc30d29d-ddcb-45fe-ae77-80673075c957', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '159921ee-5a23-4067-8203-c7a8a2e05ac2', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/159921ee-5a23-4067-8203-c7a8a2e05ac2/fc30d29d-ddcb-45fe-ae77-80673075c957.webm', 1, '3196318', 164, now() - interval '39600 seconds'),
  ('05d9b478-c8fa-4fc0-96f2-33ac74015619', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '159921ee-5a23-4067-8203-c7a8a2e05ac2', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/159921ee-5a23-4067-8203-c7a8a2e05ac2/05d9b478-c8fa-4fc0-96f2-33ac74015619.webm', 2, '1161990', 143, now() - interval '359418 seconds'),
  ('f72d5e33-9094-4010-8659-8d151d0bb480', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '159921ee-5a23-4067-8203-c7a8a2e05ac2', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/159921ee-5a23-4067-8203-c7a8a2e05ac2/f72d5e33-9094-4010-8659-8d151d0bb480.webm', 3, '3391924', 127, now() - interval '340809 seconds'),
  ('0f23e5dc-b4d2-4fa7-9624-8385ff81a4f3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '186232f2-85d1-4efa-9bb4-10fc690c9886', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/186232f2-85d1-4efa-9bb4-10fc690c9886/0f23e5dc-b4d2-4fa7-9624-8385ff81a4f3.webm', 1, '3535391', 96, now() - interval '290983 seconds'),
  ('14acb39f-3e87-4a63-bac3-8564e6e8e8db', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '187306e7-6b73-49b6-a372-25f98e43c2f7', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/187306e7-6b73-49b6-a372-25f98e43c2f7/14acb39f-3e87-4a63-bac3-8564e6e8e8db.webm', 1, '3696682', 111, now() - interval '595822 seconds'),
  ('2b1fb894-92ea-4c16-87e5-f6f2c68c2e57', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1a3766eb-e18a-47b1-b183-c0133080a328', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1a3766eb-e18a-47b1-b183-c0133080a328/2b1fb894-92ea-4c16-87e5-f6f2c68c2e57.webm', 1, '1463853', 38, now() - interval '61075 seconds'),
  ('deae9a16-16c0-4b7f-8faa-e1e9cb48ef79', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1c3e7176-55a7-440e-a0c2-e26ecf9e7523', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1c3e7176-55a7-440e-a0c2-e26ecf9e7523/deae9a16-16c0-4b7f-8faa-e1e9cb48ef79.webm', 1, '1318054', 153, now() - interval '251219 seconds'),
  ('83a6af17-dd76-44d3-adb3-0859921014b7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1c3e7176-55a7-440e-a0c2-e26ecf9e7523', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1c3e7176-55a7-440e-a0c2-e26ecf9e7523/83a6af17-dd76-44d3-adb3-0859921014b7.webm', 2, '636686', 177, now() - interval '536323 seconds'),
  ('04cb0ddf-1bd5-4570-b516-234df6c6f0bc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1c3e7176-55a7-440e-a0c2-e26ecf9e7523', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1c3e7176-55a7-440e-a0c2-e26ecf9e7523/04cb0ddf-1bd5-4570-b516-234df6c6f0bc.webm', 3, '1586568', 142, now() - interval '191681 seconds'),
  ('f6626d92-f5af-4018-a45c-9fb1b571897f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1c3e7176-55a7-440e-a0c2-e26ecf9e7523', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1c3e7176-55a7-440e-a0c2-e26ecf9e7523/f6626d92-f5af-4018-a45c-9fb1b571897f.webm', 4, '1821707', 108, now() - interval '357829 seconds'),
  ('6e5247fa-1c60-4938-b898-090a0bf6795a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1c3e7176-55a7-440e-a0c2-e26ecf9e7523', 'Slow practice (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1c3e7176-55a7-440e-a0c2-e26ecf9e7523/6e5247fa-1c60-4938-b898-090a0bf6795a.webm', 5, '3717207', 108, now() - interval '419588 seconds'),
  ('1e7fb7d4-a372-40e5-9eb6-58dabc49843e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1c8a8ccd-4e8c-43f2-8935-a170ea19156e', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1c8a8ccd-4e8c-43f2-8935-a170ea19156e/1e7fb7d4-a372-40e5-9eb6-58dabc49843e.wav', 1, '1568998', 88, now() - interval '83250 seconds'),
  ('833b4e8b-0e63-40cb-b466-4637b35b688b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1d35ee63-6b7a-4714-9826-87689af57629', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1d35ee63-6b7a-4714-9826-87689af57629/833b4e8b-0e63-40cb-b466-4637b35b688b.wav', 1, '3314800', 83, now() - interval '209802 seconds'),
  ('959d9c60-e6ba-4bb4-8657-1bcac7575e4c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '1fab20b1-b33c-480f-bc4d-37cbaf3080c5', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/1fab20b1-b33c-480f-bc4d-37cbaf3080c5/959d9c60-e6ba-4bb4-8657-1bcac7575e4c.webm', 1, '2762370', 121, now() - interval '64060 seconds'),
  ('f6171dd2-98a2-426f-8644-4d9a024c43b7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e/f6171dd2-98a2-426f-8644-4d9a024c43b7.webm', 1, '972186', 131, now() - interval '310045 seconds'),
  ('17066ad3-4a31-4ae7-af7a-c20fea471b75', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e/17066ad3-4a31-4ae7-af7a-c20fea471b75.webm', 2, '2373701', 178, now() - interval '67154 seconds'),
  ('bcf1b516-edb8-4f89-a1d1-1ada31217835', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e/bcf1b516-edb8-4f89-a1d1-1ada31217835.webm', 3, '2752626', 116, now() - interval '374995 seconds'),
  ('3570a4fe-8c6e-4c0c-9153-a0c545b536dd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e/3570a4fe-8c6e-4c0c-9153-a0c545b536dd.webm', 4, '1433016', 74, now() - interval '294152 seconds'),
  ('0285083b-3af9-402c-8a6f-cf5276398aa8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/20bd543b-32ce-4cf4-9c6d-f8bf0130dd1e/0285083b-3af9-402c-8a6f-cf5276398aa8.webm', 5, '2906099', 180, now() - interval '254330 seconds'),
  ('96924f2d-dda5-463b-af43-4d3dbd288722', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2337b55e-27e2-497d-94ba-93a0bc0c4d7e', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2337b55e-27e2-497d-94ba-93a0bc0c4d7e/96924f2d-dda5-463b-af43-4d3dbd288722.webm', 1, '3485253', 45, now() - interval '157374 seconds'),
  ('fb9becd8-27d4-41d8-a695-94641c0bf3e0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2337b55e-27e2-497d-94ba-93a0bc0c4d7e', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2337b55e-27e2-497d-94ba-93a0bc0c4d7e/fb9becd8-27d4-41d8-a695-94641c0bf3e0.webm', 2, '456678', 111, now() - interval '565232 seconds'),
  ('7f91e8f0-8ab9-4d47-aea6-7d37f6836d9f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2337b55e-27e2-497d-94ba-93a0bc0c4d7e', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2337b55e-27e2-497d-94ba-93a0bc0c4d7e/7f91e8f0-8ab9-4d47-aea6-7d37f6836d9f.webm', 3, '1409606', 88, now() - interval '26389 seconds'),
  ('c943a62a-7629-4bd7-a7e0-016cea340bb6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2337b55e-27e2-497d-94ba-93a0bc0c4d7e', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2337b55e-27e2-497d-94ba-93a0bc0c4d7e/c943a62a-7629-4bd7-a7e0-016cea340bb6.webm', 4, '1701855', 154, now() - interval '118373 seconds'),
  ('c1c102ce-fa34-4c59-bb04-1354347d62d8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '23ecab45-38c6-4d4c-9cb8-94da61c4f2f5', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/23ecab45-38c6-4d4c-9cb8-94da61c4f2f5/c1c102ce-fa34-4c59-bb04-1354347d62d8.webm', 1, '3400607', 134, now() - interval '590730 seconds'),
  ('4444621c-61df-4b5d-a33b-76a0dd69495d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '23ecab45-38c6-4d4c-9cb8-94da61c4f2f5', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/23ecab45-38c6-4d4c-9cb8-94da61c4f2f5/4444621c-61df-4b5d-a33b-76a0dd69495d.webm', 2, '3361680', 104, now() - interval '605391 seconds'),
  ('142716b8-1cac-40b7-a8a9-2a6f0051e82c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '252c51aa-0370-436e-9783-a122bb43e623', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/252c51aa-0370-436e-9783-a122bb43e623/142716b8-1cac-40b7-a8a9-2a6f0051e82c.webm', 1, '824896', 76, now() - interval '582479 seconds'),
  ('b05a789e-239c-454d-be5e-3ccd6523d43b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2b6a0ba0-4235-4049-9b64-ba37409cdac1', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2b6a0ba0-4235-4049-9b64-ba37409cdac1/b05a789e-239c-454d-be5e-3ccd6523d43b.webm', 1, '448901', 150, now() - interval '95246 seconds'),
  ('d243fe9e-7136-4909-8988-5a9ed5be41fe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2b6a0ba0-4235-4049-9b64-ba37409cdac1', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2b6a0ba0-4235-4049-9b64-ba37409cdac1/d243fe9e-7136-4909-8988-5a9ed5be41fe.webm', 2, '3810311', 191, now() - interval '143665 seconds'),
  ('1c252cb8-5f34-4f5c-a8ca-c81e7a00cf2d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2b6a0ba0-4235-4049-9b64-ba37409cdac1', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2b6a0ba0-4235-4049-9b64-ba37409cdac1/1c252cb8-5f34-4f5c-a8ca-c81e7a00cf2d.webm', 3, '2247354', 165, now() - interval '350296 seconds'),
  ('e55e693a-fba5-4a2f-993f-708ec6c20aed', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2b6a0ba0-4235-4049-9b64-ba37409cdac1', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2b6a0ba0-4235-4049-9b64-ba37409cdac1/e55e693a-fba5-4a2f-993f-708ec6c20aed.webm', 4, '1634944', 49, now() - interval '46837 seconds'),
  ('e2959a4a-5100-4c6f-8b19-b06d13259ec6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '309c59cd-cbf2-4f6e-889a-8126617e6e3d', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/309c59cd-cbf2-4f6e-889a-8126617e6e3d/e2959a4a-5100-4c6f-8b19-b06d13259ec6.webm', 1, '1577461', 40, now() - interval '489352 seconds'),
  ('183c0b7b-8bc4-4119-ae3b-097a35cb22a2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '31ea0040-5f65-4557-8e95-13c02c956ebf', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/31ea0040-5f65-4557-8e95-13c02c956ebf/183c0b7b-8bc4-4119-ae3b-097a35cb22a2.webm', 1, '422983', 84, now() - interval '415209 seconds'),
  ('7ffd009f-bcf2-4797-aa7c-da811937094d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '31ea0040-5f65-4557-8e95-13c02c956ebf', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/31ea0040-5f65-4557-8e95-13c02c956ebf/7ffd009f-bcf2-4797-aa7c-da811937094d.webm', 2, '3307168', 140, now() - interval '589471 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('f1dcd866-9cf4-4215-8194-9bd3579a3ade', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '31ea0040-5f65-4557-8e95-13c02c956ebf', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/31ea0040-5f65-4557-8e95-13c02c956ebf/f1dcd866-9cf4-4215-8194-9bd3579a3ade.webm', 3, '1751904', 43, now() - interval '227545 seconds'),
  ('bfb60dd0-f0c8-4187-9025-e7171914945d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '327c8d23-0a16-41fe-af77-85829510ce6f', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/327c8d23-0a16-41fe-af77-85829510ce6f/bfb60dd0-f0c8-4187-9025-e7171914945d.webm', 1, '2840576', 74, now() - interval '539763 seconds'),
  ('13d286d8-854e-478c-a9a9-34560126e4b7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '34179a95-a530-4f7e-95fd-ca37d99b78ac', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/34179a95-a530-4f7e-95fd-ca37d99b78ac/13d286d8-854e-478c-a9a9-34560126e4b7.webm', 1, '2213884', 31, now() - interval '54923 seconds'),
  ('7acc4691-5c8a-4559-b30a-d03987bb6ebd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '34c04df2-0ef3-48a7-b47c-ee3f95ed1284', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/34c04df2-0ef3-48a7-b47c-ee3f95ed1284/7acc4691-5c8a-4559-b30a-d03987bb6ebd.webm', 1, '1718270', 54, now() - interval '72068 seconds'),
  ('d4cacf32-77e8-488e-aaf8-0a0e2d8da731', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '34c04df2-0ef3-48a7-b47c-ee3f95ed1284', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/34c04df2-0ef3-48a7-b47c-ee3f95ed1284/d4cacf32-77e8-488e-aaf8-0a0e2d8da731.webm', 2, '1831237', 129, now() - interval '381162 seconds'),
  ('56d3902e-700b-4b7f-83dd-b01c73aaef72', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '34c04df2-0ef3-48a7-b47c-ee3f95ed1284', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/34c04df2-0ef3-48a7-b47c-ee3f95ed1284/56d3902e-700b-4b7f-83dd-b01c73aaef72.webm', 3, '1204616', 135, now() - interval '285822 seconds'),
  ('bd64f346-6ecf-48e4-9afe-76841433437b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '35f71d88-27d7-49ef-acd7-a49996cfec49', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/35f71d88-27d7-49ef-acd7-a49996cfec49/bd64f346-6ecf-48e4-9afe-76841433437b.webm', 1, '1898104', 184, now() - interval '262718 seconds'),
  ('c4e8c778-16d8-4be1-85d0-19ea13eb645e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '361869ad-f4bf-46ba-acf5-2e191131655f', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/361869ad-f4bf-46ba-acf5-2e191131655f/c4e8c778-16d8-4be1-85d0-19ea13eb645e.webm', 1, '1205640', 56, now() - interval '158538 seconds'),
  ('ca2bc8cf-dc18-4797-83f2-08416df656a9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '38b4c17e-e5e8-445c-89ef-48efae858ec4', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/38b4c17e-e5e8-445c-89ef-48efae858ec4/ca2bc8cf-dc18-4797-83f2-08416df656a9.webm', 1, '1762673', 135, now() - interval '191963 seconds'),
  ('d17ee798-8f81-4429-adfd-10043e661d24', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '38b4c17e-e5e8-445c-89ef-48efae858ec4', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/38b4c17e-e5e8-445c-89ef-48efae858ec4/d17ee798-8f81-4429-adfd-10043e661d24.webm', 2, '2420361', 157, now() - interval '219644 seconds'),
  ('8d1dd07f-8e5c-483a-acfd-bdb4c335805c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3c0d3add-193f-4a81-b1a4-5b320db59fb5', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3c0d3add-193f-4a81-b1a4-5b320db59fb5/8d1dd07f-8e5c-483a-acfd-bdb4c335805c.webm', 1, '2644218', 67, now() - interval '445878 seconds'),
  ('0c44d33a-3df5-46b1-8b98-a1552c807a22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3c0d3add-193f-4a81-b1a4-5b320db59fb5', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3c0d3add-193f-4a81-b1a4-5b320db59fb5/0c44d33a-3df5-46b1-8b98-a1552c807a22.webm', 2, '3539551', 52, now() - interval '496905 seconds'),
  ('34f914ba-907a-4e8a-8339-59382a297f2c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3c0d3add-193f-4a81-b1a4-5b320db59fb5', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3c0d3add-193f-4a81-b1a4-5b320db59fb5/34f914ba-907a-4e8a-8339-59382a297f2c.webm', 3, '3092800', 157, now() - interval '89758 seconds'),
  ('fe3f13c3-f975-45b0-b269-09858df4cb49', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3c0d3add-193f-4a81-b1a4-5b320db59fb5', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3c0d3add-193f-4a81-b1a4-5b320db59fb5/fe3f13c3-f975-45b0-b269-09858df4cb49.webm', 4, '342238', 44, now() - interval '209164 seconds'),
  ('c14281cb-510b-419a-b326-33b00358564a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '3ce585cb-16cf-4277-9784-5d1a203d5081', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/3ce585cb-16cf-4277-9784-5d1a203d5081/c14281cb-510b-419a-b326-33b00358564a.webm', 1, '313240', 189, now() - interval '72834 seconds'),
  ('6939a14c-f389-4a4e-b8cd-af0e8132e48c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3d818330-6c14-4351-a598-6cc0042e49bc', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3d818330-6c14-4351-a598-6cc0042e49bc/6939a14c-f389-4a4e-b8cd-af0e8132e48c.webm', 1, '1333225', 48, now() - interval '239469 seconds'),
  ('75cf8dc5-6f04-497a-9997-46a2a3a880c6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3d818330-6c14-4351-a598-6cc0042e49bc', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3d818330-6c14-4351-a598-6cc0042e49bc/75cf8dc5-6f04-497a-9997-46a2a3a880c6.webm', 2, '3846464', 160, now() - interval '518831 seconds'),
  ('f31521bc-cc85-417c-878f-32d5abed6050', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3d818330-6c14-4351-a598-6cc0042e49bc', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3d818330-6c14-4351-a598-6cc0042e49bc/f31521bc-cc85-417c-878f-32d5abed6050.webm', 3, '946318', 50, now() - interval '134789 seconds'),
  ('f2e324af-9401-4e0a-9837-11baf26b99c1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3d818330-6c14-4351-a598-6cc0042e49bc', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3d818330-6c14-4351-a598-6cc0042e49bc/f2e324af-9401-4e0a-9837-11baf26b99c1.webm', 4, '2051403', 193, now() - interval '384410 seconds'),
  ('6e46988d-7e89-49fd-9eea-93e31dfba41d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3d818330-6c14-4351-a598-6cc0042e49bc', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3d818330-6c14-4351-a598-6cc0042e49bc/6e46988d-7e89-49fd-9eea-93e31dfba41d.webm', 5, '430736', 47, now() - interval '63353 seconds'),
  ('e11d3d5d-f6a2-49e6-bfed-15e741657f57', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3e0c4132-1300-4d20-8f34-57ba23c1b585', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3e0c4132-1300-4d20-8f34-57ba23c1b585/e11d3d5d-f6a2-49e6-bfed-15e741657f57.webm', 1, '739677', 60, now() - interval '456212 seconds'),
  ('6289bb69-7457-46cc-b9bb-349e0a5c51b1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3f1b6959-863e-4df8-8881-f6b3dccc17c6', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3f1b6959-863e-4df8-8881-f6b3dccc17c6/6289bb69-7457-46cc-b9bb-349e0a5c51b1.wav', 1, '1229349', 65, now() - interval '339177 seconds'),
  ('ae59b1f5-4a84-4b04-ade5-56fd1216a955', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3f1b6959-863e-4df8-8881-f6b3dccc17c6', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3f1b6959-863e-4df8-8881-f6b3dccc17c6/ae59b1f5-4a84-4b04-ade5-56fd1216a955.wav', 2, '3332786', 185, now() - interval '341645 seconds'),
  ('54539a10-cc67-4057-a07e-9d202004f52f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3f1b6959-863e-4df8-8881-f6b3dccc17c6', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3f1b6959-863e-4df8-8881-f6b3dccc17c6/54539a10-cc67-4057-a07e-9d202004f52f.wav', 3, '2848925', 45, now() - interval '75150 seconds'),
  ('89770449-398c-45ec-b786-3ebb8a433253', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3f1b6959-863e-4df8-8881-f6b3dccc17c6', 'Vocal guide (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3f1b6959-863e-4df8-8881-f6b3dccc17c6/89770449-398c-45ec-b786-3ebb8a433253.wav', 4, '1759275', 54, now() - interval '122627 seconds'),
  ('44e12b00-ab39-40e2-a4ab-eaa3540f988e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '401beaf8-e876-4f51-a6ac-b489fa1147a3', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/401beaf8-e876-4f51-a6ac-b489fa1147a3/44e12b00-ab39-40e2-a4ab-eaa3540f988e.webm', 1, '1969070', 136, now() - interval '494914 seconds'),
  ('53a7b4e2-60a4-42d7-a531-8658f5e28d92', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '4272b295-b2ab-4e27-8e80-8262bc54f4f4', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/4272b295-b2ab-4e27-8e80-8262bc54f4f4/53a7b4e2-60a4-42d7-a531-8658f5e28d92.wav', 1, '892858', 31, now() - interval '605113 seconds'),
  ('28681045-6a06-4aa0-bcd4-b9686cde1312', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '43f3a7a6-4622-4870-a15c-077f5e1c01b0', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/43f3a7a6-4622-4870-a15c-077f5e1c01b0/28681045-6a06-4aa0-bcd4-b9686cde1312.webm', 1, '1744367', 41, now() - interval '165825 seconds'),
  ('4cf427c4-6f5a-4d50-a740-4336ca507c8f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '463e4507-0673-4587-b46a-469c2b7ad030', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/463e4507-0673-4587-b46a-469c2b7ad030/4cf427c4-6f5a-4d50-a740-4336ca507c8f.webm', 1, '586336', 63, now() - interval '121166 seconds'),
  ('64199004-4c0b-4b80-97e7-d8568770fff6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '463e4507-0673-4587-b46a-469c2b7ad030', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/463e4507-0673-4587-b46a-469c2b7ad030/64199004-4c0b-4b80-97e7-d8568770fff6.webm', 2, '1190961', 59, now() - interval '88846 seconds'),
  ('9f905399-f29b-4999-8026-02459cef171e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '48e7e8c8-7b1d-4138-b3a8-be6540d71cd0', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/48e7e8c8-7b1d-4138-b3a8-be6540d71cd0/9f905399-f29b-4999-8026-02459cef171e.webm', 1, '653280', 94, now() - interval '246836 seconds'),
  ('34886c36-1e0c-4125-8a42-9329f51c5fe6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '496594d9-2450-483a-a7ad-f7a61a8a6766', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/496594d9-2450-483a-a7ad-f7a61a8a6766/34886c36-1e0c-4125-8a42-9329f51c5fe6.webm', 1, '1477378', 27, now() - interval '152215 seconds'),
  ('49c3d38e-d071-48aa-93e8-a23252b894b1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '496594d9-2450-483a-a7ad-f7a61a8a6766', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/496594d9-2450-483a-a7ad-f7a61a8a6766/49c3d38e-d071-48aa-93e8-a23252b894b1.webm', 2, '428461', 149, now() - interval '504483 seconds'),
  ('09c443d8-e502-4bb8-96d9-2399e182d165', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '496594d9-2450-483a-a7ad-f7a61a8a6766', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/496594d9-2450-483a-a7ad-f7a61a8a6766/09c443d8-e502-4bb8-96d9-2399e182d165.webm', 3, '3474591', 169, now() - interval '162053 seconds'),
  ('bd1e6d7b-e650-4077-a230-1304372ff247', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '496594d9-2450-483a-a7ad-f7a61a8a6766', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/496594d9-2450-483a-a7ad-f7a61a8a6766/bd1e6d7b-e650-4077-a230-1304372ff247.webm', 4, '408393', 68, now() - interval '128786 seconds'),
  ('e5d0747b-876a-4ed3-ab06-deb0d956d56d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '496594d9-2450-483a-a7ad-f7a61a8a6766', 'Practice Session (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/496594d9-2450-483a-a7ad-f7a61a8a6766/e5d0747b-876a-4ed3-ab06-deb0d956d56d.webm', 5, '262976', 130, now() - interval '330853 seconds'),
  ('c36f8fb9-8198-409a-b87c-86823eca9ac7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '49d864e8-8082-4eb2-a51d-18e42028af5f', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/49d864e8-8082-4eb2-a51d-18e42028af5f/c36f8fb9-8198-409a-b87c-86823eca9ac7.webm', 1, '426161', 111, now() - interval '413783 seconds'),
  ('9850c21b-cfc3-441c-98c0-994c795e2d93', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4a7d484f-1998-452d-894d-351e17789680', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4a7d484f-1998-452d-894d-351e17789680/9850c21b-cfc3-441c-98c0-994c795e2d93.webm', 1, '3286044', 138, now() - interval '506205 seconds'),
  ('1e62c901-bdd7-45a0-8447-4d02ece3ee58', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4a7d484f-1998-452d-894d-351e17789680', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4a7d484f-1998-452d-894d-351e17789680/1e62c901-bdd7-45a0-8447-4d02ece3ee58.webm', 2, '2817522', 136, now() - interval '294383 seconds'),
  ('ed7114f4-53e9-4904-91ce-75c2573d74ff', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4a7d484f-1998-452d-894d-351e17789680', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4a7d484f-1998-452d-894d-351e17789680/ed7114f4-53e9-4904-91ce-75c2573d74ff.webm', 3, '2160688', 143, now() - interval '541050 seconds'),
  ('ffb08e23-6ce6-4c31-9484-d11330e7e28a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4a7d484f-1998-452d-894d-351e17789680', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4a7d484f-1998-452d-894d-351e17789680/ffb08e23-6ce6-4c31-9484-d11330e7e28a.webm', 4, '1519716', 75, now() - interval '340202 seconds'),
  ('c369f6f2-e664-42f5-964f-a702d92372e8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4a7d484f-1998-452d-894d-351e17789680', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4a7d484f-1998-452d-894d-351e17789680/c369f6f2-e664-42f5-964f-a702d92372e8.webm', 5, '292004', 191, now() - interval '84172 seconds'),
  ('0a2b9f20-4969-4711-ada6-0dfafe7362fa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '4af5a091-26dd-42ff-955e-f0c8c773817f', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/4af5a091-26dd-42ff-955e-f0c8c773817f/0a2b9f20-4969-4711-ada6-0dfafe7362fa.webm', 1, '714060', 78, now() - interval '296699 seconds'),
  ('591b82b6-a9f2-4734-92c9-6205780f4a1a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4b8c0879-2813-4807-87c7-44f52d236af4', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4b8c0879-2813-4807-87c7-44f52d236af4/591b82b6-a9f2-4734-92c9-6205780f4a1a.webm', 1, '2399813', 172, now() - interval '468348 seconds'),
  ('f850d908-45cd-4548-a268-0975c2f26683', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '4bf799b0-bae8-497b-aa0e-ff2400bd00bb', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/4bf799b0-bae8-497b-aa0e-ff2400bd00bb/f850d908-45cd-4548-a268-0975c2f26683.webm', 1, '3191683', 127, now() - interval '401722 seconds'),
  ('3b9ac6a8-51bc-4858-85b8-141640957da7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '4c21b5b4-37bd-4c8b-a1fa-15a8d9cdb979', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/4c21b5b4-37bd-4c8b-a1fa-15a8d9cdb979/3b9ac6a8-51bc-4858-85b8-141640957da7.webm', 1, '295592', 97, now() - interval '397468 seconds'),
  ('3d8941c3-b2f9-472c-a0d5-fa6451d3b18e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4c8d3209-2043-4a1c-9c4a-121e639c8ae0', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4c8d3209-2043-4a1c-9c4a-121e639c8ae0/3d8941c3-b2f9-472c-a0d5-fa6451d3b18e.webm', 1, '866031', 64, now() - interval '450599 seconds'),
  ('68317c1e-859f-4497-b110-31b764f01aec', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '4c9d588f-5b9a-4589-96c0-51a20df29319', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/4c9d588f-5b9a-4589-96c0-51a20df29319/68317c1e-859f-4497-b110-31b764f01aec.webm', 1, '516202', 46, now() - interval '222537 seconds'),
  ('b9e745a3-d69e-46ac-9866-516859715667', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4d449eb0-1432-4549-a2c0-1ed27e1e8756', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4d449eb0-1432-4549-a2c0-1ed27e1e8756/b9e745a3-d69e-46ac-9866-516859715667.webm', 1, '3541523', 62, now() - interval '222982 seconds'),
  ('31eadd7d-99b5-4f6a-a6ea-9b49c08ee7f8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4d449eb0-1432-4549-a2c0-1ed27e1e8756', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4d449eb0-1432-4549-a2c0-1ed27e1e8756/31eadd7d-99b5-4f6a-a6ea-9b49c08ee7f8.webm', 2, '3382625', 32, now() - interval '310445 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('3b6a6b88-5fef-4fcf-99bc-cb305b6ee6c5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4d449eb0-1432-4549-a2c0-1ed27e1e8756', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4d449eb0-1432-4549-a2c0-1ed27e1e8756/3b6a6b88-5fef-4fcf-99bc-cb305b6ee6c5.webm', 3, '1331332', 83, now() - interval '188548 seconds'),
  ('54bbe224-5c83-45f6-82fd-75ce51a1759a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4d449eb0-1432-4549-a2c0-1ed27e1e8756', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4d449eb0-1432-4549-a2c0-1ed27e1e8756/54bbe224-5c83-45f6-82fd-75ce51a1759a.webm', 4, '1807305', 156, now() - interval '518053 seconds'),
  ('51b8a074-42c7-4e40-bbd2-bb40e1b1afc4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4d449eb0-1432-4549-a2c0-1ed27e1e8756', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4d449eb0-1432-4549-a2c0-1ed27e1e8756/51b8a074-42c7-4e40-bbd2-bb40e1b1afc4.webm', 5, '3399875', 28, now() - interval '40518 seconds'),
  ('8da4b051-1a76-4868-b50d-884109a8ee5d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4fc5f288-3b64-4b46-b29b-e6f6f5c19d58', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4fc5f288-3b64-4b46-b29b-e6f6f5c19d58/8da4b051-1a76-4868-b50d-884109a8ee5d.webm', 1, '2401196', 147, now() - interval '17605 seconds'),
  ('80943f3f-7d8f-46f9-bd8b-0b15cf68a3b8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4fc5f288-3b64-4b46-b29b-e6f6f5c19d58', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4fc5f288-3b64-4b46-b29b-e6f6f5c19d58/80943f3f-7d8f-46f9-bd8b-0b15cf68a3b8.webm', 2, '238285', 186, now() - interval '264552 seconds'),
  ('938a42fa-4ea9-4418-a404-b964aee3dd32', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '500abf82-eb5a-400a-86f5-d95a980cd938', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/500abf82-eb5a-400a-86f5-d95a980cd938/938a42fa-4ea9-4418-a404-b964aee3dd32.webm', 1, '1543351', 125, now() - interval '453938 seconds'),
  ('88c39c26-207a-445e-af94-3c304ae8a3c7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '500abf82-eb5a-400a-86f5-d95a980cd938', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/500abf82-eb5a-400a-86f5-d95a980cd938/88c39c26-207a-445e-af94-3c304ae8a3c7.webm', 2, '885987', 124, now() - interval '53097 seconds'),
  ('080bf3a2-423d-4532-997e-2bd8ad39ea74', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '500abf82-eb5a-400a-86f5-d95a980cd938', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/500abf82-eb5a-400a-86f5-d95a980cd938/080bf3a2-423d-4532-997e-2bd8ad39ea74.webm', 3, '3555964', 42, now() - interval '235612 seconds'),
  ('84443863-41bb-4985-952f-c7013eb1d6aa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '54d2c838-3d99-4fcd-8d77-40bc79f7d0c0', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/54d2c838-3d99-4fcd-8d77-40bc79f7d0c0/84443863-41bb-4985-952f-c7013eb1d6aa.webm', 1, '485685', 41, now() - interval '462344 seconds'),
  ('0fbf8372-9690-4264-a42c-f38612a6d010', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '564824cf-b4b0-4e9e-bd71-4b877667ae5e', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/564824cf-b4b0-4e9e-bd71-4b877667ae5e/0fbf8372-9690-4264-a42c-f38612a6d010.webm', 1, '239257', 183, now() - interval '540779 seconds'),
  ('4564be8b-1c60-4149-8ae7-939d45a33544', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5814dc63-0b88-4df2-bf7e-25eddca24a92', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5814dc63-0b88-4df2-bf7e-25eddca24a92/4564be8b-1c60-4149-8ae7-939d45a33544.webm', 1, '1214110', 120, now() - interval '399642 seconds'),
  ('a13c106c-fcc9-4f3e-ac98-1d7af32a194e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5814dc63-0b88-4df2-bf7e-25eddca24a92', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5814dc63-0b88-4df2-bf7e-25eddca24a92/a13c106c-fcc9-4f3e-ac98-1d7af32a194e.webm', 2, '1246024', 113, now() - interval '527847 seconds'),
  ('3d2a3ee3-e3be-4131-a1a1-f8931ebd88b3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5814dc63-0b88-4df2-bf7e-25eddca24a92', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5814dc63-0b88-4df2-bf7e-25eddca24a92/3d2a3ee3-e3be-4131-a1a1-f8931ebd88b3.webm', 3, '2793139', 43, now() - interval '218167 seconds'),
  ('831c94a4-0710-4188-86d2-799ed96dd30e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5a4978ef-cd0c-4d67-9592-ff9adf5fe103', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5a4978ef-cd0c-4d67-9592-ff9adf5fe103/831c94a4-0710-4188-86d2-799ed96dd30e.webm', 1, '1952977', 194, now() - interval '528725 seconds'),
  ('08a6d379-d3c9-4790-b445-4a41af54be09', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5a4978ef-cd0c-4d67-9592-ff9adf5fe103', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5a4978ef-cd0c-4d67-9592-ff9adf5fe103/08a6d379-d3c9-4790-b445-4a41af54be09.webm', 2, '2302513', 56, now() - interval '511551 seconds'),
  ('432512f6-d3e9-4bac-8535-f9d2a2800c4f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5e2b5865-aaa8-4e69-a6bc-d756f928596e', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5e2b5865-aaa8-4e69-a6bc-d756f928596e/432512f6-d3e9-4bac-8535-f9d2a2800c4f.wav', 1, '585348', 157, now() - interval '379805 seconds'),
  ('425b7d44-9687-4edc-ac5d-3ecc2dc8c3d9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5e2b5865-aaa8-4e69-a6bc-d756f928596e', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5e2b5865-aaa8-4e69-a6bc-d756f928596e/425b7d44-9687-4edc-ac5d-3ecc2dc8c3d9.wav', 2, '2006097', 113, now() - interval '120635 seconds'),
  ('13c7f56f-dfa9-48c5-a3ce-d24d98203971', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5e7995bf-d91c-43e2-b774-24fab07839fe', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5e7995bf-d91c-43e2-b774-24fab07839fe/13c7f56f-dfa9-48c5-a3ce-d24d98203971.webm', 1, '1584350', 106, now() - interval '460597 seconds'),
  ('e75fe672-ee86-49c0-b43b-af5c1160bf91', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5e7995bf-d91c-43e2-b774-24fab07839fe', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5e7995bf-d91c-43e2-b774-24fab07839fe/e75fe672-ee86-49c0-b43b-af5c1160bf91.webm', 2, '3065945', 117, now() - interval '295377 seconds'),
  ('237f4acd-f42c-46d8-ad47-4a592b6ec4ce', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5e7995bf-d91c-43e2-b774-24fab07839fe', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5e7995bf-d91c-43e2-b774-24fab07839fe/237f4acd-f42c-46d8-ad47-4a592b6ec4ce.webm', 3, '2074815', 96, now() - interval '232158 seconds'),
  ('c31ff984-b1c4-416c-ac25-49d71a671de3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '60655334-ace0-4fac-b42b-9312232cef36', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/60655334-ace0-4fac-b42b-9312232cef36/c31ff984-b1c4-416c-ac25-49d71a671de3.webm', 1, '2252042', 175, now() - interval '294596 seconds'),
  ('3c5db744-ff40-4621-a07f-be30b8b98841', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '60655334-ace0-4fac-b42b-9312232cef36', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/60655334-ace0-4fac-b42b-9312232cef36/3c5db744-ff40-4621-a07f-be30b8b98841.webm', 2, '409157', 185, now() - interval '503816 seconds'),
  ('297be31f-dc1e-4aab-a65f-55defa3de51d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3/297be31f-dc1e-4aab-a65f-55defa3de51d.webm', 1, '3734195', 79, now() - interval '20230 seconds'),
  ('7a098221-10d3-4281-9982-a0ce0879d84a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3/7a098221-10d3-4281-9982-a0ce0879d84a.webm', 2, '3453474', 135, now() - interval '299077 seconds'),
  ('fe9aea38-a810-44b6-9295-3177d645078c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3/fe9aea38-a810-44b6-9295-3177d645078c.webm', 3, '3917066', 60, now() - interval '475022 seconds'),
  ('8e25ae70-cfa8-4201-8c29-3bb7202bb553', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3/8e25ae70-cfa8-4201-8c29-3bb7202bb553.webm', 4, '2407319', 112, now() - interval '531912 seconds'),
  ('a600bd12-d906-4353-ab5a-d2e4a4c8ee56', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3', 'First Take (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/61e6d9e6-c18a-4ac7-9d90-5d0389b67dd3/a600bd12-d906-4353-ab5a-d2e4a4c8ee56.webm', 5, '540901', 110, now() - interval '411784 seconds'),
  ('a3f8ba76-ca83-4581-b23b-1e095ed9d839', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '62d411ef-754a-411f-be1c-1e9fdf4ffc15', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/62d411ef-754a-411f-be1c-1e9fdf4ffc15/a3f8ba76-ca83-4581-b23b-1e095ed9d839.webm', 1, '2836940', 138, now() - interval '267364 seconds'),
  ('52be8af8-bcc3-4905-ae26-3cbb96053c30', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '62d411ef-754a-411f-be1c-1e9fdf4ffc15', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/62d411ef-754a-411f-be1c-1e9fdf4ffc15/52be8af8-bcc3-4905-ae26-3cbb96053c30.webm', 2, '527104', 41, now() - interval '94578 seconds'),
  ('737e3180-f0b3-4efb-9447-986464396318', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '62d411ef-754a-411f-be1c-1e9fdf4ffc15', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/62d411ef-754a-411f-be1c-1e9fdf4ffc15/737e3180-f0b3-4efb-9447-986464396318.webm', 3, '580378', 148, now() - interval '197143 seconds'),
  ('fcbd0bbb-39bd-4fc1-8f60-3e7ebcdd3a49', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '62d411ef-754a-411f-be1c-1e9fdf4ffc15', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/62d411ef-754a-411f-be1c-1e9fdf4ffc15/fcbd0bbb-39bd-4fc1-8f60-3e7ebcdd3a49.webm', 4, '1536816', 92, now() - interval '596020 seconds'),
  ('f3b826ff-2824-4b3a-be87-8bfb8a0b1793', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6665be0b-05e2-4a2e-82e8-2714f623e515', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6665be0b-05e2-4a2e-82e8-2714f623e515/f3b826ff-2824-4b3a-be87-8bfb8a0b1793.wav', 1, '1937129', 38, now() - interval '70358 seconds'),
  ('8df715b1-0b63-47d2-bdfd-fbc8c24bbcec', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '688cc255-dbe2-4508-8745-c930dd5c2de0', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/688cc255-dbe2-4508-8745-c930dd5c2de0/8df715b1-0b63-47d2-bdfd-fbc8c24bbcec.webm', 1, '1027241', 114, now() - interval '340940 seconds'),
  ('2d836295-7279-4779-a856-e3cbcd40e50f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '68d97e82-659e-4d02-8f12-0effebc3f6ec', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/68d97e82-659e-4d02-8f12-0effebc3f6ec/2d836295-7279-4779-a856-e3cbcd40e50f.webm', 1, '2554905', 177, now() - interval '532880 seconds'),
  ('7c7aea26-1405-4700-a298-2fae434ffd5d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '6b28944c-af09-40bd-af75-ca2f32ad6b55', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/6b28944c-af09-40bd-af75-ca2f32ad6b55/7c7aea26-1405-4700-a298-2fae434ffd5d.webm', 1, '1242700', 169, now() - interval '100755 seconds'),
  ('903eb6ca-648e-45fc-8886-5fd10c6a56da', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '6e884403-fa12-4e56-a8b3-442f31c3d3bb', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/6e884403-fa12-4e56-a8b3-442f31c3d3bb/903eb6ca-648e-45fc-8886-5fd10c6a56da.webm', 1, '1008177', 51, now() - interval '539100 seconds'),
  ('c9c88b95-4547-440a-bf24-fc8060e96950', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6ec66bce-b190-4546-995a-c21444ed98c8', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6ec66bce-b190-4546-995a-c21444ed98c8/c9c88b95-4547-440a-bf24-fc8060e96950.webm', 1, '1908902', 184, now() - interval '450959 seconds'),
  ('6fd44b56-4efd-4e43-9cdd-8d10ec7e9c0e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6ec66bce-b190-4546-995a-c21444ed98c8', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6ec66bce-b190-4546-995a-c21444ed98c8/6fd44b56-4efd-4e43-9cdd-8d10ec7e9c0e.webm', 2, '2578945', 183, now() - interval '419370 seconds'),
  ('2a2120bf-07b9-4136-9a97-0fab954d780b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6ec66bce-b190-4546-995a-c21444ed98c8', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6ec66bce-b190-4546-995a-c21444ed98c8/2a2120bf-07b9-4136-9a97-0fab954d780b.webm', 3, '3724262', 154, now() - interval '544967 seconds'),
  ('0c42c364-dc6d-40c1-aee9-426ae562734d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '6f6019d8-a3e0-49b3-9b67-c7a0b87dae2c', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/6f6019d8-a3e0-49b3-9b67-c7a0b87dae2c/0c42c364-dc6d-40c1-aee9-426ae562734d.webm', 1, '1336893', 78, now() - interval '229932 seconds'),
  ('2992e286-cf63-4591-8dfa-26c6210be385', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '6f6019d8-a3e0-49b3-9b67-c7a0b87dae2c', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/6f6019d8-a3e0-49b3-9b67-c7a0b87dae2c/2992e286-cf63-4591-8dfa-26c6210be385.webm', 2, '1233232', 155, now() - interval '454049 seconds'),
  ('a1132c77-90d6-4f7e-97fb-e63004795ab0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '73e872dc-a530-4cdf-90b8-9b9786adcbac', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/73e872dc-a530-4cdf-90b8-9b9786adcbac/a1132c77-90d6-4f7e-97fb-e63004795ab0.webm', 1, '391704', 42, now() - interval '272324 seconds'),
  ('f5f68e6e-6f44-4b71-b1ad-36ef8d49a8ae', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '73e872dc-a530-4cdf-90b8-9b9786adcbac', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/73e872dc-a530-4cdf-90b8-9b9786adcbac/f5f68e6e-6f44-4b71-b1ad-36ef8d49a8ae.webm', 2, '1516166', 156, now() - interval '103123 seconds'),
  ('00de30bd-8b57-42db-a5e6-0c3c725a805c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '73e872dc-a530-4cdf-90b8-9b9786adcbac', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/73e872dc-a530-4cdf-90b8-9b9786adcbac/00de30bd-8b57-42db-a5e6-0c3c725a805c.webm', 3, '2155303', 60, now() - interval '355599 seconds'),
  ('fe3c4d2a-3e0c-4df2-af1c-d8267f7a5d77', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '76e829cc-a95a-4a66-86a1-15643a4ce3b0', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/76e829cc-a95a-4a66-86a1-15643a4ce3b0/fe3c4d2a-3e0c-4df2-af1c-d8267f7a5d77.webm', 1, '2267907', 39, now() - interval '231568 seconds'),
  ('a22dc40f-e068-4b28-8467-2d968a234710', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7736e3be-73b9-47bf-82f6-cb2d45df209e', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7736e3be-73b9-47bf-82f6-cb2d45df209e/a22dc40f-e068-4b28-8467-2d968a234710.webm', 1, '3231798', 188, now() - interval '139986 seconds'),
  ('3101f5e2-8f87-43d0-b1f4-d8df96174b55', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7736e3be-73b9-47bf-82f6-cb2d45df209e', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7736e3be-73b9-47bf-82f6-cb2d45df209e/3101f5e2-8f87-43d0-b1f4-d8df96174b55.webm', 2, '658130', 137, now() - interval '519400 seconds'),
  ('25931f44-b141-436f-bb83-d5e0a2c6fcf8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7853b03d-27f5-4db5-86e9-1ad840905d50', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7853b03d-27f5-4db5-86e9-1ad840905d50/25931f44-b141-436f-bb83-d5e0a2c6fcf8.webm', 1, '3589257', 59, now() - interval '11417 seconds'),
  ('d8e13fcc-9315-4723-9f3d-327844684b91', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7853b03d-27f5-4db5-86e9-1ad840905d50', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7853b03d-27f5-4db5-86e9-1ad840905d50/d8e13fcc-9315-4723-9f3d-327844684b91.webm', 2, '2658391', 185, now() - interval '166218 seconds'),
  ('af67955a-9d39-4020-baa9-bb0195c54a8c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7853b03d-27f5-4db5-86e9-1ad840905d50', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7853b03d-27f5-4db5-86e9-1ad840905d50/af67955a-9d39-4020-baa9-bb0195c54a8c.webm', 3, '1353324', 83, now() - interval '599993 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('f9515982-6db0-46eb-919e-e4a69419485a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7853b03d-27f5-4db5-86e9-1ad840905d50', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7853b03d-27f5-4db5-86e9-1ad840905d50/f9515982-6db0-46eb-919e-e4a69419485a.webm', 4, '3719583', 63, now() - interval '322684 seconds'),
  ('f180a374-b078-4fb7-bf8e-8094dc8aa80d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7853b03d-27f5-4db5-86e9-1ad840905d50', 'Acoustic draft (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7853b03d-27f5-4db5-86e9-1ad840905d50/f180a374-b078-4fb7-bf8e-8094dc8aa80d.webm', 5, '624941', 162, now() - interval '356128 seconds'),
  ('47b85402-12af-448f-b369-e578b6e75cfc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '79b7777a-924c-416f-8257-1e1e6d412413', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/79b7777a-924c-416f-8257-1e1e6d412413/47b85402-12af-448f-b369-e578b6e75cfc.webm', 1, '1867066', 55, now() - interval '302705 seconds'),
  ('bb4f635b-46ee-4227-b900-abd8bafb3966', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '79b7777a-924c-416f-8257-1e1e6d412413', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/79b7777a-924c-416f-8257-1e1e6d412413/bb4f635b-46ee-4227-b900-abd8bafb3966.webm', 2, '3746142', 172, now() - interval '313321 seconds'),
  ('5248a179-9e77-4e20-9beb-aef4964f9633', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '79b7777a-924c-416f-8257-1e1e6d412413', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/79b7777a-924c-416f-8257-1e1e6d412413/5248a179-9e77-4e20-9beb-aef4964f9633.webm', 3, '3354076', 151, now() - interval '158054 seconds'),
  ('d6a56fbe-7616-483b-9d12-4202fcf3b4f6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '79b7777a-924c-416f-8257-1e1e6d412413', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/79b7777a-924c-416f-8257-1e1e6d412413/d6a56fbe-7616-483b-9d12-4202fcf3b4f6.webm', 4, '1051032', 126, now() - interval '349879 seconds'),
  ('38bd6570-1610-4e12-8275-f1cbda12230c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '79b7777a-924c-416f-8257-1e1e6d412413', 'Acoustic draft (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/79b7777a-924c-416f-8257-1e1e6d412413/38bd6570-1610-4e12-8275-f1cbda12230c.webm', 5, '1292121', 159, now() - interval '376415 seconds'),
  ('f024b82c-70a1-49e8-8728-b8c4753ceed5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a4925a8-903b-4a47-827c-4668a5f28f55', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7a4925a8-903b-4a47-827c-4668a5f28f55/f024b82c-70a1-49e8-8728-b8c4753ceed5.webm', 1, '2980354', 155, now() - interval '601907 seconds'),
  ('c632a617-b69a-4013-abaa-2eb85590ca99', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a4925a8-903b-4a47-827c-4668a5f28f55', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7a4925a8-903b-4a47-827c-4668a5f28f55/c632a617-b69a-4013-abaa-2eb85590ca99.webm', 2, '3172564', 28, now() - interval '605763 seconds'),
  ('abde27e6-84bc-465e-8ed1-e9451083574f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a623294-5c32-4d59-918c-0b08251f3306', 'Full run-through 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7a623294-5c32-4d59-918c-0b08251f3306/abde27e6-84bc-465e-8ed1-e9451083574f.webm', 1, '2936454', 155, now() - interval '218178 seconds'),
  ('ddde501c-d4d3-49df-a377-a76e175b50ea', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a623294-5c32-4d59-918c-0b08251f3306', 'Full run-through 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7a623294-5c32-4d59-918c-0b08251f3306/ddde501c-d4d3-49df-a377-a76e175b50ea.webm', 2, '1401937', 66, now() - interval '552711 seconds'),
  ('3e4e9f74-39ef-4dd2-9540-afe9541e9505', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7ac6d2a4-1abc-492c-ad2e-a97ecabc1472', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7ac6d2a4-1abc-492c-ad2e-a97ecabc1472/3e4e9f74-39ef-4dd2-9540-afe9541e9505.webm', 1, '3165120', 68, now() - interval '184964 seconds'),
  ('eb471f43-669b-4ebf-9caf-9145b5b9e5ff', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '7af4d9c2-cd2d-4909-a275-a9d2887e92e8', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/7af4d9c2-cd2d-4909-a275-a9d2887e92e8/eb471f43-669b-4ebf-9caf-9145b5b9e5ff.webm', 1, '1495276', 70, now() - interval '495700 seconds'),
  ('3b9d1ba6-9d34-45fe-813d-6b8779b30fb6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '7af4d9c2-cd2d-4909-a275-a9d2887e92e8', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/7af4d9c2-cd2d-4909-a275-a9d2887e92e8/3b9d1ba6-9d34-45fe-813d-6b8779b30fb6.webm', 2, '3008934', 55, now() - interval '400571 seconds'),
  ('5d803552-ab17-490a-be5d-b67932ca03d9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '7af4d9c2-cd2d-4909-a275-a9d2887e92e8', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/7af4d9c2-cd2d-4909-a275-a9d2887e92e8/5d803552-ab17-490a-be5d-b67932ca03d9.webm', 3, '2670568', 124, now() - interval '174048 seconds'),
  ('c5a1e42e-0288-488f-a850-28ed6dc0438f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '7af4d9c2-cd2d-4909-a275-a9d2887e92e8', 'Vocal guide (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/7af4d9c2-cd2d-4909-a275-a9d2887e92e8/c5a1e42e-0288-488f-a850-28ed6dc0438f.webm', 4, '611680', 107, now() - interval '252420 seconds'),
  ('e3a51685-987a-4bc9-9427-b757569fc211', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7b8bed0f-89fe-4879-bb58-fddd9bb5edbd', 'Rehearsal Take 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7b8bed0f-89fe-4879-bb58-fddd9bb5edbd/e3a51685-987a-4bc9-9427-b757569fc211.webm', 1, '1865854', 26, now() - interval '383946 seconds'),
  ('0366a1a9-8ff1-43c4-837d-d6e1e25b13ea', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7b8bed0f-89fe-4879-bb58-fddd9bb5edbd', 'Rehearsal Take 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7b8bed0f-89fe-4879-bb58-fddd9bb5edbd/0366a1a9-8ff1-43c4-837d-d6e1e25b13ea.webm', 2, '387045', 186, now() - interval '17077 seconds'),
  ('7b6c7e5c-cc33-468a-82b8-6b473a92895e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7b8bed0f-89fe-4879-bb58-fddd9bb5edbd', 'Rehearsal Take 3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7b8bed0f-89fe-4879-bb58-fddd9bb5edbd/7b6c7e5c-cc33-468a-82b8-6b473a92895e.webm', 3, '2433931', 166, now() - interval '50015 seconds'),
  ('7098d525-9449-4741-a2ab-fd077f56788c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7b8bed0f-89fe-4879-bb58-fddd9bb5edbd', 'Rehearsal Take 4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7b8bed0f-89fe-4879-bb58-fddd9bb5edbd/7098d525-9449-4741-a2ab-fd077f56788c.webm', 4, '1628343', 48, now() - interval '105639 seconds'),
  ('b5e7aed0-7bf5-493c-9442-172b1b6f53bb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7b8bed0f-89fe-4879-bb58-fddd9bb5edbd', 'Rehearsal Take 5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7b8bed0f-89fe-4879-bb58-fddd9bb5edbd/b5e7aed0-7bf5-493c-9442-172b1b6f53bb.webm', 5, '2526030', 183, now() - interval '131063 seconds'),
  ('ad133469-9429-4f9a-bfb9-ff0ffb552aa3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7d602ece-2704-4f8d-9ab0-84812520a0f7', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7d602ece-2704-4f8d-9ab0-84812520a0f7/ad133469-9429-4f9a-bfb9-ff0ffb552aa3.webm', 1, '3722859', 119, now() - interval '238405 seconds'),
  ('6132d472-0400-4372-a210-7f8f5fc56a72', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7d602ece-2704-4f8d-9ab0-84812520a0f7', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7d602ece-2704-4f8d-9ab0-84812520a0f7/6132d472-0400-4372-a210-7f8f5fc56a72.webm', 2, '2084616', 93, now() - interval '452935 seconds'),
  ('79eb8dfd-286c-4ab8-b6d0-ad93b700ac19', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7e720c5c-3cad-42f9-8547-e3df89980fab', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7e720c5c-3cad-42f9-8547-e3df89980fab/79eb8dfd-286c-4ab8-b6d0-ad93b700ac19.webm', 1, '1418491', 150, now() - interval '79095 seconds'),
  ('cb8ea818-93cc-47c1-8d75-64de0657fc8a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7e720c5c-3cad-42f9-8547-e3df89980fab', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7e720c5c-3cad-42f9-8547-e3df89980fab/cb8ea818-93cc-47c1-8d75-64de0657fc8a.webm', 2, '1030771', 67, now() - interval '164983 seconds'),
  ('85c77940-e35b-437b-9236-9ccd9d8c1a44', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7e720c5c-3cad-42f9-8547-e3df89980fab', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7e720c5c-3cad-42f9-8547-e3df89980fab/85c77940-e35b-437b-9236-9ccd9d8c1a44.webm', 3, '3676707', 60, now() - interval '197589 seconds'),
  ('95804cec-eebc-42dc-a654-3738f6df57d4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7e720c5c-3cad-42f9-8547-e3df89980fab', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7e720c5c-3cad-42f9-8547-e3df89980fab/95804cec-eebc-42dc-a654-3738f6df57d4.webm', 4, '872344', 140, now() - interval '280693 seconds'),
  ('f3a2b8e8-a4fb-4fa8-b0d9-2384267e5827', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7fb78c0f-e49f-459d-b39b-7d3c1a7fc928', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7fb78c0f-e49f-459d-b39b-7d3c1a7fc928/f3a2b8e8-a4fb-4fa8-b0d9-2384267e5827.webm', 1, '697104', 119, now() - interval '362629 seconds'),
  ('24dbad7c-fb95-4bbd-9f15-731527c9a482', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7fb78c0f-e49f-459d-b39b-7d3c1a7fc928', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7fb78c0f-e49f-459d-b39b-7d3c1a7fc928/24dbad7c-fb95-4bbd-9f15-731527c9a482.webm', 2, '1117384', 66, now() - interval '559336 seconds'),
  ('c196e92e-6e8e-48b2-8f97-3d73a1221342', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '81cbca2c-296b-4c40-945e-5f5b6586140a', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/81cbca2c-296b-4c40-945e-5f5b6586140a/c196e92e-6e8e-48b2-8f97-3d73a1221342.webm', 1, '2062034', 58, now() - interval '68636 seconds'),
  ('a634fcfd-d83c-4b5e-87df-2cc9f4b8a37f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/a634fcfd-d83c-4b5e-87df-2cc9f4b8a37f.webm', 1, '1949320', 46, now() - interval '304091 seconds'),
  ('eb8b07b4-db23-47c7-914d-70d77129ac39', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/eb8b07b4-db23-47c7-914d-70d77129ac39.webm', 2, '1056688', 49, now() - interval '289270 seconds'),
  ('8677f6b8-bd83-4987-a50b-9e13aa3549f3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/8677f6b8-bd83-4987-a50b-9e13aa3549f3.webm', 3, '2188175', 117, now() - interval '488946 seconds'),
  ('6bf66443-f93f-428a-bf83-e8b45667ae68', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/6bf66443-f93f-428a-bf83-e8b45667ae68.webm', 4, '305868', 133, now() - interval '363301 seconds'),
  ('f7dc9cd1-28c7-4e85-918e-2cf34f9cf803', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/f7dc9cd1-28c7-4e85-918e-2cf34f9cf803.webm', 5, '3240722', 126, now() - interval '114400 seconds'),
  ('d798b92e-c619-4c8a-ad5d-7c20d0505098', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/d798b92e-c619-4c8a-ad5d-7c20d0505098.webm', 6, '1770093', 116, now() - interval '115713 seconds'),
  ('b837bd48-b3b9-4eec-bd26-821577ccd8f5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/b837bd48-b3b9-4eec-bd26-821577ccd8f5.webm', 7, '854124', 44, now() - interval '73339 seconds'),
  ('0867646d-3d1a-4dcc-8491-ae29be7ffdf5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/0867646d-3d1a-4dcc-8491-ae29be7ffdf5.webm', 8, '3309385', 113, now() - interval '614928 seconds'),
  ('1685e54e-1043-4bd0-a603-62eb3f8894eb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/1685e54e-1043-4bd0-a603-62eb3f8894eb.webm', 9, '577089', 172, now() - interval '68501 seconds'),
  ('489dec85-574f-475d-8a80-9885940598c5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 10', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/489dec85-574f-475d-8a80-9885940598c5.webm', 10, '1787430', 112, now() - interval '69033 seconds'),
  ('81178478-908b-4191-ab54-bbec8e11ad17', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/81178478-908b-4191-ab54-bbec8e11ad17.webm', 11, '2366308', 178, now() - interval '599671 seconds'),
  ('e4825a2c-f775-4a34-b1a0-740853d98cfc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '82e4ec5e-1994-4a2e-a104-758bbdf74f3b', 'Practice Session 12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/82e4ec5e-1994-4a2e-a104-758bbdf74f3b/e4825a2c-f775-4a34-b1a0-740853d98cfc.webm', 12, '1578984', 74, now() - interval '57850 seconds'),
  ('84e86a81-0758-4373-8409-67a6be47c699', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '850e5863-98ee-46e5-a244-94873f04d45a', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/850e5863-98ee-46e5-a244-94873f04d45a/84e86a81-0758-4373-8409-67a6be47c699.webm', 1, '354556', 49, now() - interval '201398 seconds'),
  ('a5f5a26a-ccf3-492b-8d0c-a0575869ab86', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8581ca80-dd7f-4d29-bfb7-6b9837c99e1b', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8581ca80-dd7f-4d29-bfb7-6b9837c99e1b/a5f5a26a-ccf3-492b-8d0c-a0575869ab86.webm', 1, '1714441', 133, now() - interval '320421 seconds'),
  ('77f33cbf-8e7a-4ae8-a5ec-2203bc0b2e88', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8581ca80-dd7f-4d29-bfb7-6b9837c99e1b', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8581ca80-dd7f-4d29-bfb7-6b9837c99e1b/77f33cbf-8e7a-4ae8-a5ec-2203bc0b2e88.webm', 2, '335380', 52, now() - interval '499795 seconds'),
  ('fc3ef379-29b0-49dc-8a1c-297d93318e6d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8581ca80-dd7f-4d29-bfb7-6b9837c99e1b', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8581ca80-dd7f-4d29-bfb7-6b9837c99e1b/fc3ef379-29b0-49dc-8a1c-297d93318e6d.webm', 3, '630255', 77, now() - interval '324007 seconds'),
  ('9a93f248-da24-4ddf-a5b6-796e5e35fcf4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '859b2484-c6ab-4e12-a5c1-caf7a1004d86', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/859b2484-c6ab-4e12-a5c1-caf7a1004d86/9a93f248-da24-4ddf-a5b6-796e5e35fcf4.webm', 1, '1818258', 118, now() - interval '22096 seconds'),
  ('0f987600-32fc-44c6-a49c-505320a4b379', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '859b2484-c6ab-4e12-a5c1-caf7a1004d86', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/859b2484-c6ab-4e12-a5c1-caf7a1004d86/0f987600-32fc-44c6-a49c-505320a4b379.webm', 2, '3474942', 179, now() - interval '519997 seconds'),
  ('83a02393-f785-49e9-8ef4-16f13a7fbcd2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '859b2484-c6ab-4e12-a5c1-caf7a1004d86', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/859b2484-c6ab-4e12-a5c1-caf7a1004d86/83a02393-f785-49e9-8ef4-16f13a7fbcd2.webm', 3, '1454855', 96, now() - interval '306814 seconds'),
  ('5709fd4e-0edd-4c57-93bc-3df37f34efed', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '8d07a63a-5c18-4fa3-bf58-403b451b3bba', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/8d07a63a-5c18-4fa3-bf58-403b451b3bba/5709fd4e-0edd-4c57-93bc-3df37f34efed.wav', 1, '3847928', 157, now() - interval '472092 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('d47e6e39-22b9-4dd7-8b4a-c5fc37638cf7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '8d07a63a-5c18-4fa3-bf58-403b451b3bba', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/8d07a63a-5c18-4fa3-bf58-403b451b3bba/d47e6e39-22b9-4dd7-8b4a-c5fc37638cf7.wav', 2, '3542472', 40, now() - interval '430740 seconds'),
  ('79d1b6fd-1dd4-4787-ac28-9ec10c53ad7d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '8d07a63a-5c18-4fa3-bf58-403b451b3bba', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/8d07a63a-5c18-4fa3-bf58-403b451b3bba/79d1b6fd-1dd4-4787-ac28-9ec10c53ad7d.wav', 3, '1497761', 192, now() - interval '458678 seconds'),
  ('d3ed1822-aec0-44a2-bb66-1d9603212d99', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8eb2318b-00a4-479a-8475-2cfd1db20ca2', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8eb2318b-00a4-479a-8475-2cfd1db20ca2/d3ed1822-aec0-44a2-bb66-1d9603212d99.webm', 1, '936250', 44, now() - interval '458335 seconds'),
  ('d4bbca49-3400-4760-bd4b-a63fc8a51b61', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8eb2318b-00a4-479a-8475-2cfd1db20ca2', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8eb2318b-00a4-479a-8475-2cfd1db20ca2/d4bbca49-3400-4760-bd4b-a63fc8a51b61.webm', 2, '2299507', 158, now() - interval '50096 seconds'),
  ('dc10af38-6a1a-4763-973b-ebf317990652', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9091d073-e7c5-4c7b-b06c-fc9a3f641989', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9091d073-e7c5-4c7b-b06c-fc9a3f641989/dc10af38-6a1a-4763-973b-ebf317990652.webm', 1, '1783685', 157, now() - interval '389760 seconds'),
  ('3506e271-6501-46d9-9c1b-cc705a74f499', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9091d073-e7c5-4c7b-b06c-fc9a3f641989', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9091d073-e7c5-4c7b-b06c-fc9a3f641989/3506e271-6501-46d9-9c1b-cc705a74f499.webm', 2, '2858186', 138, now() - interval '146336 seconds'),
  ('c5b3a2d9-d6a9-4f3a-9058-6d324749a0ec', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9091d073-e7c5-4c7b-b06c-fc9a3f641989', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9091d073-e7c5-4c7b-b06c-fc9a3f641989/c5b3a2d9-d6a9-4f3a-9058-6d324749a0ec.webm', 3, '2606903', 83, now() - interval '225984 seconds'),
  ('339bf807-afe6-456c-9714-413e6766c4a9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9091d073-e7c5-4c7b-b06c-fc9a3f641989', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9091d073-e7c5-4c7b-b06c-fc9a3f641989/339bf807-afe6-456c-9714-413e6766c4a9.webm', 4, '3711489', 156, now() - interval '216805 seconds'),
  ('b5658051-90f4-45f9-91d8-cae08f907132', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9091d073-e7c5-4c7b-b06c-fc9a3f641989', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9091d073-e7c5-4c7b-b06c-fc9a3f641989/b5658051-90f4-45f9-91d8-cae08f907132.webm', 5, '348357', 169, now() - interval '613677 seconds'),
  ('97c1f138-8b4b-4250-9532-2824c2035534', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '960977b7-955b-4165-ae27-117ec7735d77', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/960977b7-955b-4165-ae27-117ec7735d77/97c1f138-8b4b-4250-9532-2824c2035534.wav', 1, '1080360', 44, now() - interval '211112 seconds'),
  ('a81e0bc9-ab50-40f9-8f77-828f5c76bd8f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '960977b7-955b-4165-ae27-117ec7735d77', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/960977b7-955b-4165-ae27-117ec7735d77/a81e0bc9-ab50-40f9-8f77-828f5c76bd8f.wav', 2, '1323841', 99, now() - interval '368830 seconds'),
  ('ad6a1f2e-ed64-4764-bd38-38310d9d9bac', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '969aa310-f2e6-486f-81e2-a41f829c99cc', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/969aa310-f2e6-486f-81e2-a41f829c99cc/ad6a1f2e-ed64-4764-bd38-38310d9d9bac.webm', 1, '3653068', 135, now() - interval '183562 seconds'),
  ('01b3c256-9f4a-42c1-8a8c-6e8a2f0f6c2c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '988bfa54-345c-4824-94a5-d0ab5b6c09e0', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/988bfa54-345c-4824-94a5-d0ab5b6c09e0/01b3c256-9f4a-42c1-8a8c-6e8a2f0f6c2c.webm', 1, '725036', 183, now() - interval '16696 seconds'),
  ('92d8cbbc-4bc2-4119-9cb0-04b7e78f30f2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '988f55e9-59e9-4256-9a83-68c61bc1fa6f', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/988f55e9-59e9-4256-9a83-68c61bc1fa6f/92d8cbbc-4bc2-4119-9cb0-04b7e78f30f2.webm', 1, '224270', 63, now() - interval '34399 seconds'),
  ('c9222edd-d5a3-436f-877a-66138dd1919f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '988f55e9-59e9-4256-9a83-68c61bc1fa6f', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/988f55e9-59e9-4256-9a83-68c61bc1fa6f/c9222edd-d5a3-436f-877a-66138dd1919f.webm', 2, '1451370', 28, now() - interval '438358 seconds'),
  ('f355a919-bded-4a2e-ac2a-78b7099a9b81', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '988f55e9-59e9-4256-9a83-68c61bc1fa6f', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/988f55e9-59e9-4256-9a83-68c61bc1fa6f/f355a919-bded-4a2e-ac2a-78b7099a9b81.webm', 3, '1078933', 123, now() - interval '220308 seconds'),
  ('3e85210a-3b99-4566-842c-2a13c3d417d1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '988f55e9-59e9-4256-9a83-68c61bc1fa6f', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/988f55e9-59e9-4256-9a83-68c61bc1fa6f/3e85210a-3b99-4566-842c-2a13c3d417d1.webm', 4, '2929455', 95, now() - interval '206756 seconds'),
  ('acf561e7-e749-4a3d-902e-a4c61e52421f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '990ea21b-4931-4595-9b99-dd254281fb84', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/990ea21b-4931-4595-9b99-dd254281fb84/acf561e7-e749-4a3d-902e-a4c61e52421f.wav', 1, '859292', 107, now() - interval '485509 seconds'),
  ('ecc7209c-aed4-48b9-8e53-604aec7532ca', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '990ea21b-4931-4595-9b99-dd254281fb84', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/990ea21b-4931-4595-9b99-dd254281fb84/ecc7209c-aed4-48b9-8e53-604aec7532ca.wav', 2, '537883', 160, now() - interval '459463 seconds'),
  ('f5585bf3-c7f7-4976-854b-589893d16deb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9933b5c6-74e0-4bf8-a005-31cca1ffabb0', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9933b5c6-74e0-4bf8-a005-31cca1ffabb0/f5585bf3-c7f7-4976-854b-589893d16deb.webm', 1, '3638986', 88, now() - interval '478191 seconds'),
  ('393bb8f2-06b6-4a42-ad02-564ef8f4fc14', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9933b5c6-74e0-4bf8-a005-31cca1ffabb0', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9933b5c6-74e0-4bf8-a005-31cca1ffabb0/393bb8f2-06b6-4a42-ad02-564ef8f4fc14.webm', 2, '2210760', 172, now() - interval '552880 seconds'),
  ('bc5f8391-ea2c-4fc8-998b-950b2c5c2ba2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '9a12c919-7152-45d1-9019-187ba094196b', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/9a12c919-7152-45d1-9019-187ba094196b/bc5f8391-ea2c-4fc8-998b-950b2c5c2ba2.webm', 1, '1647832', 164, now() - interval '232470 seconds'),
  ('5e9c7390-c9ec-4199-8805-7906eb1ba9ef', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '9a12c919-7152-45d1-9019-187ba094196b', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/9a12c919-7152-45d1-9019-187ba094196b/5e9c7390-c9ec-4199-8805-7906eb1ba9ef.webm', 2, '3799233', 171, now() - interval '543102 seconds'),
  ('d3160da9-a73f-4fe4-960e-64b9be17eb61', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '9a12c919-7152-45d1-9019-187ba094196b', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/9a12c919-7152-45d1-9019-187ba094196b/d3160da9-a73f-4fe4-960e-64b9be17eb61.webm', 3, '2825149', 28, now() - interval '513613 seconds'),
  ('27042847-b8cc-45bb-848d-b903671ebe82', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '9a12c919-7152-45d1-9019-187ba094196b', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/9a12c919-7152-45d1-9019-187ba094196b/27042847-b8cc-45bb-848d-b903671ebe82.webm', 4, '1267038', 193, now() - interval '280873 seconds'),
  ('5ab80801-c1fb-4fbe-ac06-7931a0789194', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9abd9a78-7ee4-422d-9040-955422ffa152', 'Tempo check 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9abd9a78-7ee4-422d-9040-955422ffa152/5ab80801-c1fb-4fbe-ac06-7931a0789194.webm', 1, '3406020', 76, now() - interval '297496 seconds'),
  ('fe2b2ff2-1307-40fd-b679-4de1730e3234', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9abd9a78-7ee4-422d-9040-955422ffa152', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/9abd9a78-7ee4-422d-9040-955422ffa152/fe2b2ff2-1307-40fd-b679-4de1730e3234.wav', 1, '2883800', 87, now() - interval '76041 seconds'),
  ('cf0023e4-00ed-40f4-891c-15d993d5d919', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9abd9a78-7ee4-422d-9040-955422ffa152', 'Tempo check 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9abd9a78-7ee4-422d-9040-955422ffa152/cf0023e4-00ed-40f4-891c-15d993d5d919.webm', 2, '3634458', 188, now() - interval '368906 seconds'),
  ('26c07dc2-41cc-46dd-ae6d-1b1bee5c36b1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '9bd1b7f7-7156-436b-87ab-64fdabf173f2', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/9bd1b7f7-7156-436b-87ab-64fdabf173f2/26c07dc2-41cc-46dd-ae6d-1b1bee5c36b1.webm', 1, '2238732', 67, now() - interval '251977 seconds'),
  ('779e6f90-d2c1-4a55-9f7a-7eeb9ad34e16', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9ca75552-7041-493f-881d-1f33f7dc2951', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9ca75552-7041-493f-881d-1f33f7dc2951/779e6f90-d2c1-4a55-9f7a-7eeb9ad34e16.webm', 1, '218294', 124, now() - interval '411005 seconds'),
  ('081ff123-cf96-4753-aa60-eddd24eab24d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9ca75552-7041-493f-881d-1f33f7dc2951', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9ca75552-7041-493f-881d-1f33f7dc2951/081ff123-cf96-4753-aa60-eddd24eab24d.webm', 2, '3759679', 101, now() - interval '552709 seconds'),
  ('8f49bfac-0733-499e-af3f-66ee919a1825', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9ca75552-7041-493f-881d-1f33f7dc2951', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9ca75552-7041-493f-881d-1f33f7dc2951/8f49bfac-0733-499e-af3f-66ee919a1825.webm', 3, '3172000', 74, now() - interval '284062 seconds'),
  ('b98ef30b-1661-485b-ba41-b221656878c0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9ca75552-7041-493f-881d-1f33f7dc2951', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/9ca75552-7041-493f-881d-1f33f7dc2951/b98ef30b-1661-485b-ba41-b221656878c0.webm', 4, '1494733', 59, now() - interval '108589 seconds'),
  ('c64813b8-4261-496e-93e2-20223dffe074', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9d21770c-cb76-46df-974b-cf6358aad501', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/9d21770c-cb76-46df-974b-cf6358aad501/c64813b8-4261-496e-93e2-20223dffe074.webm', 1, '3303695', 54, now() - interval '388124 seconds'),
  ('249cfac9-4b02-4da7-9503-77df8e243c03', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9d21770c-cb76-46df-974b-cf6358aad501', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/9d21770c-cb76-46df-974b-cf6358aad501/249cfac9-4b02-4da7-9503-77df8e243c03.webm', 2, '840218', 58, now() - interval '496717 seconds'),
  ('63becc4b-3c0c-4879-beb5-5c44becea572', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9d21770c-cb76-46df-974b-cf6358aad501', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/9d21770c-cb76-46df-974b-cf6358aad501/63becc4b-3c0c-4879-beb5-5c44becea572.webm', 3, '2097438', 46, now() - interval '115296 seconds'),
  ('123cce03-01c6-4486-a107-95d2230854bb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0abcdc2-71df-4a3a-a7b4-95effada300b', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a0abcdc2-71df-4a3a-a7b4-95effada300b/123cce03-01c6-4486-a107-95d2230854bb.webm', 1, '618580', 137, now() - interval '437933 seconds'),
  ('afd509a3-0667-4ad6-9505-1cbddc88467e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0abcdc2-71df-4a3a-a7b4-95effada300b', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a0abcdc2-71df-4a3a-a7b4-95effada300b/afd509a3-0667-4ad6-9505-1cbddc88467e.webm', 2, '2285036', 115, now() - interval '365652 seconds'),
  ('f5cf32c1-3369-41eb-b3dc-21c90f4e0b99', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0abcdc2-71df-4a3a-a7b4-95effada300b', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a0abcdc2-71df-4a3a-a7b4-95effada300b/f5cf32c1-3369-41eb-b3dc-21c90f4e0b99.webm', 3, '2936067', 129, now() - interval '52880 seconds'),
  ('95a5e69d-cf16-439f-9f6c-222bf555053c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0abcdc2-71df-4a3a-a7b4-95effada300b', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a0abcdc2-71df-4a3a-a7b4-95effada300b/95a5e69d-cf16-439f-9f6c-222bf555053c.webm', 4, '3202171', 48, now() - interval '610009 seconds'),
  ('ea4beae4-0f2b-4fe3-b822-fc9707e0b26a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a353641e-5af2-4ce0-a9e0-88716613c044', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/a353641e-5af2-4ce0-a9e0-88716613c044/ea4beae4-0f2b-4fe3-b822-fc9707e0b26a.webm', 1, '892350', 100, now() - interval '412442 seconds'),
  ('e186b405-a584-401a-81e0-16d8a84e310c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a5ba12f1-8f36-48f7-bdf4-69058c703534', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/a5ba12f1-8f36-48f7-bdf4-69058c703534/e186b405-a584-401a-81e0-16d8a84e310c.wav', 1, '971298', 67, now() - interval '87934 seconds'),
  ('3b05a2c4-b8af-42f8-85fe-5e9542cb82fa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a5ba12f1-8f36-48f7-bdf4-69058c703534', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/a5ba12f1-8f36-48f7-bdf4-69058c703534/3b05a2c4-b8af-42f8-85fe-5e9542cb82fa.wav', 2, '2866155', 49, now() - interval '264967 seconds'),
  ('f9d209c6-e8b0-410b-9bb4-5fd379028a62', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a5ba12f1-8f36-48f7-bdf4-69058c703534', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/a5ba12f1-8f36-48f7-bdf4-69058c703534/f9d209c6-e8b0-410b-9bb4-5fd379028a62.wav', 3, '3492558', 147, now() - interval '367080 seconds'),
  ('1e189734-e98a-4b3f-a2e4-a9467d1e3615', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a5ba12f1-8f36-48f7-bdf4-69058c703534', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/a5ba12f1-8f36-48f7-bdf4-69058c703534/1e189734-e98a-4b3f-a2e4-a9467d1e3615.wav', 4, '3492588', 27, now() - interval '269000 seconds'),
  ('e9036723-1675-4fd4-8a53-bb75b78ee214', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a808399a-cd30-4c39-a65d-14ed87ba74bf', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/a808399a-cd30-4c39-a65d-14ed87ba74bf/e9036723-1675-4fd4-8a53-bb75b78ee214.webm', 1, '283969', 160, now() - interval '473694 seconds'),
  ('c9196b0b-de5e-4888-898c-15bb3ee54c4b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a8353ee7-74d9-4079-bbd5-c221dd702afd', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a8353ee7-74d9-4079-bbd5-c221dd702afd/c9196b0b-de5e-4888-898c-15bb3ee54c4b.webm', 1, '3442486', 88, now() - interval '212712 seconds'),
  ('a0de0346-1b93-4c90-86af-87ddc1fe0d42', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a8353ee7-74d9-4079-bbd5-c221dd702afd', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a8353ee7-74d9-4079-bbd5-c221dd702afd/a0de0346-1b93-4c90-86af-87ddc1fe0d42.webm', 2, '3799515', 127, now() - interval '586718 seconds'),
  ('5939c94e-fa64-47a5-b306-2995b951227a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a8353ee7-74d9-4079-bbd5-c221dd702afd', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a8353ee7-74d9-4079-bbd5-c221dd702afd/5939c94e-fa64-47a5-b306-2995b951227a.webm', 3, '1560368', 169, now() - interval '113904 seconds'),
  ('82bde229-64a4-40ef-9bd6-a23771937a64', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a8353ee7-74d9-4079-bbd5-c221dd702afd', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a8353ee7-74d9-4079-bbd5-c221dd702afd/82bde229-64a4-40ef-9bd6-a23771937a64.webm', 4, '2134382', 151, now() - interval '602259 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('1e6610c3-15bc-412a-b90a-f6ffc1e063d4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a8353ee7-74d9-4079-bbd5-c221dd702afd', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a8353ee7-74d9-4079-bbd5-c221dd702afd/1e6610c3-15bc-412a-b90a-f6ffc1e063d4.webm', 5, '2455043', 148, now() - interval '567078 seconds'),
  ('7f8d1e37-fa8e-4d32-bfb0-3d46287b55d8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'af746fbd-6560-423e-b117-c3d7e3b786e6', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/af746fbd-6560-423e-b117-c3d7e3b786e6/7f8d1e37-fa8e-4d32-bfb0-3d46287b55d8.webm', 1, '1992525', 130, now() - interval '524228 seconds'),
  ('da0da7a5-d5af-4b2b-b472-6835b9f4af24', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'af746fbd-6560-423e-b117-c3d7e3b786e6', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/af746fbd-6560-423e-b117-c3d7e3b786e6/da0da7a5-d5af-4b2b-b472-6835b9f4af24.webm', 2, '1719255', 95, now() - interval '180640 seconds'),
  ('eab23fdc-e54b-470c-ae2a-7d1056999b59', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'af746fbd-6560-423e-b117-c3d7e3b786e6', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/af746fbd-6560-423e-b117-c3d7e3b786e6/eab23fdc-e54b-470c-ae2a-7d1056999b59.webm', 3, '2185722', 40, now() - interval '31766 seconds'),
  ('60f1899c-e0be-4edc-9b75-4c08623fcf8b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'af746fbd-6560-423e-b117-c3d7e3b786e6', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/af746fbd-6560-423e-b117-c3d7e3b786e6/60f1899c-e0be-4edc-9b75-4c08623fcf8b.webm', 4, '3519637', 93, now() - interval '334854 seconds'),
  ('159e9cb6-e85b-4fe2-a7eb-6d7d1a29d614', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'af746fbd-6560-423e-b117-c3d7e3b786e6', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/af746fbd-6560-423e-b117-c3d7e3b786e6/159e9cb6-e85b-4fe2-a7eb-6d7d1a29d614.webm', 5, '3513706', 148, now() - interval '236686 seconds'),
  ('5ee3c4ab-b83e-4c9c-a56d-d04585e2988c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b046af91-79cf-45b8-9adf-7ae6037d2947', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/b046af91-79cf-45b8-9adf-7ae6037d2947/5ee3c4ab-b83e-4c9c-a56d-d04585e2988c.wav', 1, '784155', 69, now() - interval '423026 seconds'),
  ('0e595580-7e07-481e-a3a3-fdfeab548af4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'b072da39-8e37-4728-977e-f6a29d552f13', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/b072da39-8e37-4728-977e-f6a29d552f13/0e595580-7e07-481e-a3a3-fdfeab548af4.webm', 1, '3366922', 119, now() - interval '154646 seconds'),
  ('dd644b52-0029-4367-a480-0068f201c6a9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b11b6563-8430-41eb-8b89-39ba3b699890', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b11b6563-8430-41eb-8b89-39ba3b699890/dd644b52-0029-4367-a480-0068f201c6a9.webm', 1, '2070650', 121, now() - interval '354946 seconds'),
  ('cb00a8b4-1ffa-4969-8f7a-29294b42257b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b11b6563-8430-41eb-8b89-39ba3b699890', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b11b6563-8430-41eb-8b89-39ba3b699890/cb00a8b4-1ffa-4969-8f7a-29294b42257b.webm', 2, '830790', 99, now() - interval '447291 seconds'),
  ('886f2ee0-189a-42b5-b665-576be11deeae', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b11b6563-8430-41eb-8b89-39ba3b699890', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b11b6563-8430-41eb-8b89-39ba3b699890/886f2ee0-189a-42b5-b665-576be11deeae.webm', 3, '467187', 65, now() - interval '143122 seconds'),
  ('791a83af-8e5a-4606-89ed-e645f4727a39', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b11b6563-8430-41eb-8b89-39ba3b699890', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b11b6563-8430-41eb-8b89-39ba3b699890/791a83af-8e5a-4606-89ed-e645f4727a39.webm', 4, '3060027', 45, now() - interval '516570 seconds'),
  ('f7e96798-4615-4cc1-b996-d77253159d21', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b11b6563-8430-41eb-8b89-39ba3b699890', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b11b6563-8430-41eb-8b89-39ba3b699890/f7e96798-4615-4cc1-b996-d77253159d21.webm', 5, '504092', 161, now() - interval '425367 seconds'),
  ('b398d9ec-8785-41a2-bc93-09e92e418bd0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b145d91a-f71e-41d9-9e10-4ebc9a9bf647', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/b145d91a-f71e-41d9-9e10-4ebc9a9bf647/b398d9ec-8785-41a2-bc93-09e92e418bd0.webm', 1, '325468', 173, now() - interval '123327 seconds'),
  ('549e2cc6-a77c-47cb-8d3a-f13a88bd5c3a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b145d91a-f71e-41d9-9e10-4ebc9a9bf647', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/b145d91a-f71e-41d9-9e10-4ebc9a9bf647/549e2cc6-a77c-47cb-8d3a-f13a88bd5c3a.webm', 2, '3971367', 115, now() - interval '338595 seconds'),
  ('dce2f017-c8c7-437a-b352-1d07baa3b133', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'b730c2aa-b309-4bfd-8ba5-9078b56dde25', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/b730c2aa-b309-4bfd-8ba5-9078b56dde25/dce2f017-c8c7-437a-b352-1d07baa3b133.webm', 1, '938812', 94, now() - interval '388202 seconds'),
  ('081820c8-0b5c-411e-8bcb-bc08d06d77d5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ba17aef7-bfa3-4e81-82b4-ffb6402c7886', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/ba17aef7-bfa3-4e81-82b4-ffb6402c7886/081820c8-0b5c-411e-8bcb-bc08d06d77d5.webm', 1, '2813910', 128, now() - interval '318892 seconds'),
  ('43b6a2bd-d860-49f3-8bfb-c990a2201a83', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ba17aef7-bfa3-4e81-82b4-ffb6402c7886', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/ba17aef7-bfa3-4e81-82b4-ffb6402c7886/43b6a2bd-d860-49f3-8bfb-c990a2201a83.webm', 2, '855860', 78, now() - interval '43974 seconds'),
  ('ae23ec6b-5d40-43df-a62f-adb2e64079c7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ba17aef7-bfa3-4e81-82b4-ffb6402c7886', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/ba17aef7-bfa3-4e81-82b4-ffb6402c7886/ae23ec6b-5d40-43df-a62f-adb2e64079c7.webm', 3, '2324222', 52, now() - interval '452700 seconds'),
  ('cdb8ec2e-87c9-4535-ac7f-322cc2f309ef', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ba17aef7-bfa3-4e81-82b4-ffb6402c7886', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/ba17aef7-bfa3-4e81-82b4-ffb6402c7886/cdb8ec2e-87c9-4535-ac7f-322cc2f309ef.webm', 4, '661547', 82, now() - interval '414434 seconds'),
  ('7e8bf7c7-b2a4-44bf-b25c-1651cb294847', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba328e7f-5941-435e-9a47-597fee784f40', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba328e7f-5941-435e-9a47-597fee784f40/7e8bf7c7-b2a4-44bf-b25c-1651cb294847.webm', 1, '852563', 174, now() - interval '108140 seconds'),
  ('d5165fc3-2a25-47b7-8fcd-ab86af9faab6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba328e7f-5941-435e-9a47-597fee784f40', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba328e7f-5941-435e-9a47-597fee784f40/d5165fc3-2a25-47b7-8fcd-ab86af9faab6.webm', 2, '3464269', 107, now() - interval '288164 seconds'),
  ('6c826a84-6552-45c7-bb89-820cf9bd63f0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba328e7f-5941-435e-9a47-597fee784f40', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba328e7f-5941-435e-9a47-597fee784f40/6c826a84-6552-45c7-bb89-820cf9bd63f0.webm', 3, '3916820', 109, now() - interval '498920 seconds'),
  ('fb225761-5947-4176-a86b-d82e71780bbc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba328e7f-5941-435e-9a47-597fee784f40', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba328e7f-5941-435e-9a47-597fee784f40/fb225761-5947-4176-a86b-d82e71780bbc.webm', 4, '3902061', 64, now() - interval '187417 seconds'),
  ('5b78284f-a543-49ef-a624-9dc49ac03962', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba328e7f-5941-435e-9a47-597fee784f40', 'Slow practice (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba328e7f-5941-435e-9a47-597fee784f40/5b78284f-a543-49ef-a624-9dc49ac03962.webm', 5, '1134188', 194, now() - interval '129803 seconds'),
  ('e80e20b1-6224-4d3b-8d02-dc4ec4cceae9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba57c75a-142d-41b9-8563-1fe1fbfc71af', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba57c75a-142d-41b9-8563-1fe1fbfc71af/e80e20b1-6224-4d3b-8d02-dc4ec4cceae9.webm', 1, '826781', 135, now() - interval '393623 seconds'),
  ('5277b905-021e-45b3-a8de-8b5cf160d7c7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba57c75a-142d-41b9-8563-1fe1fbfc71af', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba57c75a-142d-41b9-8563-1fe1fbfc71af/5277b905-021e-45b3-a8de-8b5cf160d7c7.webm', 2, '2227652', 153, now() - interval '379119 seconds'),
  ('54639887-144a-48f3-a35b-d59155f994e7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba5dba80-4337-4a3e-a484-575b818756ce', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba5dba80-4337-4a3e-a484-575b818756ce/54639887-144a-48f3-a35b-d59155f994e7.webm', 1, '3452744', 83, now() - interval '119467 seconds'),
  ('ab9bf660-ef09-436a-a9fc-c2d55f33d6cb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba5dba80-4337-4a3e-a484-575b818756ce', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba5dba80-4337-4a3e-a484-575b818756ce/ab9bf660-ef09-436a-a9fc-c2d55f33d6cb.webm', 2, '1832639', 93, now() - interval '354694 seconds'),
  ('6c68595c-69b5-4ba2-b4e7-f550683c632c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba5dba80-4337-4a3e-a484-575b818756ce', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba5dba80-4337-4a3e-a484-575b818756ce/6c68595c-69b5-4ba2-b4e7-f550683c632c.webm', 3, '1250179', 188, now() - interval '85107 seconds'),
  ('2cf573a5-9c8a-4eb2-bd24-8ec047aa1a9e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba5dba80-4337-4a3e-a484-575b818756ce', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba5dba80-4337-4a3e-a484-575b818756ce/2cf573a5-9c8a-4eb2-bd24-8ec047aa1a9e.webm', 4, '3663811', 57, now() - interval '165304 seconds'),
  ('cea07f95-5735-4391-8dcf-26c58a727775', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba5dba80-4337-4a3e-a484-575b818756ce', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba5dba80-4337-4a3e-a484-575b818756ce/cea07f95-5735-4391-8dcf-26c58a727775.webm', 5, '1981378', 70, now() - interval '59914 seconds'),
  ('3c8b2937-14d9-4e27-834e-b29172a13890', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba7db7d5-bf7c-4cdf-a3f5-84ddff9e60b4', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba7db7d5-bf7c-4cdf-a3f5-84ddff9e60b4/3c8b2937-14d9-4e27-834e-b29172a13890.webm', 1, '1901299', 115, now() - interval '206147 seconds'),
  ('9e016d79-8502-4f06-80da-658391e17d07', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba7db7d5-bf7c-4cdf-a3f5-84ddff9e60b4', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba7db7d5-bf7c-4cdf-a3f5-84ddff9e60b4/9e016d79-8502-4f06-80da-658391e17d07.webm', 2, '1686908', 119, now() - interval '280912 seconds'),
  ('df7b50b0-ab49-4380-a4ce-25799ec6820f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba7db7d5-bf7c-4cdf-a3f5-84ddff9e60b4', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba7db7d5-bf7c-4cdf-a3f5-84ddff9e60b4/df7b50b0-ab49-4380-a4ce-25799ec6820f.webm', 3, '2967479', 69, now() - interval '87535 seconds'),
  ('9cf72d55-37d0-496c-9a69-8b89d041ee7b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bb31256d-9a32-4a5e-8b82-ae9cae6e8acc', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bb31256d-9a32-4a5e-8b82-ae9cae6e8acc/9cf72d55-37d0-496c-9a69-8b89d041ee7b.webm', 1, '1214035', 181, now() - interval '283322 seconds'),
  ('9fd4cde3-0807-459e-8149-ecca0669f9be', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bb31256d-9a32-4a5e-8b82-ae9cae6e8acc', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bb31256d-9a32-4a5e-8b82-ae9cae6e8acc/9fd4cde3-0807-459e-8149-ecca0669f9be.webm', 2, '3285096', 78, now() - interval '66992 seconds'),
  ('0fee34b8-178c-4d50-a651-8b8722f135b4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bb31256d-9a32-4a5e-8b82-ae9cae6e8acc', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bb31256d-9a32-4a5e-8b82-ae9cae6e8acc/0fee34b8-178c-4d50-a651-8b8722f135b4.webm', 3, '3842749', 123, now() - interval '219610 seconds'),
  ('170ac22b-5075-4235-b915-da3c0985ce51', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bd0526c3-335d-4521-910f-f50884c3661d', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bd0526c3-335d-4521-910f-f50884c3661d/170ac22b-5075-4235-b915-da3c0985ce51.webm', 1, '2299842', 134, now() - interval '459504 seconds'),
  ('1754b88f-9cb5-4b80-b433-d5e9646e953f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bd0526c3-335d-4521-910f-f50884c3661d', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bd0526c3-335d-4521-910f-f50884c3661d/1754b88f-9cb5-4b80-b433-d5e9646e953f.webm', 2, '2586288', 122, now() - interval '398088 seconds'),
  ('bda51cef-b769-482f-9a3c-ac0e7641456c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bd0526c3-335d-4521-910f-f50884c3661d', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bd0526c3-335d-4521-910f-f50884c3661d/bda51cef-b769-482f-9a3c-ac0e7641456c.webm', 3, '3862069', 168, now() - interval '258932 seconds'),
  ('ad42e8df-b128-4394-b23e-0efaa7805597', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bd0526c3-335d-4521-910f-f50884c3661d', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bd0526c3-335d-4521-910f-f50884c3661d/ad42e8df-b128-4394-b23e-0efaa7805597.webm', 4, '440147', 175, now() - interval '197580 seconds'),
  ('a6e0e7d0-ca18-4411-a672-54e316a4d0dc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'c073bf59-37c7-4dff-bdaa-facf86e71602', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/c073bf59-37c7-4dff-bdaa-facf86e71602/a6e0e7d0-ca18-4411-a672-54e316a4d0dc.webm', 1, '1078409', 51, now() - interval '355651 seconds'),
  ('3d13556c-89e3-4c23-b26a-3642a8aa66fc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c090f834-cd53-4f92-b459-c3ea812fb4ff', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c090f834-cd53-4f92-b459-c3ea812fb4ff/3d13556c-89e3-4c23-b26a-3642a8aa66fc.webm', 1, '2727424', 121, now() - interval '145982 seconds'),
  ('f8fe2362-acb7-49c4-9458-92993fc33044', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c090f834-cd53-4f92-b459-c3ea812fb4ff', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c090f834-cd53-4f92-b459-c3ea812fb4ff/f8fe2362-acb7-49c4-9458-92993fc33044.webm', 2, '1939107', 66, now() - interval '358936 seconds'),
  ('4d230666-260d-4ee3-b32b-b9cb58c2ebe3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c090f834-cd53-4f92-b459-c3ea812fb4ff', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c090f834-cd53-4f92-b459-c3ea812fb4ff/4d230666-260d-4ee3-b32b-b9cb58c2ebe3.webm', 3, '1908214', 162, now() - interval '222712 seconds'),
  ('3b4ac293-4ce9-4710-8144-3826fa0ded7a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c090f834-cd53-4f92-b459-c3ea812fb4ff', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c090f834-cd53-4f92-b459-c3ea812fb4ff/3b4ac293-4ce9-4710-8144-3826fa0ded7a.webm', 4, '2263901', 53, now() - interval '294398 seconds'),
  ('b1007424-b7a6-43a4-9748-8a1d69e98031', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c16e8340-84b2-46e6-acaf-a4ad0d895f43', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c16e8340-84b2-46e6-acaf-a4ad0d895f43/b1007424-b7a6-43a4-9748-8a1d69e98031.webm', 1, '2085641', 192, now() - interval '315828 seconds'),
  ('886319d6-009c-4a5a-a751-26b1bc7bd668', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c16e8340-84b2-46e6-acaf-a4ad0d895f43', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c16e8340-84b2-46e6-acaf-a4ad0d895f43/886319d6-009c-4a5a-a751-26b1bc7bd668.webm', 2, '2540630', 107, now() - interval '581878 seconds'),
  ('eac94cfb-4de5-4d27-961a-347148421101', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c16e8340-84b2-46e6-acaf-a4ad0d895f43', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c16e8340-84b2-46e6-acaf-a4ad0d895f43/eac94cfb-4de5-4d27-961a-347148421101.webm', 3, '3506717', 121, now() - interval '26373 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('cc11e4a9-e8fc-4c5a-9e93-12d48ca40448', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c16e8340-84b2-46e6-acaf-a4ad0d895f43', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c16e8340-84b2-46e6-acaf-a4ad0d895f43/cc11e4a9-e8fc-4c5a-9e93-12d48ca40448.webm', 4, '335990', 106, now() - interval '340782 seconds'),
  ('5bde04c0-e380-4ac0-a728-4bd0d68f7617', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c16e8340-84b2-46e6-acaf-a4ad0d895f43', 'First Take (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c16e8340-84b2-46e6-acaf-a4ad0d895f43/5bde04c0-e380-4ac0-a728-4bd0d68f7617.webm', 5, '457896', 45, now() - interval '573192 seconds'),
  ('30c766b2-b40c-47f0-9e86-e0722c5bb7a2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c1efad01-99f8-4f22-9160-01db61ec2f85', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c1efad01-99f8-4f22-9160-01db61ec2f85/30c766b2-b40c-47f0-9e86-e0722c5bb7a2.webm', 1, '2177372', 29, now() - interval '68738 seconds'),
  ('feb3c734-dd4c-488c-b056-14f94030b109', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c1efad01-99f8-4f22-9160-01db61ec2f85', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c1efad01-99f8-4f22-9160-01db61ec2f85/feb3c734-dd4c-488c-b056-14f94030b109.webm', 2, '1749239', 178, now() - interval '18999 seconds'),
  ('dc11781f-4fcc-41d4-9419-5ce6a8559992', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c1efad01-99f8-4f22-9160-01db61ec2f85', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c1efad01-99f8-4f22-9160-01db61ec2f85/dc11781f-4fcc-41d4-9419-5ce6a8559992.webm', 3, '3628220', 164, now() - interval '15242 seconds'),
  ('64d2b4f8-6e20-4e2a-92cb-4f02876b56f3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c2165d9d-e256-47b3-9e2b-6ba26a918216', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c2165d9d-e256-47b3-9e2b-6ba26a918216/64d2b4f8-6e20-4e2a-92cb-4f02876b56f3.wav', 1, '1917970', 171, now() - interval '242592 seconds'),
  ('31927334-b8a8-474a-bccf-825d2cb87a85', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c2165d9d-e256-47b3-9e2b-6ba26a918216', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c2165d9d-e256-47b3-9e2b-6ba26a918216/31927334-b8a8-474a-bccf-825d2cb87a85.wav', 2, '607951', 187, now() - interval '372245 seconds'),
  ('40711a2c-9a32-4562-aee0-648579046840', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c2165d9d-e256-47b3-9e2b-6ba26a918216', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c2165d9d-e256-47b3-9e2b-6ba26a918216/40711a2c-9a32-4562-aee0-648579046840.wav', 3, '1525507', 77, now() - interval '337377 seconds'),
  ('9527d328-adee-4894-89a3-ce57bcd1ee58', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c2165d9d-e256-47b3-9e2b-6ba26a918216', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c2165d9d-e256-47b3-9e2b-6ba26a918216/9527d328-adee-4894-89a3-ce57bcd1ee58.wav', 4, '3631385', 146, now() - interval '525296 seconds'),
  ('75a9000c-e6d9-491a-bc61-1e6400959a09', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'c2603040-cc95-4721-9693-da51e037cb94', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/c2603040-cc95-4721-9693-da51e037cb94/75a9000c-e6d9-491a-bc61-1e6400959a09.webm', 1, '348632', 190, now() - interval '402416 seconds'),
  ('6c5e0e12-414d-43a0-8ffc-eca4879dc51e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'c2603040-cc95-4721-9693-da51e037cb94', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/c2603040-cc95-4721-9693-da51e037cb94/6c5e0e12-414d-43a0-8ffc-eca4879dc51e.webm', 2, '3124670', 46, now() - interval '141436 seconds'),
  ('fd25617c-61ef-4bca-bf65-133c2c3236f4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'c2603040-cc95-4721-9693-da51e037cb94', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/c2603040-cc95-4721-9693-da51e037cb94/fd25617c-61ef-4bca-bf65-133c2c3236f4.webm', 3, '752925', 138, now() - interval '463964 seconds'),
  ('0b4967af-3503-48bc-a26d-430b0b01a64d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'c2603040-cc95-4721-9693-da51e037cb94', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/c2603040-cc95-4721-9693-da51e037cb94/0b4967af-3503-48bc-a26d-430b0b01a64d.webm', 4, '2353265', 138, now() - interval '233857 seconds'),
  ('af588681-9207-4b1a-a107-89b66f5b4559', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'c2603040-cc95-4721-9693-da51e037cb94', 'First Take (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/c2603040-cc95-4721-9693-da51e037cb94/af588681-9207-4b1a-a107-89b66f5b4559.webm', 5, '1104476', 118, now() - interval '218303 seconds'),
  ('000cb639-6713-4f41-a6ce-80e6b2d83f7c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c4e5fd3f-eed0-434e-a7ae-977807d74b7a', 'Late Night run 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c4e5fd3f-eed0-434e-a7ae-977807d74b7a/000cb639-6713-4f41-a6ce-80e6b2d83f7c.webm', 1, '1822533', 54, now() - interval '38832 seconds'),
  ('2232bc48-3ad3-4652-86ad-826a25e68bfe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c4e5fd3f-eed0-434e-a7ae-977807d74b7a', 'Late Night run 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c4e5fd3f-eed0-434e-a7ae-977807d74b7a/2232bc48-3ad3-4652-86ad-826a25e68bfe.webm', 2, '1716025', 105, now() - interval '231639 seconds'),
  ('f07a18f2-cb6a-4847-a88d-ac491691a9ff', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c4e5fd3f-eed0-434e-a7ae-977807d74b7a', 'Late Night run 3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c4e5fd3f-eed0-434e-a7ae-977807d74b7a/f07a18f2-cb6a-4847-a88d-ac491691a9ff.webm', 3, '2181577', 85, now() - interval '558023 seconds'),
  ('88863257-2802-4b23-b67d-66addc5525e1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c7f5ae06-fc7f-44d3-a393-8aaaaf9cd731', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c7f5ae06-fc7f-44d3-a393-8aaaaf9cd731/88863257-2802-4b23-b67d-66addc5525e1.webm', 1, '1001938', 55, now() - interval '538387 seconds'),
  ('8cc1124e-b514-4191-8375-ba0a1e4fc17c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'c8a5456d-2f02-4dbf-bbe9-e9d649ed2565', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/c8a5456d-2f02-4dbf-bbe9-e9d649ed2565/8cc1124e-b514-4191-8375-ba0a1e4fc17c.webm', 1, '1374829', 128, now() - interval '203021 seconds'),
  ('f8770473-0608-4833-93c1-f1a2a5a7b8bb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'c8a5456d-2f02-4dbf-bbe9-e9d649ed2565', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/c8a5456d-2f02-4dbf-bbe9-e9d649ed2565/f8770473-0608-4833-93c1-f1a2a5a7b8bb.webm', 2, '1409951', 25, now() - interval '218032 seconds'),
  ('12a2d1c5-7f14-4a83-9dac-b2da278d4bfd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'c8a5456d-2f02-4dbf-bbe9-e9d649ed2565', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/c8a5456d-2f02-4dbf-bbe9-e9d649ed2565/12a2d1c5-7f14-4a83-9dac-b2da278d4bfd.webm', 3, '3835528', 66, now() - interval '478719 seconds'),
  ('b2990c18-b2b6-4fd1-bcb4-eb100f0f9d1a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'c8a5456d-2f02-4dbf-bbe9-e9d649ed2565', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/c8a5456d-2f02-4dbf-bbe9-e9d649ed2565/b2990c18-b2b6-4fd1-bcb4-eb100f0f9d1a.webm', 4, '3784036', 177, now() - interval '129288 seconds'),
  ('cc25e0ab-1971-43cb-b7dd-77d6cacd7d27', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'c8a5456d-2f02-4dbf-bbe9-e9d649ed2565', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/c8a5456d-2f02-4dbf-bbe9-e9d649ed2565/cc25e0ab-1971-43cb-b7dd-77d6cacd7d27.webm', 5, '1833779', 125, now() - interval '436346 seconds'),
  ('cae11ac2-f89b-4cd2-b4fd-c97876d8f00d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'c8a9e8e2-14b7-400e-aa79-89031509ed80', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/c8a9e8e2-14b7-400e-aa79-89031509ed80/cae11ac2-f89b-4cd2-b4fd-c97876d8f00d.webm', 1, '2352173', 86, now() - interval '25490 seconds'),
  ('118ddfaf-7a31-43a1-8ace-4152b9f62c34', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'cad91125-1e7a-4f1f-970f-ab1a3b8f592b', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/cad91125-1e7a-4f1f-970f-ab1a3b8f592b/118ddfaf-7a31-43a1-8ace-4152b9f62c34.webm', 1, '200544', 77, now() - interval '46197 seconds'),
  ('975280d0-8381-4d4a-9a24-05921271abfa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'cad91125-1e7a-4f1f-970f-ab1a3b8f592b', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/cad91125-1e7a-4f1f-970f-ab1a3b8f592b/975280d0-8381-4d4a-9a24-05921271abfa.webm', 2, '962621', 178, now() - interval '419474 seconds'),
  ('d966292d-38e9-4665-9f7d-30848c060381', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cc50bff4-6314-4c64-b3da-096330f1876e', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cc50bff4-6314-4c64-b3da-096330f1876e/d966292d-38e9-4665-9f7d-30848c060381.webm', 1, '361161', 175, now() - interval '95827 seconds'),
  ('393c59f4-6436-4570-a3f0-94ae81a629fe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cc50bff4-6314-4c64-b3da-096330f1876e', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cc50bff4-6314-4c64-b3da-096330f1876e/393c59f4-6436-4570-a3f0-94ae81a629fe.webm', 2, '523413', 36, now() - interval '489496 seconds'),
  ('f9b23877-9876-42dd-b44d-d9a2d317646d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cc50bff4-6314-4c64-b3da-096330f1876e', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cc50bff4-6314-4c64-b3da-096330f1876e/f9b23877-9876-42dd-b44d-d9a2d317646d.webm', 3, '3801358', 163, now() - interval '467736 seconds'),
  ('8c0793f6-d847-423c-81c6-61cade4c0f35', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cc8e1c4a-068d-4f17-ad04-29ef7924c4bd', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cc8e1c4a-068d-4f17-ad04-29ef7924c4bd/8c0793f6-d847-423c-81c6-61cade4c0f35.webm', 1, '802499', 30, now() - interval '79107 seconds'),
  ('070c7cb8-c5ad-4be9-8f1c-9e0d0fe49583', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cc8e1c4a-068d-4f17-ad04-29ef7924c4bd', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cc8e1c4a-068d-4f17-ad04-29ef7924c4bd/070c7cb8-c5ad-4be9-8f1c-9e0d0fe49583.webm', 2, '1505397', 193, now() - interval '495883 seconds'),
  ('f3309e20-61dc-4f86-be7f-94c543fa4e5c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cc8e1c4a-068d-4f17-ad04-29ef7924c4bd', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cc8e1c4a-068d-4f17-ad04-29ef7924c4bd/f3309e20-61dc-4f86-be7f-94c543fa4e5c.webm', 3, '2332356', 154, now() - interval '278126 seconds'),
  ('aa593718-a8f3-439d-a49b-7efcf3d5d9d0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb97aef-cf48-4cd6-8ed4-792c46c0f3e6', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb97aef-cf48-4cd6-8ed4-792c46c0f3e6/aa593718-a8f3-439d-a49b-7efcf3d5d9d0.wav', 1, '695607', 49, now() - interval '88689 seconds'),
  ('732a66f6-d4e1-4ec1-aff7-cd794bca9e25', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb97aef-cf48-4cd6-8ed4-792c46c0f3e6', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb97aef-cf48-4cd6-8ed4-792c46c0f3e6/732a66f6-d4e1-4ec1-aff7-cd794bca9e25.wav', 2, '3831677', 136, now() - interval '147189 seconds'),
  ('f484c00a-0159-4b27-8f97-3f8b5be574e0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb97aef-cf48-4cd6-8ed4-792c46c0f3e6', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb97aef-cf48-4cd6-8ed4-792c46c0f3e6/f484c00a-0159-4b27-8f97-3f8b5be574e0.wav', 3, '1163377', 147, now() - interval '142954 seconds'),
  ('5b9dd0eb-6726-47c9-9c75-286aa4fc913b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'cfa6eee4-e3b8-4071-9e27-86263d1ed524', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/cfa6eee4-e3b8-4071-9e27-86263d1ed524/5b9dd0eb-6726-47c9-9c75-286aa4fc913b.webm', 1, '2361914', 42, now() - interval '483384 seconds'),
  ('2c95a335-e536-46d1-8879-c33a0a7f30af', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd021d4fa-86ce-47f9-ac5b-75df629ef96b', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d021d4fa-86ce-47f9-ac5b-75df629ef96b/2c95a335-e536-46d1-8879-c33a0a7f30af.webm', 1, '3683358', 105, now() - interval '38195 seconds'),
  ('7c389e93-f882-4273-a339-cb2717c2b4bd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd021d4fa-86ce-47f9-ac5b-75df629ef96b', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d021d4fa-86ce-47f9-ac5b-75df629ef96b/7c389e93-f882-4273-a339-cb2717c2b4bd.webm', 2, '650691', 26, now() - interval '108612 seconds'),
  ('dd884079-5f7f-4a94-bc91-7ece3d982e30', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd16f2adb-f633-42a3-8a3e-2e24ae58d51e', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d16f2adb-f633-42a3-8a3e-2e24ae58d51e/dd884079-5f7f-4a94-bc91-7ece3d982e30.wav', 1, '3191040', 75, now() - interval '33267 seconds'),
  ('d72f51e2-3b4b-49d0-8996-ade4700958f5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd16f2adb-f633-42a3-8a3e-2e24ae58d51e', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d16f2adb-f633-42a3-8a3e-2e24ae58d51e/d72f51e2-3b4b-49d0-8996-ade4700958f5.wav', 2, '1548052', 30, now() - interval '464345 seconds'),
  ('3720c294-2564-4457-9ee2-c63ea9dbcb4b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd16f2adb-f633-42a3-8a3e-2e24ae58d51e', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d16f2adb-f633-42a3-8a3e-2e24ae58d51e/3720c294-2564-4457-9ee2-c63ea9dbcb4b.wav', 3, '907539', 69, now() - interval '214263 seconds'),
  ('c8615fc2-794f-4144-8656-ed2c1dccca1e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd16f2adb-f633-42a3-8a3e-2e24ae58d51e', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d16f2adb-f633-42a3-8a3e-2e24ae58d51e/c8615fc2-794f-4144-8656-ed2c1dccca1e.wav', 4, '284743', 41, now() - interval '580173 seconds'),
  ('ea78bc87-4ebe-4012-8715-e2104f8106fd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd16f2adb-f633-42a3-8a3e-2e24ae58d51e', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d16f2adb-f633-42a3-8a3e-2e24ae58d51e/ea78bc87-4ebe-4012-8715-e2104f8106fd.wav', 5, '2897919', 181, now() - interval '113546 seconds'),
  ('33b70885-f4be-47c8-a557-e4587487bb9c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd302cb64-dbbc-44c2-9ff8-3bb328789d0a', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d302cb64-dbbc-44c2-9ff8-3bb328789d0a/33b70885-f4be-47c8-a557-e4587487bb9c.webm', 1, '3990650', 150, now() - interval '412968 seconds'),
  ('4017b984-d801-4d2b-afa8-f0a2bd274234', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd302cb64-dbbc-44c2-9ff8-3bb328789d0a', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d302cb64-dbbc-44c2-9ff8-3bb328789d0a/4017b984-d801-4d2b-afa8-f0a2bd274234.webm', 2, '3643678', 68, now() - interval '58089 seconds'),
  ('be12dd8a-9b02-4e3a-9602-95161137ba61', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd302cb64-dbbc-44c2-9ff8-3bb328789d0a', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d302cb64-dbbc-44c2-9ff8-3bb328789d0a/be12dd8a-9b02-4e3a-9602-95161137ba61.webm', 3, '1644304', 93, now() - interval '89353 seconds'),
  ('3983e8cc-f351-4d7b-ab17-850b71393173', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd302cb64-dbbc-44c2-9ff8-3bb328789d0a', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d302cb64-dbbc-44c2-9ff8-3bb328789d0a/3983e8cc-f351-4d7b-ab17-850b71393173.webm', 4, '3269405', 147, now() - interval '474727 seconds'),
  ('6ccaef36-160c-4e51-9427-d792b5cb7e09', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd3f699eb-5c57-4ed6-afbb-9ec459112115', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d3f699eb-5c57-4ed6-afbb-9ec459112115/6ccaef36-160c-4e51-9427-d792b5cb7e09.wav', 1, '2459625', 154, now() - interval '323251 seconds'),
  ('c6fa122a-87b1-479e-8460-42093f6f044a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd3f699eb-5c57-4ed6-afbb-9ec459112115', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d3f699eb-5c57-4ed6-afbb-9ec459112115/c6fa122a-87b1-479e-8460-42093f6f044a.wav', 2, '2685303', 126, now() - interval '509901 seconds'),
  ('956f9e9e-854a-45ce-994a-d679d83a9804', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd3f699eb-5c57-4ed6-afbb-9ec459112115', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d3f699eb-5c57-4ed6-afbb-9ec459112115/956f9e9e-854a-45ce-994a-d679d83a9804.wav', 3, '1621269', 46, now() - interval '15284 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('c5ee8df4-8509-43bc-a6b4-c32539d8a0a6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd6fdacac-7176-4504-8a72-f26aeddb026a', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d6fdacac-7176-4504-8a72-f26aeddb026a/c5ee8df4-8509-43bc-a6b4-c32539d8a0a6.webm', 1, '1535685', 91, now() - interval '193696 seconds'),
  ('5ffce1b5-6567-420b-8c1e-fa3a56a2c03f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e432debb-73d7-46b3-8779-ed71817de37d', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e432debb-73d7-46b3-8779-ed71817de37d/5ffce1b5-6567-420b-8c1e-fa3a56a2c03f.wav', 1, '361358', 34, now() - interval '460007 seconds'),
  ('3f257654-036f-4fb5-b0fe-64c4839a72aa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e432debb-73d7-46b3-8779-ed71817de37d', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e432debb-73d7-46b3-8779-ed71817de37d/3f257654-036f-4fb5-b0fe-64c4839a72aa.wav', 2, '3601165', 75, now() - interval '255346 seconds'),
  ('866991a7-287f-4f6c-82ce-0e962180d0bb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e432debb-73d7-46b3-8779-ed71817de37d', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e432debb-73d7-46b3-8779-ed71817de37d/866991a7-287f-4f6c-82ce-0e962180d0bb.wav', 3, '3279457', 37, now() - interval '268348 seconds'),
  ('6f9199c2-9e33-434c-a51c-c2f5749ab055', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e432debb-73d7-46b3-8779-ed71817de37d', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e432debb-73d7-46b3-8779-ed71817de37d/6f9199c2-9e33-434c-a51c-c2f5749ab055.wav', 4, '3791022', 140, now() - interval '181905 seconds'),
  ('11ce5cf4-ac9a-4854-b7b2-c24db6f92fcf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e432debb-73d7-46b3-8779-ed71817de37d', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e432debb-73d7-46b3-8779-ed71817de37d/11ce5cf4-ac9a-4854-b7b2-c24db6f92fcf.wav', 5, '3782916', 32, now() - interval '149159 seconds'),
  ('916b4273-de66-477d-aa95-bff33731fe8b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'e62874ff-6692-45e2-b718-812615cc9fc6', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/e62874ff-6692-45e2-b718-812615cc9fc6/916b4273-de66-477d-aa95-bff33731fe8b.webm', 1, '3168227', 179, now() - interval '557944 seconds'),
  ('5d75bf98-348b-488f-adda-770ce669b59b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'e62874ff-6692-45e2-b718-812615cc9fc6', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/e62874ff-6692-45e2-b718-812615cc9fc6/5d75bf98-348b-488f-adda-770ce669b59b.webm', 2, '1699662', 58, now() - interval '131401 seconds'),
  ('d0d73a90-fba0-4209-a05b-d94d764ae087', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'e62874ff-6692-45e2-b718-812615cc9fc6', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/e62874ff-6692-45e2-b718-812615cc9fc6/d0d73a90-fba0-4209-a05b-d94d764ae087.webm', 3, '2606361', 129, now() - interval '40024 seconds'),
  ('b3ad146e-64b4-40f9-8b66-cca832fa0da5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'e62874ff-6692-45e2-b718-812615cc9fc6', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/e62874ff-6692-45e2-b718-812615cc9fc6/b3ad146e-64b4-40f9-8b66-cca832fa0da5.webm', 4, '3075036', 168, now() - interval '116986 seconds'),
  ('ea66d57c-d7c8-463a-8305-78a56377c280', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e71db556-4a2a-4887-b36a-7b9fa8ec8c9a', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e71db556-4a2a-4887-b36a-7b9fa8ec8c9a/ea66d57c-d7c8-463a-8305-78a56377c280.wav', 1, '1384084', 117, now() - interval '235041 seconds'),
  ('0a519ced-59e4-47cb-9e64-e53afda7c684', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e71db556-4a2a-4887-b36a-7b9fa8ec8c9a', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e71db556-4a2a-4887-b36a-7b9fa8ec8c9a/0a519ced-59e4-47cb-9e64-e53afda7c684.wav', 2, '3685881', 65, now() - interval '577286 seconds'),
  ('0ad67831-e178-470c-8f5a-0980960aebd0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e71db556-4a2a-4887-b36a-7b9fa8ec8c9a', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e71db556-4a2a-4887-b36a-7b9fa8ec8c9a/0ad67831-e178-470c-8f5a-0980960aebd0.wav', 3, '1800403', 182, now() - interval '162435 seconds'),
  ('981302a9-03f9-4430-a823-59166ac748b1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e71db556-4a2a-4887-b36a-7b9fa8ec8c9a', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e71db556-4a2a-4887-b36a-7b9fa8ec8c9a/981302a9-03f9-4430-a823-59166ac748b1.wav', 4, '728427', 162, now() - interval '271973 seconds'),
  ('fd5776f5-1d63-4a4a-af19-978244023084', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ea50fe05-8709-4248-a016-3ad5f7308911', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ea50fe05-8709-4248-a016-3ad5f7308911/fd5776f5-1d63-4a4a-af19-978244023084.webm', 1, '1948257', 133, now() - interval '78716 seconds'),
  ('b3a09849-4bb8-4cbc-880e-baed9e9d9e31', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'eaf5ec3c-5636-493e-b302-691d6ae41492', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/eaf5ec3c-5636-493e-b302-691d6ae41492/b3a09849-4bb8-4cbc-880e-baed9e9d9e31.webm', 1, '3581789', 187, now() - interval '90048 seconds'),
  ('aaa8c744-7571-469d-8dec-904cf2a66cee', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ec3c2762-ed41-4c15-baee-2098b00c7faa', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ec3c2762-ed41-4c15-baee-2098b00c7faa/aaa8c744-7571-469d-8dec-904cf2a66cee.webm', 1, '2954577', 49, now() - interval '207340 seconds'),
  ('1e43f2c5-b93d-4b68-9fb9-20c04db7c31b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ec3c2762-ed41-4c15-baee-2098b00c7faa', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ec3c2762-ed41-4c15-baee-2098b00c7faa/1e43f2c5-b93d-4b68-9fb9-20c04db7c31b.webm', 2, '2142788', 177, now() - interval '164544 seconds'),
  ('6af1ddac-1091-4119-9e1b-5ff501c48eab', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ec3c2762-ed41-4c15-baee-2098b00c7faa', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ec3c2762-ed41-4c15-baee-2098b00c7faa/6af1ddac-1091-4119-9e1b-5ff501c48eab.webm', 3, '3265771', 53, now() - interval '268767 seconds'),
  ('233c6ba6-3097-4d45-8fdf-1ec9d74f53c5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ec3c2762-ed41-4c15-baee-2098b00c7faa', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ec3c2762-ed41-4c15-baee-2098b00c7faa/233c6ba6-3097-4d45-8fdf-1ec9d74f53c5.webm', 4, '2426119', 184, now() - interval '197563 seconds'),
  ('268e30e1-5eaa-42b7-ae53-c9424dbdc9c5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f1a0c7ec-422c-4619-a15b-ac69a01ee596', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f1a0c7ec-422c-4619-a15b-ac69a01ee596/268e30e1-5eaa-42b7-ae53-c9424dbdc9c5.wav', 1, '3664714', 119, now() - interval '599802 seconds'),
  ('76f14846-e3a4-4b5a-8fc4-9bc4a507ed8d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f37489cf-6bc8-4594-8fa1-82028618bb8f', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f37489cf-6bc8-4594-8fa1-82028618bb8f/76f14846-e3a4-4b5a-8fc4-9bc4a507ed8d.webm', 1, '2863144', 112, now() - interval '569058 seconds'),
  ('e9bceb2d-8787-41c8-ac3d-7c2813bcd118', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f3d7b700-0a0f-4d33-951a-6217c60e6353', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f3d7b700-0a0f-4d33-951a-6217c60e6353/e9bceb2d-8787-41c8-ac3d-7c2813bcd118.webm', 1, '1055682', 174, now() - interval '43155 seconds'),
  ('971b723a-527a-4ecf-81b0-33aadf485792', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f3d7b700-0a0f-4d33-951a-6217c60e6353', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f3d7b700-0a0f-4d33-951a-6217c60e6353/971b723a-527a-4ecf-81b0-33aadf485792.webm', 2, '2187968', 77, now() - interval '240091 seconds'),
  ('9722229f-02d7-48bb-bb2b-576eefcc068a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f3d7b700-0a0f-4d33-951a-6217c60e6353', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f3d7b700-0a0f-4d33-951a-6217c60e6353/9722229f-02d7-48bb-bb2b-576eefcc068a.webm', 3, '3256797', 194, now() - interval '279607 seconds'),
  ('421b4fc6-52e8-43cb-bb51-26b372206a3c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f3d7b700-0a0f-4d33-951a-6217c60e6353', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f3d7b700-0a0f-4d33-951a-6217c60e6353/421b4fc6-52e8-43cb-bb51-26b372206a3c.webm', 4, '869575', 124, now() - interval '119804 seconds'),
  ('30d23e30-0363-47f1-821a-127c95141a24', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f3d7b700-0a0f-4d33-951a-6217c60e6353', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f3d7b700-0a0f-4d33-951a-6217c60e6353/30d23e30-0363-47f1-821a-127c95141a24.webm', 5, '2539728', 187, now() - interval '314284 seconds'),
  ('884a8e79-dbde-43d4-a51c-44941a177458', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f559f2e7-9fd4-44e3-b446-5a91c9df179e', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f559f2e7-9fd4-44e3-b446-5a91c9df179e/884a8e79-dbde-43d4-a51c-44941a177458.webm', 1, '1767465', 176, now() - interval '331943 seconds'),
  ('6c419dcb-0646-4d94-bd1e-23ff7b395135', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f559f2e7-9fd4-44e3-b446-5a91c9df179e', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f559f2e7-9fd4-44e3-b446-5a91c9df179e/6c419dcb-0646-4d94-bd1e-23ff7b395135.webm', 2, '3001547', 84, now() - interval '534521 seconds'),
  ('c1f48fc4-f6a5-44c8-97c1-ba8d282857d0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f559f2e7-9fd4-44e3-b446-5a91c9df179e', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f559f2e7-9fd4-44e3-b446-5a91c9df179e/c1f48fc4-f6a5-44c8-97c1-ba8d282857d0.webm', 3, '1177962', 167, now() - interval '88018 seconds'),
  ('38a5bf27-610f-40f9-9a17-b964bc1e06ed', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f559f2e7-9fd4-44e3-b446-5a91c9df179e', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f559f2e7-9fd4-44e3-b446-5a91c9df179e/38a5bf27-610f-40f9-9a17-b964bc1e06ed.webm', 4, '2762160', 37, now() - interval '502544 seconds'),
  ('2260f31c-3efd-4757-84f8-965ecf36beab', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f559f2e7-9fd4-44e3-b446-5a91c9df179e', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f559f2e7-9fd4-44e3-b446-5a91c9df179e/2260f31c-3efd-4757-84f8-965ecf36beab.webm', 5, '1490680', 32, now() - interval '437269 seconds'),
  ('643deb1d-936a-43bb-ab32-a3795103997b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f5ce431f-8284-483c-a38e-6e6d95fe705f', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f5ce431f-8284-483c-a38e-6e6d95fe705f/643deb1d-936a-43bb-ab32-a3795103997b.webm', 1, '836067', 61, now() - interval '550878 seconds'),
  ('2e67a469-db9a-4e29-a98f-29bfd4e2ca4e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f5ce431f-8284-483c-a38e-6e6d95fe705f', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f5ce431f-8284-483c-a38e-6e6d95fe705f/2e67a469-db9a-4e29-a98f-29bfd4e2ca4e.webm', 2, '1466684', 67, now() - interval '387529 seconds'),
  ('70186ed8-7521-460b-8ac6-9bebab01114d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f5ce431f-8284-483c-a38e-6e6d95fe705f', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f5ce431f-8284-483c-a38e-6e6d95fe705f/70186ed8-7521-460b-8ac6-9bebab01114d.webm', 3, '3478089', 154, now() - interval '590600 seconds'),
  ('66cbb8ad-9844-4c8c-ac94-c78c638b61d9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f5ce431f-8284-483c-a38e-6e6d95fe705f', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f5ce431f-8284-483c-a38e-6e6d95fe705f/66cbb8ad-9844-4c8c-ac94-c78c638b61d9.webm', 4, '1618168', 184, now() - interval '218587 seconds'),
  ('f81094bb-2c8a-4677-b972-0d3f98ebfd42', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f5ce431f-8284-483c-a38e-6e6d95fe705f', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f5ce431f-8284-483c-a38e-6e6d95fe705f/f81094bb-2c8a-4677-b972-0d3f98ebfd42.webm', 5, '3327642', 40, now() - interval '362169 seconds'),
  ('de925f8f-115d-4c8e-804f-a7eff82628e9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f8d0e948-1d08-48e5-8c31-8eb558cd774e', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f8d0e948-1d08-48e5-8c31-8eb558cd774e/de925f8f-115d-4c8e-804f-a7eff82628e9.webm', 1, '3337737', 190, now() - interval '415408 seconds'),
  ('d76a93d8-760d-4c1f-98e5-95cc0180c813', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f8d0e948-1d08-48e5-8c31-8eb558cd774e', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f8d0e948-1d08-48e5-8c31-8eb558cd774e/d76a93d8-760d-4c1f-98e5-95cc0180c813.webm', 2, '921116', 158, now() - interval '173931 seconds'),
  ('0d3784b5-2926-4590-ae61-8ad00737dc6a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f8d0e948-1d08-48e5-8c31-8eb558cd774e', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f8d0e948-1d08-48e5-8c31-8eb558cd774e/0d3784b5-2926-4590-ae61-8ad00737dc6a.webm', 3, '981586', 184, now() - interval '59701 seconds'),
  ('39a3f40a-e097-468a-b774-99a7357c26e7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f8d0e948-1d08-48e5-8c31-8eb558cd774e', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/f8d0e948-1d08-48e5-8c31-8eb558cd774e/39a3f40a-e097-468a-b774-99a7357c26e7.webm', 4, '372085', 64, now() - interval '29399 seconds'),
  ('ac9fb5f7-4d9f-421c-a735-918c2d10a0f0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f91df89e-7569-48f7-bb5e-788e2becff0f', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f91df89e-7569-48f7-bb5e-788e2becff0f/ac9fb5f7-4d9f-421c-a735-918c2d10a0f0.webm', 1, '1405089', 126, now() - interval '230894 seconds'),
  ('0bb11ca6-265c-4f62-9cad-0bfe8240429b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f91df89e-7569-48f7-bb5e-788e2becff0f', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f91df89e-7569-48f7-bb5e-788e2becff0f/0bb11ca6-265c-4f62-9cad-0bfe8240429b.webm', 2, '2380560', 103, now() - interval '229623 seconds'),
  ('80869e30-7cd5-4eac-b706-126c6f72da79', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f91df89e-7569-48f7-bb5e-788e2becff0f', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f91df89e-7569-48f7-bb5e-788e2becff0f/80869e30-7cd5-4eac-b706-126c6f72da79.webm', 3, '3480522', 191, now() - interval '420073 seconds'),
  ('d503c540-8b66-49e3-8300-18acba37648c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'faf5235d-7fe4-483e-a28c-43d60f2af5aa', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/faf5235d-7fe4-483e-a28c-43d60f2af5aa/d503c540-8b66-49e3-8300-18acba37648c.webm', 1, '2368973', 50, now() - interval '489905 seconds'),
  ('95497f5e-9079-449e-85c7-58746896bd6c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'faf5235d-7fe4-483e-a28c-43d60f2af5aa', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/faf5235d-7fe4-483e-a28c-43d60f2af5aa/95497f5e-9079-449e-85c7-58746896bd6c.webm', 2, '2540472', 101, now() - interval '262232 seconds'),
  ('9e2f8c9c-933e-4135-846e-09dbdf2bb033', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'faf5235d-7fe4-483e-a28c-43d60f2af5aa', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/faf5235d-7fe4-483e-a28c-43d60f2af5aa/9e2f8c9c-933e-4135-846e-09dbdf2bb033.webm', 3, '3438360', 69, now() - interval '583007 seconds'),
  ('5583ad4a-f247-4acf-b6b2-73de45f1b3fa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'faf5235d-7fe4-483e-a28c-43d60f2af5aa', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/faf5235d-7fe4-483e-a28c-43d60f2af5aa/5583ad4a-f247-4acf-b6b2-73de45f1b3fa.webm', 4, '1198940', 42, now() - interval '154970 seconds'),
  ('5a50ff04-039a-42d4-a8fd-b2280dccb24c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'faf5235d-7fe4-483e-a28c-43d60f2af5aa', 'First Take (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/faf5235d-7fe4-483e-a28c-43d60f2af5aa/5a50ff04-039a-42d4-a8fd-b2280dccb24c.webm', 5, '2002783', 58, now() - interval '191375 seconds'),
  ('deaabb08-1d47-4d45-aa59-347a0b06a87d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'fc738316-25ee-4325-8004-6a92690c9f02', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/fc738316-25ee-4325-8004-6a92690c9f02/deaabb08-1d47-4d45-aa59-347a0b06a87d.webm', 1, '1537860', 181, now() - interval '357052 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('68fec2c3-9c5e-408c-a946-e5f24c620c2d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c/68fec2c3-9c5e-408c-a946-e5f24c620c2d.webm', 1, '3120969', 99, now() - interval '449988 seconds'),
  ('41224358-5d5c-4971-8d6a-538884a23e22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c/41224358-5d5c-4971-8d6a-538884a23e22.webm', 2, '615493', 103, now() - interval '335573 seconds'),
  ('f894db9f-9d4a-456c-9555-1691a277d396', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c/f894db9f-9d4a-456c-9555-1691a277d396.webm', 3, '2005477', 35, now() - interval '451213 seconds'),
  ('ea2f67b6-b324-4b5d-971f-20bad50958ad', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd1f56c0-f8d2-4cbc-afd0-9cd397afdf5c/ea2f67b6-b324-4b5d-971f-20bad50958ad.webm', 4, '1134645', 28, now() - interval '93081 seconds'),
  ('0bfd35a5-861b-4784-99cc-a0835931000a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd4ef6c7-fffc-4652-a309-89dc0fbe9321', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd4ef6c7-fffc-4652-a309-89dc0fbe9321/0bfd35a5-861b-4784-99cc-a0835931000a.webm', 1, '295526', 77, now() - interval '33484 seconds'),
  ('3243febe-9b5e-4aa8-89bf-77075912109a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd4ef6c7-fffc-4652-a309-89dc0fbe9321', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd4ef6c7-fffc-4652-a309-89dc0fbe9321/3243febe-9b5e-4aa8-89bf-77075912109a.webm', 2, '1632261', 183, now() - interval '48636 seconds'),
  ('666f76ad-770e-45ab-a07b-e5344ac0669f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd4ef6c7-fffc-4652-a309-89dc0fbe9321', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd4ef6c7-fffc-4652-a309-89dc0fbe9321/666f76ad-770e-45ab-a07b-e5344ac0669f.webm', 3, '269472', 31, now() - interval '331058 seconds'),
  ('9ae2628d-fb12-40f2-9f93-a8fc174c718e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd4ef6c7-fffc-4652-a309-89dc0fbe9321', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd4ef6c7-fffc-4652-a309-89dc0fbe9321/9ae2628d-fb12-40f2-9f93-a8fc174c718e.webm', 4, '2679119', 193, now() - interval '437336 seconds'),
  ('16c9ff22-76ae-4c8c-91d1-2d86ca20eed8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd5ce190-433d-4085-bb25-def2074980f8', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd5ce190-433d-4085-bb25-def2074980f8/16c9ff22-76ae-4c8c-91d1-2d86ca20eed8.wav', 1, '2392029', 81, now() - interval '451375 seconds'),
  ('2b693d75-4990-417d-bcdd-6b7aa0c9e24d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd5ce190-433d-4085-bb25-def2074980f8', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd5ce190-433d-4085-bb25-def2074980f8/2b693d75-4990-417d-bcdd-6b7aa0c9e24d.wav', 2, '1040682', 31, now() - interval '105367 seconds'),
  ('00e43607-9bfd-4698-ac25-59d54c0b7c2e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd5ce190-433d-4085-bb25-def2074980f8', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fd5ce190-433d-4085-bb25-def2074980f8/00e43607-9bfd-4698-ac25-59d54c0b7c2e.wav', 3, '628761', 47, now() - interval '280073 seconds'),
  ('0756aeb6-be41-4f56-a398-295819976f8a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'fe3f3df2-3b1d-4be2-8ba0-129b42fe5251', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/fe3f3df2-3b1d-4be2-8ba0-129b42fe5251/0756aeb6-be41-4f56-a398-295819976f8a.webm', 1, '3445871', 136, now() - interval '274774 seconds'),
  ('cd962d33-b796-416d-9404-cd4d233f093a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fea006d1-b1b8-4422-9c13-b8353eda2dae', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fea006d1-b1b8-4422-9c13-b8353eda2dae/cd962d33-b796-416d-9404-cd4d233f093a.webm', 1, '3661981', 88, now() - interval '588442 seconds'),
  ('a2dc4c48-5a2d-40e0-985f-cff630776a22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fea006d1-b1b8-4422-9c13-b8353eda2dae', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fea006d1-b1b8-4422-9c13-b8353eda2dae/a2dc4c48-5a2d-40e0-985f-cff630776a22.webm', 2, '3697248', 129, now() - interval '175305 seconds'),
  ('cb4c7925-9a63-45ec-b504-4aeab4a7e3f7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fea006d1-b1b8-4422-9c13-b8353eda2dae', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fea006d1-b1b8-4422-9c13-b8353eda2dae/cb4c7925-9a63-45ec-b504-4aeab4a7e3f7.webm', 3, '3545938', 174, now() - interval '158406 seconds'),
  ('7e010664-cee7-4d32-b87f-4416ca874e55', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fea006d1-b1b8-4422-9c13-b8353eda2dae', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fea006d1-b1b8-4422-9c13-b8353eda2dae/7e010664-cee7-4d32-b87f-4416ca874e55.webm', 4, '1424777', 107, now() - interval '413782 seconds'),
  ('aa4ddf24-3b99-4e4d-97ea-b295fc061d1b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fea006d1-b1b8-4422-9c13-b8353eda2dae', 'Practice Session (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/fea006d1-b1b8-4422-9c13-b8353eda2dae/aa4ddf24-3b99-4e4d-97ea-b295fc061d1b.webm', 5, '2640813', 80, now() - interval '300016 seconds');

-- Recently viewed (22)
INSERT INTO public.song_views (user_id, song_id, viewed_at) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '0c094272-7a6d-4968-a920-be710c114e43', now() - interval '757836 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '5424ef8e-16cf-455f-9476-5579c6c138a6', now() - interval '689804 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '54730987-2550-4624-bc21-53fbb3c91762', now() - interval '52229 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '86226484-e557-4270-953d-a525050afee7', now() - interval '324908 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '9a1729ba-3c2d-4fa8-b28c-02fae4925b2c', now() - interval '504469 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'cf985aaa-6be4-421c-9903-8d53cd4f73ab', now() - interval '636585 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'db824ba2-2817-4def-949f-d046adb68d1f', now() - interval '522028 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '25b6d08f-6dd7-4464-b5da-1b905f408f3d', now() - interval '287032 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '26ed4a25-4cda-45c0-82ff-75e3995ced7c', now() - interval '447423 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '29fd8ea4-c33a-4129-bda4-5ff65a405a5d', now() - interval '192131 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3712fcf8-6abc-440c-a438-4d535704fec5', now() - interval '17417 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4b60dba6-1dc6-4ab7-a009-f6bec29cf738', now() - interval '484596 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '542259af-72ae-4628-8b05-854e1d71e85a', now() - interval '584617 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5d894c26-6998-4a00-abef-1c8ae4903b1f', now() - interval '522785 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '638bd7bb-9d6b-49f7-932b-b3e64aad84f9', now() - interval '303382 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6f39a974-3da9-4d95-a462-2843f05988b9', now() - interval '160516 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a1295da-fa6c-4c26-8a41-ced5fca739f9', now() - interval '74687 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9b0e7c39-8842-4e07-8f3b-c2958d3ff997', now() - interval '556668 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a37f9bf4-1c19-4600-9a69-d7d15b82b382', now() - interval '41364 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b9eb72c9-03c7-4dc8-ab31-373f3ac2782d', now() - interval '509980 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cf985aaa-6be4-421c-9903-8d53cd4f73ab', now() - interval '747962 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'db824ba2-2817-4def-949f-d046adb68d1f', now() - interval '345667 seconds')
ON CONFLICT (user_id, song_id) DO NOTHING;

