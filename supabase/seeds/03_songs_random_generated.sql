-- 03_songs_random_generated.sql
-- 200 generated songs for local development (`supabase db reset` / `supabase start`).
--
-- GENERATED FILE – do not edit by hand. Regenerate with:
--   npm run seed:generate            (or: node scripts/db/export-random-seed.mjs 200)
-- Source generator: scripts/db/random-seeder.mjs (20 deterministic anchor songs +
-- randomized songs covering every shape in testing/bdd/features/song.feature).
-- Generated: 2026-12-07T17:27:26.747Z
--
-- Depends on 01_auth_users.sql + 02_profiles.sql (owner ids) and the category
-- taxonomy created by the migrations. Timestamps are relative to now() so the
-- data always looks recent. The real song collection lives in the sibling
-- repository sacred-fire-songs-collection.

-- Compositions (200)
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('961b015b-a2cc-4f16-bbd9-4c60bc31b5e5', 'Morning Sunrise', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '0 seconds'),
  ('11b4a8a8-640a-4227-ba30-a126526784de', 'Danza del Cielo Curandero', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '60 seconds'),
  ('49ac0253-13b4-480d-b76c-c46c4fd9dd06', 'Down to the River', 'Traditional (Spiritual)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '120 seconds'),
  ('7064a945-910d-4747-a9c3-9e61f0e32d11', 'Donne Ricche', 'Nico Pérez & Fiona Helmer', true, NULL, true, false, now() - interval '180 seconds'),
  ('6dfb4524-b7d1-46a2-a826-ae2805b661be', 'Agüita que Vienes', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '240 seconds'),
  ('1e120ee0-bd36-44fe-abdd-7a22f1debb3e', 'Aguita de la Vida', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '300 seconds'),
  ('4d1b4e81-7837-494f-849f-dc0cae51c8f9', 'Pachamama', 'Medicine Family', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '360 seconds'),
  ('89db152f-1ec2-4ed2-bde7-a3c797a41c72', 'Espíritu del agua', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '420 seconds'),
  ('6b388904-d7ae-47e2-abf8-20d4b0e0f668', 'Grandmother Earth', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '480 seconds'),
  ('49238b30-f628-4aa3-b394-1647cce13639', 'Test Song', 'Test Author', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '540 seconds'),
  ('66ad244b-05c1-46ec-8a40-21832ccdef2c', 'Test Key Capo', 'Tester', true, NULL, true, false, now() - interval '600 seconds'),
  ('96d470ee-e214-4418-a27e-e91fef3d44f7', 'Canto Sem Fim', 'Santo Daime', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '660 seconds'),
  ('f234653d-22e8-46c4-a3b7-4d27e02be996', 'Eu sou Santa Maria', 'traditional', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '720 seconds'),
  ('5ca00602-f12f-4d5a-8885-40e6d535060c', 'Luz Divina', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, false, now() - interval '780 seconds'),
  ('50ae6402-88c7-4214-a0d6-c4c0896b3e42', 'Silent Prayer', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, false, now() - interval '840 seconds'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'Grandmother''s Song of the Thousand Rivers That Flow Together Toward the Ocean of Forgiveness and Peace 🌊', 'Ayla Nereo, Danit / Shimshai and Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '900 seconds'),
  ('e39ee266-dd7b-40cf-994f-b81567435782', 'Inan Tonanzin', 'Traditional (Nahuatl)', true, NULL, true, false, now() - interval '960 seconds'),
  ('f28a79a0-024d-4b3b-97d5-ceda0ff755fa', 'Wakan Tanka', 'Herbert  Quinteros', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '1020 seconds'),
  ('a7d23501-363b-4d87-8a46-cef2353c1cc0', 'Mother I Feel You', 'shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '1080 seconds'),
  ('fd0ef106-068b-4d00-8f25-4b36d138b00b', 'Hey Yamayo', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '1140 seconds'),
  ('3f000e29-76a3-4b2e-9894-0bafa980695c', 'Prayer for the Cielo', NULL, false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '511115 seconds'),
  ('9ef90859-92b7-4e09-bed4-40426528594c', 'Grandmother''s Sinfonía del Cóndor Bendita', 'Traditional (Camino Rojo) / Traditional & Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '662861 seconds'),
  ('c7bc0132-0f14-44de-ab23-24d80c12bcee', 'Canto al Jaguar', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '688611 seconds'),
  ('92e2618c-e4da-4f16-9797-7468ec06e8fb', 'Rezo al Pachamama Brillante', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '744616 seconds'),
  ('6fd68efe-a5ca-4296-9bc6-1305f3b338b9', 'Prayer for the Pachamama', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '786736 seconds'),
  ('e5add47b-cad6-4115-9405-6e41ebc7ffc5', 'Abuelo Águila Cósmico', 'Peia', false, NULL, true, true, now() - interval '1259586 seconds'),
  ('86f3a071-99ce-4037-8020-562f5673ac6f', 'Pájaro Floresta Viejo', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '1422458 seconds'),
  ('9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'Viento del Estrella Universal', 'Traditional (Umbanda) &amp; Nico Pérez and Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '1494037 seconds'),
  ('03259aae-85b6-4622-9962-d2c5be4cd1be', 'Latido de la Corazón Puro', 'Fiona Helmer &amp; Nico Pérez & Danit', false, NULL, true, false, now() - interval '1643558 seconds'),
  ('98169665-e928-49ef-8d6f-8e276ec9f8bd', 'Latido de la Pachamama', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '1939242 seconds'),
  ('1b1400d8-5163-4151-a633-a925786141ac', 'Pájaro Floresta Profundo', 'Santo Daime', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '2075247 seconds'),
  ('4b38e8f7-8a7a-4ec6-a8c1-781d98138264', 'Fuerza de la Mountain Sagrada', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', false, true, now() - interval '2387027 seconds'),
  ('5290a783-975d-43b7-ad7b-f1ed33d96705', 'Espíritu de la Estrella', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '2418907 seconds'),
  ('abe5358d-77a8-4c50-9855-5d8142ef66a8', 'Cura de la Cielo', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '2515012 seconds'),
  ('63bb2f28-13c7-460f-8381-92ca0726c509', 'Pájaro Mountain Verde', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, false, now() - interval '2603615 seconds'),
  ('d90f02a5-6bde-4b4b-92ff-de4801465487', 'Abuelita Selva', 'Traditional &amp; Fiona Helmer', true, NULL, true, true, now() - interval '2646753 seconds'),
  ('3c24252d-61aa-4119-80ff-6564af36c83a', 'Hino da Corazón Limpio', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '2779795 seconds'),
  ('26115010-d4d4-4398-8477-d04f43f7a29a', 'Cura de la Lluvia Viejo', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '2989897 seconds'),
  ('c053bf99-e35c-433c-a414-ed385f120924', 'Latido de la Colibrí Viejo', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '3065574 seconds'),
  ('f64ecf2f-30ad-4b94-b52d-e76aab3fcf62', 'Sinfonía del Floresta', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '3602742 seconds'),
  ('9d9acae7-8085-4e9a-9a6d-8fd710c2682c', 'Guardián del Colibrí', 'Nico Pérez', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '3990437 seconds'),
  ('0501f373-754c-4ab1-8b23-49565e513486', 'Luz de la Tierra Sagrado', 'Curawaka, Alonso del Río / Curawaka', false, NULL, false, true, now() - interval '4048973 seconds'),
  ('2dc98ea2-4a9b-4463-bfad-3321455489f6', 'Sinfonía del Águila Sagrada', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '4580592 seconds'),
  ('c6e7894b-bac1-4c28-9ee3-519c14e933c9', 'Danza del Flor', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '4592029 seconds'),
  ('f92dba1f-2038-4fc7-b840-2e4df2e5d8c6', 'Abuelo Floresta Viejo', 'Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '4648531 seconds'),
  ('406f523a-fc13-48c0-a052-aea7fbbd5bbb', 'Cura de la Montaña Sagrada', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '4867879 seconds'),
  ('f973c103-7efd-468e-9302-75538220c346', 'Pájaro Cielo', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '4938564 seconds'),
  ('78583838-312a-43f8-b44a-ba86c0f1b5ac', 'Abuelo Mountain', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '5028560 seconds'),
  ('5cd2ac28-d3b6-414f-88c2-e2955af4a759', 'Viento del Mar', 'Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '5031805 seconds'),
  ('18b5d6de-2e34-4a74-a963-8bf886a10222', 'Guardián del Agua Cósmico', 'Fiona Helmer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '5073134 seconds');
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('16ba7046-30f5-460e-82e9-f4c04360ac99', 'Espíritu de la Cóndor', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '5362042 seconds'),
  ('76987b54-2f51-43da-8382-686bd9eee481', 'Canção do Mar', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '5498896 seconds'),
  ('71c921c0-521a-4251-ad98-9e9fcc2c5d91', 'Pájaro Jaguar', 'Dario Hampi Pakari', true, NULL, true, false, now() - interval '5648842 seconds'),
  ('3e0c1684-2256-41d4-83ad-a05f39166719', 'Voz del Lluvia Limpio', 'Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '5810122 seconds'),
  ('e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'Canção do Agua Gratitud', 'Danit, Herbert Quinteros & Danit', true, NULL, true, true, now() - interval '6056053 seconds'),
  ('7b30a3c1-eefe-4d70-8d73-78d467bc7287', 'Pájaro Estrella 🔥', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '6121747 seconds'),
  ('4e796b4b-e8c1-44e3-a58a-114a0e6132e7', 'Grandmother''s Pájaro Medicina', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '6704911 seconds'),
  ('642d7277-2842-43d1-abcb-4bf40202c576', 'Voz del Corazón Cósmico', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '7034343 seconds'),
  ('f4cfe115-4d69-4a46-bea8-4c1f91783ed5', 'Voz del Medicina Profundo', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '7146823 seconds'),
  ('1cc5673e-2033-46d6-adbb-93ae39772fb9', 'Camino del Estrella Verde', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '7468479 seconds'),
  ('b46ce544-b330-4ff3-9d7b-0b841ca80428', 'Prayer for the Vida', 'Peia', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '7978871 seconds'),
  ('02228089-5819-4278-94de-71441668e5a5', 'Viento del Agua Verde', 'Xavier Rudd', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '8047166 seconds'),
  ('20d6218b-031b-42ec-ada2-87ebd84038cc', 'Prayer for the Cielo Divino', 'Nina / Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '8071624 seconds'),
  ('94f342e8-16e2-405e-adfb-71ee60c2cf32', 'Abuelo Lluvia', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '8109950 seconds'),
  ('b3635466-d73e-421d-9709-02fefdf4a89d', 'Espíritu de la Agua', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '8301229 seconds'),
  ('ef787c4f-0e41-4d00-9d9f-d47a37e8d24c', 'Pájaro Cielo Gratitud', 'Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '8817712 seconds'),
  ('8b8eff16-124c-4986-bbbf-584ebfd6abca', 'Hino da Tierra Universal', '  Dario Hampi Pakari ', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '8999729 seconds'),
  ('fe948d62-af05-4004-b1c3-15e1898c93a2', 'Espíritu de la Pachamama Limpio', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '9039411 seconds'),
  ('7f4c2fd2-8a8d-456e-a1fc-f1d7091bfa67', 'Canção do Mar', 'Fiona Helmer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '9128127 seconds'),
  ('befe5b19-b7e2-4f29-ba0e-2841084b85b1', 'Hino da Mar Curandero', '  Danit ', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, true, now() - interval '9454951 seconds'),
  ('d28539e3-3e25-4235-9240-e656673f1310', 'Espíritu de la Selva (Latido de la Tierra version, as sung at the long night ceremony)', 'Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '9914330 seconds'),
  ('0ed70beb-9bad-46c3-889b-007fdeafeac8', 'Ecos del Águila', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '10195140 seconds'),
  ('bc44fcd0-ae00-4162-9441-51f2f4db097e', 'Guardián del Colibrí', 'Nico Pérez', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '10634026 seconds'),
  ('2efe5c03-8843-443b-b156-78d387132889', 'Rezo al Floresta', 'Curawaka / Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '10935606 seconds'),
  ('ca4fd6a8-0b16-4751-aaa7-9103171ea66d', 'Danza del Vida', 'Diego Palma', true, NULL, false, false, now() - interval '11071894 seconds'),
  ('70c66f58-7d8d-410f-87d8-f8060c0d6031', 'Prayer for the Agua Cielo', 'Traditional and Peia', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '11324649 seconds'),
  ('9aa1616d-94f3-4a95-b2f7-e265f4a90f3d', 'Canto al Sol Universal', '  Santo Daime ', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '11347151 seconds'),
  ('b22cbdfd-c1e9-4206-8348-644c8689d6ef', 'Abuelo Corazón Cielo', 'Santo Daime &amp; Ayla Nereo, Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '11466344 seconds'),
  ('931dcbfa-a6b2-49e0-a9c1-308ae833c49d', 'Pájaro Pachamama Universal', 'Ayla Schafer', true, NULL, true, false, now() - interval '11784388 seconds'),
  ('98df1329-c226-4010-bd74-37c3cba5ba31', 'Guardián del Pachamama', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '11837394 seconds'),
  ('4c71fd01-5606-4bf4-b6fc-99554d108f7c', 'Pájaro Bosque Gratitud', 'Santo Daime & Traditional (Umbanda) and Ayla Schafer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '11987278 seconds'),
  ('50d30cfc-e6df-4e43-8020-e970a7c6cb15', 'Abuelo Sol Profundo', 'Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', false, false, now() - interval '12400275 seconds'),
  ('238cd10c-2c98-410c-90f8-cbdacc2f777a', 'Abuelo Floresta Ancestral 🔥', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '12455936 seconds'),
  ('56b7e061-bcab-4568-8227-ac54ca091d3e', 'Abuelita Piedra Profundo', 'Xavier Rudd', true, NULL, true, false, now() - interval '12460344 seconds'),
  ('8bb79795-bbb9-44d1-b912-87dae428783c', 'Prayer for the Pachamama Eterno', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '12749814 seconds'),
  ('dfe65222-bee7-4c40-8b3c-31b9ba2e8468', 'Voz del Cóndor', 'Fiona Helmer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '12924387 seconds'),
  ('fd7deacd-7a66-4a75-a7b2-96ee95235649', 'Viento del Lluvia Profundo', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '13314533 seconds'),
  ('406f88cc-a9d8-4476-9512-f957cfa59d07', 'Pájaro Tierra', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '13354244 seconds'),
  ('c25b9ccc-56ff-488d-9cc3-f31931dd5cda', 'Song of the Floresta', 'Peia', true, NULL, false, true, now() - interval '13664779 seconds'),
  ('467cca04-1366-4136-8e70-a4b3637304af', 'Canção do Medicina', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '13706094 seconds'),
  ('d34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'Prayer for the Corazón Profundo', 'Danit, Traditional (Camino Rojo), Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '14399234 seconds'),
  ('7acdc055-c745-4f49-bbb7-23deaf34efe3', 'Llamado del Mar Amor', 'Nico Pérez, Alain Merens', true, NULL, true, false, now() - interval '14506831 seconds'),
  ('f4cb6544-6f52-4707-8924-67549a215dec', 'Abuelo Cóndor Cielo', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '14530148 seconds'),
  ('7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'Hino da Mountain Curandero', 'Peia, Ayla Schafer, Traditional (Umbanda)', true, NULL, true, false, now() - interval '14547892 seconds'),
  ('f40cbf92-e992-4ee0-a830-8461fd3e6a2d', 'Voz del Águila Eterno', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '14710562 seconds'),
  ('ddb42e4a-4f13-4b9d-8162-9e83cccc5176', 'Rezo al Piedra Viejo', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '14800680 seconds'),
  ('98df05ac-4ab3-49d8-a77d-3ecbd538d8ca', 'Sinfonía del Sol', 'Alain Merens', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '14870903 seconds'),
  ('b069a5fa-5d2f-4957-b6be-42364c2ad770', 'Espíritu de la Estrella Cielo', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '15017399 seconds'),
  ('f3d4b925-a56d-48b2-a34a-44d0d0cefc35', 'Luz de la Floresta Gratitud', 'cari el', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '15052531 seconds'),
  ('fcd826fa-bee1-4632-a327-9db8884fd78c', 'Latido de la Fuego Amor', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '15130218 seconds');
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'Cura de la Pachamama', 'Nina, Xavier Rudd', false, NULL, true, false, now() - interval '15194965 seconds'),
  ('848b4bf6-f117-4ec3-911f-c87461ed311e', 'Cura de la Lluvia Eterno', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '15718353 seconds'),
  ('5ab69cfd-a1d0-42be-9a40-a4b8fe86386b', 'Luz de la Medicina Puro', '  Cari El ', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '15895692 seconds'),
  ('c6f2b7e7-51c7-47d7-ab2c-6e1ccf9ffaf5', 'Danza del Cóndor Universal', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '16155804 seconds'),
  ('25fdae11-9b72-46c6-815d-7af4274c6a40', 'Canto al Lluvia Bendita 🔥', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '16362515 seconds'),
  ('7a273943-d521-4d07-b44b-e60b7c452b20', 'Guardián del Flor Bendita', 'Traditional (Camino Rojo), Alonso del Río', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', false, true, now() - interval '16386480 seconds'),
  ('43021aab-8a0a-4200-b725-b74d4974d980', 'Luz de la Pachamama Ancestral', '  Danit ', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '16539038 seconds'),
  ('e1bea378-8e22-4f4e-9c40-04fb09607499', 'Song of the Cielo Viejo', 'Danit', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '16747649 seconds'),
  ('a52bba73-48ad-4ac8-a913-2a95d6187c45', 'Espíritu de la Floresta Sagrado', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '16997059 seconds'),
  ('c170aa8a-5341-4adf-8c8d-d6e78bcb8fc0', 'Sinfonía del Lluvia Limpio', 'Ayla Schafer / Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '17011732 seconds'),
  ('2ef4588a-dfa2-433d-9f5d-d04f02bcfa03', 'Abuelita Mar', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '17699329 seconds'),
  ('d24de494-9b00-4d2b-96bf-e98e7e61c1e2', 'Hino da Montaña', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '17708294 seconds'),
  ('eee40d80-0280-4c5f-8f3f-c1e6a5b6adb6', 'Abuelo Águila', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '18334640 seconds'),
  ('787257ba-b7c2-41fb-91ae-ac44f67a1584', 'Pájaro Estrella Sagrado', 'Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '18582865 seconds'),
  ('d2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'Viento del Pachamama Sagrado', 'Santo Daime & Traditional (Camino Rojo)', true, NULL, true, false, now() - interval '18585458 seconds'),
  ('f643294a-e695-4b6b-b43a-2489986339b3', 'Canto al Colibrí', 'Xavier Rudd', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '18611453 seconds'),
  ('fb70ffb8-9e2b-4143-acee-ee85e56c10a8', 'Hino da Flor Profundo', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '18712973 seconds'),
  ('28e41378-295b-4090-8d31-d7ed84dfe9df', 'Camino del Pachamama Verde', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, true, now() - interval '18822141 seconds'),
  ('651e713a-4020-4247-9bf6-1fe7088bda3f', 'Pájaro Luna Profundo 🔥', 'Xavier Rudd', true, NULL, true, true, now() - interval '18911201 seconds'),
  ('6b2b8499-fb0c-40a8-9975-19d8190d0430', 'Pájaro Estrella', NULL, true, NULL, true, true, now() - interval '18953187 seconds'),
  ('79e6a7ba-62e2-4407-a83d-4d8ccec7358b', 'Abuelita Mar Universal', 'Herbert Quinteros', true, NULL, false, true, now() - interval '19077146 seconds'),
  ('57d98e8a-10fb-4faf-9acf-a88e808820f4', 'Danza del Cóndor', 'Nico Pérez', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '19163286 seconds'),
  ('05e02350-8404-4ea7-9f82-33e54011829b', 'Hino da Águila', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '19194687 seconds'),
  ('982410b8-559b-4b19-b227-5240d4323521', 'Ecos del Mountain', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '19230221 seconds'),
  ('ee4b6195-67bc-454e-a222-a708607b1cdc', 'Canção do Montaña Gratitud', 'Fiona Helmer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '19312693 seconds'),
  ('0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'Abuelo Mar', 'Herbert Quinteros, Dario Hampi Pakari / Cari El', true, NULL, true, true, now() - interval '19486112 seconds'),
  ('4bd646b6-a7a8-40e9-a78d-f388dd39d69b', 'Viento del Selva Limpio', 'Traditional, Fiona Helmer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, false, now() - interval '19597732 seconds'),
  ('b282e6b9-682a-42e0-97e5-9e5f45693e9f', 'Latido de la Mar', 'Alonso del Río', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '19801946 seconds'),
  ('ec4bfebd-89f3-49a6-a4a0-402d5458a1a8', 'Latido de la Sol Curandero', 'Traditional', true, NULL, true, false, now() - interval '20320863 seconds'),
  ('edbc41ad-c224-4e5e-9ef7-baf92892807b', 'Song of the Estrella', 'Diego Palma', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '20348319 seconds'),
  ('f8fd511e-4ec6-44e3-b83a-9a781293403e', 'Prayer for the Fuego Bendita', 'Alain Merens and Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '20390982 seconds'),
  ('1b6c3773-c37b-4fd5-9ba6-031dd7f9e965', 'Latido de la Cielo', 'Ayla Nereo / Herbert Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '20522000 seconds'),
  ('e2114e15-ef7f-4fa3-9baf-f20aa654a49b', 'Abuelita Jaguar Viejo', 'Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '20665533 seconds'),
  ('90e303c3-2260-41cf-bd59-6d5aab91a84d', 'Voz del Medicina', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '20938569 seconds'),
  ('db901cae-85f9-4706-b420-bb25c77af5fe', 'Luz de la Fuego', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '20997680 seconds'),
  ('5533e847-406d-43e6-84cb-d79132b962f7', 'Llamado del Fuego Eterno', 'Diego Palma', true, NULL, true, false, now() - interval '21405899 seconds'),
  ('dad6ff42-d9d4-4a55-a156-2c52ec691448', 'Danza del Corazón Viejo', 'Cari El and Nico Pérez and Peia', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '21412783 seconds'),
  ('4707cd22-b0b7-4a03-92df-b4a4274c9804', 'Canção do Estrella', 'Nico Pérez', true, NULL, true, true, now() - interval '21421831 seconds'),
  ('02f72a9a-f172-4513-ad1c-66adf1bfb886', 'Espíritu de la Estrella', NULL, false, NULL, true, false, now() - interval '21594285 seconds'),
  ('55edec4d-3258-4825-8b6c-8493076e779b', 'Abuelita Selva', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '22065080 seconds'),
  ('98272934-4a12-47b7-b03f-d8d43ad53315', 'Hino da Montaña Profundo', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '22332726 seconds'),
  ('b7179f7f-4da4-41f4-80cc-5589bf9e61e1', 'Canto al Colibrí Ancestral', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '22351200 seconds'),
  ('22d7d958-bf14-47ef-9f2c-003c5b839114', 'Llamado del Mountain', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '22463749 seconds'),
  ('ddfc5a12-f96f-4b50-99d0-026b98d36458', 'Llamado del Águila Verde', 'Herbert  Quinteros', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '23099842 seconds'),
  ('a898604a-eddd-4957-84cb-9678d68d9886', 'Canção do Pachamama Viejo', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '23451311 seconds'),
  ('ec1ab0b8-430d-4643-b4d5-1d15fae69ecd', 'Espíritu de la Montaña', 'Traditional  (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '23522353 seconds'),
  ('6cfcd020-de73-4957-9306-bc58d291b48a', 'Espíritu de la Jaguar Universal', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '23615108 seconds'),
  ('76306c6e-52d0-4bb3-8598-0072f414b8b7', 'Canto al Flor Universal', 'Diego Palma & Fiona Helmer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '23664741 seconds'),
  ('888dca79-9828-45e5-b6ca-9ac2afd4b313', 'Camino del Bosque', 'Xavier Rudd, Xavier Rudd', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '23667325 seconds'),
  ('a2ef867e-66c9-4fb0-a865-aee10a44fb97', 'Luz de la Bosque', 'Peia', true, NULL, true, true, now() - interval '23742977 seconds');
INSERT INTO public.compositions (id, title, original_author, is_public, owner_id, has_chords, has_melody, created_at) VALUES
  ('daf4434d-db15-435a-a956-cea38a3d5e09', 'Ecos del Agua', 'Shimshai', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '23752756 seconds'),
  ('b9524c3c-3663-434c-9365-d629440e6b4d', 'Luz de la Cielo Ancestral', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '23988370 seconds'),
  ('b5dbc25c-cdb7-4053-9d35-4193a1db61a5', 'Viento del Vida', 'Alonso del Río', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '24036306 seconds'),
  ('ef098080-a7fc-4e6e-a5d8-afa318cd45c0', 'Abuelo Mountain Divino', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '24720734 seconds'),
  ('0a7c65ff-f195-4e5f-a385-0b47e1d10019', 'Prayer for the Montaña Cielo', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '24918753 seconds'),
  ('189ba3f7-6c31-4d40-82d9-032da0504986', 'Abuelo Tierra Sagrada', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '25471784 seconds'),
  ('597d8b60-4222-49f2-beab-6c0f9ec0dc72', 'Canto al Fuego Viejo', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '25481458 seconds'),
  ('8f6b6952-3517-464e-b051-a8dfa7fdd682', 'Latido de la Tierra', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', false, true, now() - interval '25684104 seconds'),
  ('922412bb-c801-4d12-8b20-db590b014639', 'Luz de la Floresta', 'Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '25971987 seconds'),
  ('edf7b1ca-56d0-4846-9d54-d43c524b13ff', 'Camino del Flor', 'Alonso del Río / Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '25977634 seconds'),
  ('eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'Sinfonía del Pachamama', 'Curawaka', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '26291745 seconds'),
  ('e0939b97-6440-4b89-abf7-345ffbdfda63', 'Abuelita Sol', 'Alonso del Río & Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, false, now() - interval '26407466 seconds'),
  ('f634d1bd-e4b3-4ff7-a04f-d5850db31659', 'Rezo al Águila Limpio', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '26437616 seconds'),
  ('1816bee6-be2d-4c54-bd48-30e6a7dd7bb8', 'Prayer for the Piedra Amor (Canto al Corazón version, as sung at the long night ceremony)', 'Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', false, true, now() - interval '26638784 seconds'),
  ('66f72013-fda1-444b-9bb4-74da5e457a47', 'Voz del Luna Bendita 🔥', 'Santo Daime', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '27080219 seconds'),
  ('6e847b7f-4a3f-40df-8ed7-bf8a450bf528', 'Sinfonía del Piedra', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '27353854 seconds'),
  ('fb13c964-d182-44f8-b21a-34c917daca73', 'Llamado del Jaguar Cósmico', 'cari el', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '27371770 seconds'),
  ('ce26bde3-5c92-4cff-9ae2-a0477fdc8207', 'Ecos del Colibrí Amor', '', true, NULL, true, true, now() - interval '27510870 seconds'),
  ('b1062ee2-1f2b-44d5-9ea4-3fd790f78613', 'Canção do Floresta', 'Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '27916985 seconds'),
  ('d11719c3-bcec-4937-9687-beed71bc7360', 'Canto al Lluvia Limpio', '', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '28073447 seconds'),
  ('4c1d2271-fd2b-47ff-a3f9-887a942b6a2b', 'Canto al Estrella Amor', '  Curawaka ', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '28187396 seconds'),
  ('1f51be73-e14d-4f77-8f87-fc1bc9109f71', 'Canção do Jaguar Verde', 'Nico Pérez', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '28333231 seconds'),
  ('4c694b89-106d-4b98-8ea7-e994f67873d4', 'Grandmother''s Latido de la Mountain', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '28352221 seconds'),
  ('665d7846-5e9b-4b81-9a67-272a65f3abbc', 'Ecos del Montaña Gratitud', 'Ayla Nereo', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '28730397 seconds'),
  ('c1567e35-fd4b-406f-9fdb-ff2ccae9c4c6', 'Guardián del Tierra Sagrado', 'Danit', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '28775609 seconds'),
  ('a0fc41a0-2d7e-4e34-a0e6-4e60e0f1ca24', 'Rezo al Medicina Viejo', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '28847462 seconds'),
  ('a7d9bd5f-7842-4d6b-a7fc-ba24e89c98a4', 'Canto al Montaña Profundo', 'Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', false, false, now() - interval '28968362 seconds'),
  ('efea1e63-2778-400e-8827-8463e864ea20', 'Luz de la Vida Universal', NULL, true, NULL, true, false, now() - interval '29408192 seconds'),
  ('cd527dee-54d7-44bc-a5a4-6073b784a9f0', 'Hino da Estrella', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '30292028 seconds'),
  ('30af1384-ed47-4372-9717-a9797a104d52', 'Ecos del Lluvia Amor', 'Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '30424019 seconds'),
  ('6076c167-867e-4201-ba2a-10ac971bcc1c', 'Rezo al River Cósmico', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '30885103 seconds'),
  ('c8a96aff-3aa7-466c-a461-f1f2e7912357', 'Canção do Colibrí Ancestral', NULL, false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '31132865 seconds'),
  ('5d9969b9-beb9-4f84-a73c-9f396c342ead', 'Luz de la Bosque Gratitud', 'Traditional', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '31140367 seconds'),
  ('1bb98986-34d5-45f5-bff3-14ba03f6b5aa', 'Luz de la Colibrí Bendita', 'Danit', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, false, now() - interval '31467501 seconds'),
  ('ae4abbb5-7095-4c45-8cd7-0ff28b34f741', 'Viento del Montaña Curandero', 'Nico Pérez', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, false, now() - interval '31729232 seconds'),
  ('29db8fb7-0402-48cc-b2db-40ce44046d30', 'Viento del Lluvia Puro', 'Ayla Nereo', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', false, true, now() - interval '31948213 seconds'),
  ('a92dd0c0-9985-4862-99f4-e65ab625ca2a', 'Espíritu de la Estrella Viejo', 'Cari El', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '32007862 seconds'),
  ('fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'Camino del Jaguar Curandero', 'Alonso del Río', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', true, true, now() - interval '32051955 seconds'),
  ('f8274be9-9cfd-4408-aa7e-53b7023c29dd', 'Canto al Bosque Divino', 'Traditional (Umbanda)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, false, now() - interval '32189710 seconds'),
  ('80bc2407-fa06-4fe3-abdd-811c129a878b', 'Sinfonía del Medicina', 'Ayla Nereo and Dario Hampi Pakari / Traditional (Camino Rojo)', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '32215433 seconds'),
  ('b51968a4-9eb4-425f-b781-8d0bf5dd7045', 'Guardián del Mountain Curandero', 'Peia / Cari El', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '32270447 seconds'),
  ('d2474ed2-c675-40da-a8cb-f9a9fdac4d5b', 'Canto al Selva', 'fiona helmer', false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '32419405 seconds'),
  ('32ff2fc4-b503-488a-95fb-fa68187893b4', 'Prayer for the Selva Cielo', 'Dario Hampi Pakari', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '32534291 seconds'),
  ('af23ca2a-7901-4e69-9992-26f84badd072', 'Latido de la Tierra', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '32580773 seconds'),
  ('c0aa409b-a436-40ed-b7b2-e224388ba964', 'Fuerza de la Fuego Profundo', 'Ayla Schafer', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, false, now() - interval '32806805 seconds'),
  ('909a5dbb-5535-4498-85f5-0e698267bafa', 'Prayer for the Flor', NULL, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', true, true, now() - interval '33012208 seconds'),
  ('2bc676c2-5dea-4e32-8e44-3171ba776820', 'Viento del Pachamama Puro', 'Alain Merens', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', true, true, now() - interval '33716533 seconds'),
  ('0265318e-0c7b-4e9d-bcc1-c9a6859b8cc9', 'Canção do Corazón', 'Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', false, true, now() - interval '33843987 seconds'),
  ('3d20f822-590c-4810-94f2-3f1456c0a295', 'Viento del Flor Profundo', 'Cari El, Herbert Quinteros & Nina', true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', true, true, now() - interval '34402240 seconds'),
  ('03aeae07-0161-44dc-8d6c-6357fc36f53f', 'Hino da Corazón', NULL, true, NULL, true, false, now() - interval '34460253 seconds');

-- Song versions (222)
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('1b9706f1-3477-4b41-b1de-2d51fd45201d', '961b015b-a2cc-4f16-bbd9-4c60bc31b5e5', 'Standard', '{title: Morning Sunrise}
{artist: Shimshai}
{key: C}
{Capo: 2}
[C]Morning sun [G]rising high
[Am]Over the [F]mountain top
[Em]And there is [G]light

{subtitle: Another song}', NULL, 'C', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '0 seconds'),
  ('8b65424b-bbca-487c-8f9e-4fd729b05d4d', '11b4a8a8-640a-4227-ba30-a126526784de', 'Standard', '{title: Danza del Cielo Curandero}
{artist: Herbert Quinteros}
{key: E}
{c: Canto para abrir el fuego}

[E]Danza del cielo [A]curandero
[B]Baila con el [E]viento entero
[E]Luna, luna, [A]luna llena
[B]Brilla en la [E]noche entera', NULL, 'E', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '60 seconds'),
  ('445cb281-a8a9-445a-bdc7-977d3fa6d99f', '49ac0253-13b4-480d-b76c-c46c4fd9dd06', 'Standard', '{title: Down to the River}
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
  ('10a30068-e296-4d30-8728-9e46ebad5292', '6dfb4524-b7d1-46a2-a826-ae2805b661be', 'Temazcal version', '{title: Agüita que Vienes}
{artist: Traditional}
{key: Am}
{capo: 2}
{ci: Temazcal version – slower, no chorus}

[Am]Agüitay, [G]agüita
[F]Agüita que [Em]vienes', NULL, 'Am', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '180 seconds'),
  ('e58dc266-75f9-4532-95cc-3242c0a1dc31', '7064a945-910d-4747-a9c3-9e61f0e32d11', 'Standard', '{title: Donne Ricche}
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
  ('ea370d3a-385d-412c-8bcf-ecbcc33394a4', '6dfb4524-b7d1-46a2-a826-ae2805b661be', 'Standard', '{title: Agüita que Vienes}
{artist: Traditional}
{key: Bm}

[Bm]Agüitay, [A]agüita
[G]Agüita que [F#m]vienes
[Bm]Del cielo a la [A]tierra
[G]Lavando mis [Bm]penas', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '240 seconds'),
  ('d71b5032-55b2-4e04-b730-31b690790e32', '1e120ee0-bd36-44fe-abdd-7a22f1debb3e', 'Standard', '{title: Aguita de la Vida}
{artist: Danit}
{key: Em}

[Em]Aguita de la [C]vida
[G]Lava mi co[D]razón
[Em]Aguita de la [C]vida
[G]Dame tu ben[D]dición', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '300 seconds'),
  ('f6f888d6-4293-4e7c-b6f1-e72e4113db30', '4d1b4e81-7837-494f-849f-dc0cae51c8f9', 'Standard', '{title: Pachamama}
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
  ('03296c3c-f59d-42be-95ef-beb0c6223c5d', '89db152f-1ec2-4ed2-bde7-a3c797a41c72', 'Standard', '{title: Espíritu del agua}
{artist: Traditional}
{key: Am}

[Am]Espíritu del [G]agua
[F]Límpiame el co[E]razón
[Am]Espíritu del [G]agua
[F]Llévate mi do[E]lor', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '420 seconds'),
  ('6410e9b7-0ac0-4a34-b891-18bd7084aec7', '6b388904-d7ae-47e2-abf8-20d4b0e0f668', 'Standard', '{title: Grandmother Earth}
{artist: Traditional}

Grandmother Earth, I feel you under my feet
Grandmother Earth, I hear your heartbeat
Grandmother Earth, carry me home
Grandmother Earth, I am never alone', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '480 seconds'),
  ('76866c30-6737-4c81-abf2-8de150da5971', '49238b30-f628-4aa3-b394-1647cce13639', 'Standard', '{title: Test Song}
[Am]Hello [G]World', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '540 seconds'),
  ('5657b833-5c89-469e-be8f-c42f688555bc', '66ad244b-05c1-46ec-8a40-21832ccdef2c', 'Standard', '{t: Test Key Capo}
{a: Tester}
{k: Em}
{capo: 3}
[Em]Testing [G]Key and Capo', NULL, 'Em', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '600 seconds'),
  ('92b651c3-49e8-4887-a7cf-7e3198f58041', '96d470ee-e214-4418-a27e-e91fef3d44f7', 'Standard', '{title: Canto Sem Fim}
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
  ('1928e270-34c8-4b7c-a614-c3689bde9795', 'f234653d-22e8-46c4-a3b7-4d27e02be996', 'Standard', '{title: Eu sou Santa Maria}
{author: traditional}
{key: D}

[D]Eu sou Santa [A]Maria
[G]Eu sou a [D]luz do dia', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '720 seconds'),
  ('927cfd0e-d0a9-4a42-8991-df743ed87bdb', '50ae6402-88c7-4214-a0d6-c4c0896b3e42', 'Standard', '', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '840 seconds'),
  ('65f7f366-a709-45a3-afec-02fb00bafd87', '84bed3df-4ba5-443c-8a02-946d56397970', 'Standard', '{title: Grandmother''s Song of the Thousand Rivers That Flow Together Toward the Ocean of Forgiveness and Peace 🌊}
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
  ('a8868b22-bd67-4ade-bc8d-46437dbe7859', 'e39ee266-dd7b-40cf-994f-b81567435782', 'Standard', '{title: Inan Tonanzin}
{artist: Traditional (Nahuatl)}
{key: D}

[D]Inan [D/F#]Tonanzin, [G]madre de la [C#m7]tierra
[F#m]Inan [Bm]Tonanzin, [A]tlazohcamati', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '960 seconds'),
  ('2eab3e24-7157-43d4-bccf-cfdce6bb43b8', 'f28a79a0-024d-4b3b-97d5-ceda0ff755fa', 'Standard', '{title: Wakan Tanka}
{artist: Herbert  Quinteros}

Wakan Tanka, tunkashila
Wakan Tanka, unshimala ye', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '1020 seconds'),
  ('75631d05-60fb-4382-9d52-9e892a545f1a', 'a7d23501-363b-4d87-8a46-cef2353c1cc0', 'Standard', '{title: Mother I Feel You}
{artist: shimshai}
{key: C}

[C]Mother I feel you [F]under my feet
[G]Mother I hear your [C]heartbeat', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '1080 seconds'),
  ('4d26de23-f797-4b57-85be-43a595077056', 'fd0ef106-068b-4d00-8f25-4b36d138b00b', 'Standard', '{title: Hey Yamayo}
{artist: Curawaka}
{key: Dm}

[Dm]Hey yamayo, [C]hey yamayo
[Bb]Hey yama [A]yama yo', NULL, 'Dm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '1140 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('752405ee-e430-45a2-ac36-a6158fcfd6d1', '3f000e29-76a3-4b2e-9894-0bafa980695c', 'Standard', '{title: Prayer for the Cielo}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '511115 seconds'),
  ('a54aaf78-8987-4a4a-955b-c3fa12e70638', '9ef90859-92b7-4e09-bed4-40426528594c', 'Standard', '{title: Grandmother''s Sinfonía del Cóndor Bendita}
{artist: Traditional (Camino Rojo) / Traditional & Dario Hampi Pakari}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '662861 seconds'),
  ('91cd05bd-e008-4d5c-a023-0085586e5a0b', 'c7bc0132-0f14-44de-ab23-24d80c12bcee', 'Standard', '{title: Canto al Jaguar}
{artist: Traditional (Camino Rojo)}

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
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '688611 seconds'),
  ('ce13214e-1349-4277-b1e6-fc2ad75909bb', '6fd68efe-a5ca-4296-9bc6-1305f3b338b9', 'Live version', '{title: Prayer for the Pachamama}
{ci: alternative version}
{artist: Traditional (Camino Rojo)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'F', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '700336 seconds'),
  ('d40b1820-02bf-44b9-8613-5d32e85231f0', '92e2618c-e4da-4f16-9797-7468ec06e8fb', 'Standard', '{title: Rezo al Pachamama Brillante}
{artist: Shimshai}
{key: F}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '744616 seconds'),
  ('cec077dd-9dc6-464b-b713-35adde801847', '6fd68efe-a5ca-4296-9bc6-1305f3b338b9', 'Standard', '{title: Prayer for the Pachamama}
{artist: Traditional (Camino Rojo)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Em', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '786736 seconds'),
  ('0d212683-2f82-4b87-a6af-1876df87cc9c', 'e5add47b-cad6-4115-9405-6e41ebc7ffc5', 'Standard', '{title: Abuelo Águila Cósmico}
{artist: Peia}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '1259586 seconds'),
  ('f876a867-4477-4131-91a2-ee90cbd036db', '86f3a071-99ce-4037-8020-562f5673ac6f', 'Standard', '{title: Pájaro Floresta Viejo}
{artist: Danit}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '1422458 seconds'),
  ('5785867b-7c81-4c1c-95e1-1551c5fad2a8', '9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'Standard', '{title: Viento del Estrella Universal}
{artist: Traditional (Umbanda) &amp; Nico Pérez and Danit}
{key: Dm}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'Dm', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=5qap5aO4i9A', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '1494037 seconds'),
  ('5b5c9775-dbf4-4497-9ace-9e5eb814b1ef', '03259aae-85b6-4622-9962-d2c5be4cd1be', 'Standard', '{title: Latido de la Corazón Puro}
{artist: Fiona Helmer &amp; Nico Pérez & Danit}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'E', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '1643558 seconds'),
  ('02429afc-c103-48d1-9255-1ef2150be4b9', '98169665-e928-49ef-8d6f-8e276ec9f8bd', 'Standard', '{title: Latido de la Pachamama}
{artist: Traditional (Camino Rojo)}
{key: F}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '1939242 seconds'),
  ('862ffd87-d59a-4b34-b9d4-ca434af525d6', '1b1400d8-5163-4151-a633-a925786141ac', 'Standard', '{title: Pájaro Floresta Profundo}
{artist: Santo Daime}
{key: F#m}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '2075247 seconds'),
  ('51b72c4f-b9df-421a-9d3a-f69da0e75bbe', '4b38e8f7-8a7a-4ec6-a8c1-781d98138264', 'Standard', '{title: Fuerza de la Mountain Sagrada}
{artist: Nina}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'E', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '2387027 seconds'),
  ('7935ae1a-1e7f-4b3e-a87b-e89593597888', '5290a783-975d-43b7-ad7b-f1ed33d96705', 'Standard', '{title: Espíritu de la Estrella}
{artist: Nina}
{key: C#m}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'C#m', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '2418907 seconds'),
  ('df2c6f8f-72f8-4fe7-96cd-b31020cb0946', 'abe5358d-77a8-4c50-9855-5d8142ef66a8', 'Standard', '{title: Cura de la Cielo}
{artist: Ayla Nereo}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '2515012 seconds'),
  ('7458bc15-d119-42b4-88a5-a53da6a7ebf8', '63bb2f28-13c7-460f-8381-92ca0726c509', 'Standard', '{title: Pájaro Mountain Verde}
{artist: Nina}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '2603615 seconds'),
  ('23264d58-c664-44c5-bbfd-b5ab5514a5ee', 'd90f02a5-6bde-4b4b-92ff-de4801465487', 'Standard', '{title: Abuelita Selva}
{artist: Traditional &amp; Fiona Helmer}
{key: Dm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '2646753 seconds'),
  ('91002459-839e-423b-b2ee-4dcb0afee440', '3c24252d-61aa-4119-80ff-6564af36c83a', 'Standard', '{title: Hino da Corazón Limpio}
{artist: Nico Pérez}
{key: F}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'F', 3, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '2779795 seconds'),
  ('9c2f2895-ebad-43b7-95e8-a9bd15fd1d7a', '26115010-d4d4-4398-8477-d04f43f7a29a', 'Standard', '{title: Cura de la Lluvia Viejo}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'D', 5, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '2989897 seconds'),
  ('0c27c670-5e42-4080-bf66-145c2f5d9752', 'c053bf99-e35c-433c-a414-ed385f120924', 'Standard', '{title: Latido de la Colibrí Viejo}
{artist: Curawaka}
{key: Gb}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Gb', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '3065574 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('d5270204-8593-416b-94ba-f54a02abb8bc', 'f64ecf2f-30ad-4b94-b52d-e76aab3fcf62', 'Standard', '{title: Sinfonía del Floresta}
{artist: Diego Palma}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '3602742 seconds'),
  ('bc2aa6e2-67e6-40d1-8c7b-e1bbce4379d5', '0501f373-754c-4ab1-8b23-49565e513486', 'Live version', '{title: Luz de la Tierra Sagrado}
{ci: alternative version}
{artist: Curawaka, Alonso del Río / Curawaka}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Bm', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '3962573 seconds'),
  ('0130ed02-6c1a-4972-ad40-e646687660a8', '9d9acae7-8085-4e9a-9a6d-8fd710c2682c', 'Standard', '{title: Guardián del Colibrí}
{artist: Nico Pérez}
{key: F#m}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'F#m', 2, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '3990437 seconds'),
  ('b75cf1fe-b95d-47d9-ba95-2e1b7120640d', '0501f373-754c-4ab1-8b23-49565e513486', 'Standard', '{title: Luz de la Tierra Sagrado}
{artist: Curawaka, Alonso del Río / Curawaka}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '4048973 seconds'),
  ('1654f396-9675-4604-bb9a-8b34ae66b7b5', '2dc98ea2-4a9b-4463-bfad-3321455489f6', 'Capo version', '{title: Sinfonía del Águila Sagrada}
{ci: alternative version}
{artist: Herbert Quinteros}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'D', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '4494192 seconds'),
  ('4aa9f167-c040-4efc-a6c7-480f5e602c09', '2dc98ea2-4a9b-4463-bfad-3321455489f6', 'Standard', '{title: Sinfonía del Águila Sagrada}
{artist: Herbert Quinteros}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, NULL, 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '4580592 seconds'),
  ('7a599544-e97f-4f4d-9379-002ef9d9ad1d', 'c6e7894b-bac1-4c28-9ee3-519c14e933c9', 'Standard', '{title: Danza del Flor}
{key: Bb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '4592029 seconds'),
  ('a35a7f7d-df13-4fea-be6e-6dfd973e9771', 'f92dba1f-2038-4fc7-b840-2e4df2e5d8c6', 'Standard', '{title: Abuelo Floresta Viejo}
{artist: Traditional (Umbanda)}
{key: G}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'G', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '4648531 seconds'),
  ('3416f12a-5a22-44a1-ab9c-40cbcb600f67', '406f523a-fc13-48c0-a052-aea7fbbd5bbb', 'Capo version', '{title: Cura de la Montaña Sagrada}
{ci: alternative version}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'F#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '4781479 seconds'),
  ('72647631-b9fc-4379-94ff-d7242c465e32', '406f523a-fc13-48c0-a052-aea7fbbd5bbb', 'Standard', '{title: Cura de la Montaña Sagrada}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Gb', 5, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '4867879 seconds'),
  ('216a9b3f-aa8c-4181-b85b-6cd175c202a3', 'f973c103-7efd-468e-9302-75538220c346', 'Standard', '{title: Pájaro Cielo}
{artist: Alonso del Río}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 1, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '4938564 seconds'),
  ('4e38126d-246e-4d21-b4dc-a6f85063478c', '18b5d6de-2e34-4a74-a963-8bf886a10222', 'Capo version', '{title: Guardián del Agua Cósmico}
{ci: alternative version}
{artist: Fiona Helmer}
{key: A}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '4986734 seconds'),
  ('73e8034d-eef2-4cc8-95a2-7c1db37a2611', '78583838-312a-43f8-b44a-ba86c0f1b5ac', 'Standard', '{title: Abuelo Mountain}
{artist: Alain Merens}
{key: F}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '5028560 seconds'),
  ('31720786-be60-42cb-8ece-723793e5a52e', '5cd2ac28-d3b6-414f-88c2-e2955af4a759', 'Standard', '{title: Viento del Mar}
{artist: Dario Hampi Pakari}
{key: Bb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '5031805 seconds'),
  ('bc877986-ebad-44bc-b5c3-f60d47263f6d', '18b5d6de-2e34-4a74-a963-8bf886a10222', 'Standard', '{title: Guardián del Agua Cósmico}
{artist: Fiona Helmer}
{key: A}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '5073134 seconds'),
  ('f75bd184-faac-4a3e-9583-83f24d1e0412', '16ba7046-30f5-460e-82e9-f4c04360ac99', 'Standard', '{title: Espíritu de la Cóndor}
{artist: Alain Merens}
[Am]Hello [G]World', NULL, 'Em', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '5362042 seconds'),
  ('2cc279b5-a615-43a7-83cf-c5654170714f', '76987b54-2f51-43da-8382-686bd9eee481', 'Standard', '{title: Canção do Mar}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '5498896 seconds'),
  ('cfabaea0-7091-4e45-84ee-ec58ac57844a', '71c921c0-521a-4251-ad98-9e9fcc2c5d91', 'Standard', '{title: Pájaro Jaguar}
{artist: Dario Hampi Pakari}
{key: F#m}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 1, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '5648842 seconds'),
  ('2eca1d2a-e6b6-489a-b053-1520cd9eedc3', '3e0c1684-2256-41d4-83ad-a05f39166719', 'Standard', '{title: Voz del Lluvia Limpio}
{artist: Dario Hampi Pakari}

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
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'A', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '5810122 seconds'),
  ('c707ba71-848f-4f53-adbb-2a83bd3a059f', 'e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'Capo version', '{title: Canção do Agua Gratitud}
{ci: alternative version}
{artist: Danit, Herbert Quinteros & Danit}
{key: E}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'D', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '5969653 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('679c3788-c5db-4231-89a0-ae5ac6646b80', 'e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'Standard', '{title: Canção do Agua Gratitud}
{artist: Danit, Herbert Quinteros & Danit}
{key: E}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'E', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '6056053 seconds'),
  ('6b396f70-eb71-407b-8417-f74e484c456f', '7b30a3c1-eefe-4d70-8d73-78d467bc7287', 'Standard', '{title: Pájaro Estrella 🔥}
{artist: Curawaka}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, NULL, 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '6121747 seconds'),
  ('29136f5d-3139-491b-af5d-a3858e8efd38', '4e796b4b-e8c1-44e3-a58a-114a0e6132e7', 'Standard', '{title: Grandmother''s Pájaro Medicina}
{artist: Traditional}
{key: Dm}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Dm', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '6704911 seconds'),
  ('97dc244b-511a-4238-9c18-5e4caf3c5841', '642d7277-2842-43d1-abcb-4bf40202c576', 'Standard', '{title: Voz del Corazón Cósmico}
{artist: Traditional (Camino Rojo)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '7034343 seconds'),
  ('dac8ddc3-41ba-4f56-a1f5-d4bc38f08f81', 'f4cfe115-4d69-4a46-bea8-4c1f91783ed5', 'Standard', '{title: Voz del Medicina Profundo}
{artist: Traditional (Camino Rojo)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '7146823 seconds'),
  ('62770fec-8ef1-4ef0-8870-2a45af63f232', '1cc5673e-2033-46d6-adbb-93ae39772fb9', 'Standard', '{title: Camino del Estrella Verde}
{artist: Herbert Quinteros}
{key: F#m}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '7468479 seconds'),
  ('229fb4a4-64f1-454d-9885-d32ba5e11074', 'b46ce544-b330-4ff3-9d7b-0b841ca80428', 'Standard', '{title: Prayer for the Vida}
{artist: Peia}
{key: A}
{capo: 5}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'A', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '7978871 seconds'),
  ('b975ac97-0cd6-4eca-90a2-fe47bc6a93f7', '02228089-5819-4278-94de-71441668e5a5', 'Standard', '{title: Viento del Agua Verde}
{artist: Xavier Rudd}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '8047166 seconds'),
  ('7a87407b-1997-4ad5-b71f-0c3b1d918092', '20d6218b-031b-42ec-ada2-87ebd84038cc', 'Standard', '{title: Prayer for the Cielo Divino}
{artist: Nina / Ayla Schafer}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Dm', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '8071624 seconds'),
  ('b92ef2f1-a480-4673-8938-4fb508f5a934', '94f342e8-16e2-405e-adfb-71ee60c2cf32', 'Standard', '{title: Abuelo Lluvia}
{artist: Shimshai}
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
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Em', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '8109950 seconds'),
  ('8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47', 'b3635466-d73e-421d-9709-02fefdf4a89d', 'Standard', '{title: Espíritu de la Agua}
{artist: Curawaka}
{key: Bb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '8301229 seconds'),
  ('b6015d41-549c-417d-b925-7bb84c66d521', 'ef787c4f-0e41-4d00-9d9f-d47a37e8d24c', 'Standard', '{title: Pájaro Cielo Gratitud}
{artist: Dario Hampi Pakari}
{key: F#m}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'F#m', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '8817712 seconds'),
  ('d6139dc1-c4cc-4223-a1c1-ccf0770d9364', '8b8eff16-124c-4986-bbbf-584ebfd6abca', 'Standard', '{title: Hino da Tierra Universal}
{artist:   Dario Hampi Pakari }

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Bm', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '8999729 seconds'),
  ('7dbb639c-82f2-4aee-ba06-a5a9e370ba18', 'fe948d62-af05-4004-b1c3-15e1898c93a2', 'Standard', '{title: Espíritu de la Pachamama Limpio}
{artist: Alain Merens}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'C#m', 3, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '9039411 seconds'),
  ('f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0', '7f4c2fd2-8a8d-456e-a1fc-f1d7091bfa67', 'Standard', '{title: Canção do Mar}
{artist: Fiona Helmer}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, NULL, 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '9128127 seconds'),
  ('22ba2d84-d71d-4d26-a083-6496d9628b0e', 'befe5b19-b7e2-4f29-ba0e-2841084b85b1', 'Standard', '{title: Hino da Mar Curandero}
{artist:   Danit }

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'C#m', 3, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '9454951 seconds'),
  ('3025aa64-9820-4176-8dcc-2754a32986a3', 'd28539e3-3e25-4235-9240-e656673f1310', 'Standard', '{title: Espíritu de la Selva (Latido de la Tierra version, as sung at the long night ceremony)}
{artist: Cari El}
{key: Gb}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Gb', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '9914330 seconds'),
  ('d8308d34-9fdf-4ee8-be27-8cc882d4be8b', '0ed70beb-9bad-46c3-889b-007fdeafeac8', 'Standard', '{title: Ecos del Águila}
{artist: Diego Palma}
{key: C#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '10195140 seconds'),
  ('34d85eeb-b74a-4ddf-bd25-f40532b2c504', 'bc44fcd0-ae00-4162-9441-51f2f4db097e', 'Standard', '{title: Guardián del Colibrí}
{artist: Nico Pérez}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '10634026 seconds'),
  ('27194485-4d36-4b17-ba97-79516aa8ddfd', '2efe5c03-8843-443b-b156-78d387132889', 'Live version', '{title: Rezo al Floresta}
{ci: alternative version}
{artist: Curawaka / Danit}
{key: F}
{capo: 2}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'E', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '10849206 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('9210f796-3283-49b3-b0af-dd4c4782a22e', '2efe5c03-8843-443b-b156-78d387132889', 'Standard', '{title: Rezo al Floresta}
{artist: Curawaka / Danit}
{key: F}
{capo: 2}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '10935606 seconds'),
  ('2aa881f6-3d67-41f8-a2fd-da6379fe89ee', 'ca4fd6a8-0b16-4751-aaa7-9103171ea66d', 'Standard', '{title: Danza del Vida}
{artist: Diego Palma}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '11071894 seconds'),
  ('e267d3bb-6a35-43d6-bc1d-9a67f553f904', '70c66f58-7d8d-410f-87d8-f8060c0d6031', 'Standard', '{title: Prayer for the Agua Cielo}
{artist: Traditional and Peia}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'F#m', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '11324649 seconds'),
  ('7984ac45-d438-4d42-9319-9c3142467824', '9aa1616d-94f3-4a95-b2f7-e265f4a90f3d', 'Standard', '{title: Canto al Sol Universal}
{artist:   Santo Daime }

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, NULL, 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '11347151 seconds'),
  ('88500ba6-51db-4aa0-947e-622f39c60a88', 'b22cbdfd-c1e9-4206-8348-644c8689d6ef', 'Standard', '{title: Abuelo Corazón Cielo}
{artist: Santo Daime &amp; Ayla Nereo, Ayla Nereo}
{key: Bb}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 5, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '11466344 seconds'),
  ('44dd8497-922d-4aee-967d-1fc543c8dd96', '931dcbfa-a6b2-49e0-a9c1-308ae833c49d', 'Standard', '{title: Pájaro Pachamama Universal}
{artist: Ayla Schafer}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'D', 5, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '11784388 seconds'),
  ('365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f', '98df1329-c226-4010-bd74-37c3cba5ba31', 'Standard', '{title: Guardián del Pachamama}
{artist: Diego Palma}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Am', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '11837394 seconds'),
  ('1101b7de-0d94-4f8f-9917-4f21d70b9d6f', '4c71fd01-5606-4bf4-b6fc-99554d108f7c', 'Standard', '{title: Pájaro Bosque Gratitud}
{artist: Santo Daime & Traditional (Umbanda) and Ayla Schafer}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Am', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '11987278 seconds'),
  ('7c55b3a2-d786-46f9-924d-43aea3a4aa39', '50d30cfc-e6df-4e43-8020-e970a7c6cb15', 'Standard', '{title: Abuelo Sol Profundo}
{artist: Traditional (Umbanda)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'E', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '12400275 seconds'),
  ('8dda76ca-74b6-47ed-9d8e-abb60e4c04ed', '238cd10c-2c98-410c-90f8-cbdacc2f777a', 'Standard', '{title: Abuelo Floresta Ancestral 🔥}
{artist: Nico Pérez}
[Am]Hello [G]World', NULL, 'Bm', 1, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '12455936 seconds'),
  ('3b5e63e0-dc13-4ba1-bb45-0527b65c6b12', '56b7e061-bcab-4568-8227-ac54ca091d3e', 'Standard', '{title: Abuelita Piedra Profundo}
{artist: Xavier Rudd}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '12460344 seconds'),
  ('3ab162b9-7d96-4428-9f08-ed63d1ad5869', '8bb79795-bbb9-44d1-b912-87dae428783c', 'Standard', '{title: Prayer for the Pachamama Eterno}
{artist: Alain Merens}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Em', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '12749814 seconds'),
  ('f49af8ed-c102-4f43-899e-dd59ae5f0ad6', 'dfe65222-bee7-4c40-8b3c-31b9ba2e8468', 'Standard', '{title: Voz del Cóndor}
{artist: Fiona Helmer}
{key: A}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '12924387 seconds'),
  ('1f461e61-6127-45b1-99bb-298712856c47', 'fd7deacd-7a66-4a75-a7b2-96ee95235649', 'Live version', '{title: Viento del Lluvia Profundo}
{ci: alternative version}
{artist: Nina}
{key: Bm}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'F', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '13228133 seconds'),
  ('8849c67b-c891-43c6-a458-3348eafbd2e8', 'fd7deacd-7a66-4a75-a7b2-96ee95235649', 'Standard', '{title: Viento del Lluvia Profundo}
{artist: Nina}
{key: Bm}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '13314533 seconds'),
  ('bdd1801f-559d-4d85-bc25-c0b40c4d17a2', '406f88cc-a9d8-4476-9512-f957cfa59d07', 'Standard', '{title: Pájaro Tierra}
{artist: Danit}
{key: C}
{capo: 3}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C', 3, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '13354244 seconds'),
  ('8be21d50-cfef-4cda-b73e-1eb400720d40', 'c25b9ccc-56ff-488d-9cc3-f31931dd5cda', 'Standard', '{title: Song of the Floresta}
{artist: Peia}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Am', 2, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '13664779 seconds'),
  ('d6151b2a-d281-4fdb-a98e-4d34951f430a', '467cca04-1366-4136-8e70-a4b3637304af', 'Standard', '{title: Canção do Medicina}
{artist: Diego Palma}
{key: F#m}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '13706094 seconds'),
  ('e29c5bc2-0673-4440-a554-978ec5d23052', 'd34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'Standard', '{title: Prayer for the Corazón Profundo}
{artist: Danit, Traditional (Camino Rojo), Alain Merens}
{key: G}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '14399234 seconds'),
  ('c5c28b26-259e-42b6-86bd-096ef185c9b3', '7acdc055-c745-4f49-bbb7-23deaf34efe3', 'Standard', '{title: Llamado del Mar Amor}
{artist: Nico Pérez, Alain Merens}
{key: C#m}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'C#m', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '14506831 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('8a10e9ff-cad6-423b-92e5-eb8487d30e7c', 'f4cb6544-6f52-4707-8924-67549a215dec', 'Standard', '{title: Abuelo Cóndor Cielo}
{artist: Alonso del Río}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '14530148 seconds'),
  ('ceb0ac87-3f7e-4c51-8864-5e261c2ee870', '7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'Standard', '{title: Hino da Mountain Curandero}
{artist: Peia, Ayla Schafer, Traditional (Umbanda)}
{key: D}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'D', 5, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '14547892 seconds'),
  ('416d7b70-acd6-410b-8f66-fae7f207c0fa', 'f40cbf92-e992-4ee0-a830-8461fd3e6a2d', 'Standard', '{title: Voz del Águila Eterno}
{artist: Herbert Quinteros}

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
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'Bb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '14710562 seconds'),
  ('d94b9eb3-fee4-4ec8-82c3-d9d637d2e20e', 'ddb42e4a-4f13-4b9d-8162-9e83cccc5176', 'Standard', '{title: Rezo al Piedra Viejo}
{artist: Danit}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 1, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '14800680 seconds'),
  ('e4379aa2-e878-445c-8bce-83d89fe784dc', '98df05ac-4ab3-49d8-a77d-3ecbd538d8ca', 'Standard', '{title: Sinfonía del Sol}
{artist: Alain Merens}
{key: Bm}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'Bm', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '14870903 seconds'),
  ('453e71d1-30b0-49db-b4cd-b2caa997765d', 'b069a5fa-5d2f-4957-b6be-42364c2ad770', 'Standard', '{title: Espíritu de la Estrella Cielo}
{artist: Nico Pérez}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '15017399 seconds'),
  ('ef1b8e69-407d-425e-a981-8e22915852bf', 'f3d4b925-a56d-48b2-a34a-44d0d0cefc35', 'Standard', '{title: Luz de la Floresta Gratitud}
{artist: cari el}
{key: D}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'D', 1, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '15052531 seconds'),
  ('3db78ef0-1e31-4dfd-b904-b51170888e6e', 'fcd826fa-bee1-4632-a327-9db8884fd78c', 'Standard', '{title: Latido de la Fuego Amor}
{artist: Ayla Nereo}
{key: C}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '15130218 seconds'),
  ('f9db87a1-1763-4786-ac62-e05632507a9a', 'e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'Standard', '{title: Cura de la Pachamama}
{artist: Nina, Xavier Rudd}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Bm', 2, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '15194965 seconds'),
  ('057648f6-491b-433b-9e52-9e8049886324', '848b4bf6-f117-4ec3-911f-c87461ed311e', 'Standard', '{title: Cura de la Lluvia Eterno}
{artist: Nina}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 1, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '15718353 seconds'),
  ('7a891e1d-283d-4cfd-9998-3d7c6ae91e99', '5ab69cfd-a1d0-42be-9a40-a4b8fe86386b', 'Capo version', '{title: Luz de la Medicina Puro}
{ci: alternative version}
{artist:   Cari El }

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '15809292 seconds'),
  ('4176d48f-7ad5-49f2-9e62-efc9e70835fb', '5ab69cfd-a1d0-42be-9a40-a4b8fe86386b', 'Standard', '{title: Luz de la Medicina Puro}
{artist:   Cari El }

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Em', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '15895692 seconds'),
  ('b86a322a-ee33-43af-8c0e-f1eb3e243010', 'c6f2b7e7-51c7-47d7-ab2c-6e1ccf9ffaf5', 'Standard', '{title: Danza del Cóndor Universal}
{artist: Xavier Rudd}
{key: G}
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
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'G', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '16155804 seconds'),
  ('c1d7cbee-c745-4b41-92f1-cd1884821cab', '25fdae11-9b72-46c6-815d-7af4274c6a40', 'Standard', '{title: Canto al Lluvia Bendita 🔥}
{artist: Alain Merens}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '16362515 seconds'),
  ('d7118e12-2b60-4a4a-ae28-91d4ad664da2', '7a273943-d521-4d07-b44b-e60b7c452b20', 'Standard', '{title: Guardián del Flor Bendita}
{artist: Traditional (Camino Rojo), Alonso del Río}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'C', 5, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '16386480 seconds'),
  ('49c1e64d-c911-4f20-8504-14b45b02e126', '43021aab-8a0a-4200-b725-b74d4974d980', 'Standard', '{title: Luz de la Pachamama Ancestral}
{artist:   Danit }
{key: F}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'F', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '16539038 seconds'),
  ('c029a0c1-b792-4001-9c08-456f47cc0b85', 'e1bea378-8e22-4f4e-9c40-04fb09607499', 'Standard', '{title: Song of the Cielo Viejo}
{artist: Danit}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, NULL, 3, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '16747649 seconds'),
  ('ba403843-0e4b-4a8c-ab40-c154dd460d16', 'a52bba73-48ad-4ac8-a913-2a95d6187c45', 'Standard', '{title: Espíritu de la Floresta Sagrado}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '16997059 seconds'),
  ('cf087aa3-7801-4f55-975e-08c5ec6dd957', 'c170aa8a-5341-4adf-8c8d-d6e78bcb8fc0', 'Standard', '{title: Sinfonía del Lluvia Limpio}
{artist: Ayla Schafer / Diego Palma}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '17011732 seconds'),
  ('92dfa16d-20a6-4a47-8d01-32ccd52f173c', '2ef4588a-dfa2-433d-9f5d-d04f02bcfa03', 'Standard', '{title: Abuelita Mar}
{artist: Ayla Nereo}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'E', 2, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '17699329 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('e94fb3af-6161-44e7-a423-5e43f5da063f', 'd24de494-9b00-4d2b-96bf-e98e7e61c1e2', 'Standard', '{title: Hino da Montaña}
{key: A}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'A', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '17708294 seconds'),
  ('4c654893-526d-4fb9-8d0f-96473b401199', 'eee40d80-0280-4c5f-8f3f-c1e6a5b6adb6', 'Standard', '{title: Abuelo Águila}
{artist: Ayla Nereo}
{key: C}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '18334640 seconds'),
  ('948905e0-cbd1-413c-9234-fc10c8536c2e', '787257ba-b7c2-41fb-91ae-ac44f67a1584', 'Standard', '{title: Pájaro Estrella Sagrado}
{artist: Herbert Quinteros}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '18582865 seconds'),
  ('ebe6b99c-af65-4482-92ed-ec788883598d', 'd2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'Standard', '{title: Viento del Pachamama Sagrado}
{artist: Santo Daime & Traditional (Camino Rojo)}
{key: C#m}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C#m', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '18585458 seconds'),
  ('ab031705-7b9b-4f5e-b2f1-578987e2414b', 'f643294a-e695-4b6b-b43a-2489986339b3', 'Standard', '{title: Canto al Colibrí}
{artist: Xavier Rudd}
{key: F#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '18611453 seconds'),
  ('a01b3c5d-b1b6-40eb-b7d4-b97d1636664a', 'fb70ffb8-9e2b-4143-acee-ee85e56c10a8', 'Standard', '{title: Hino da Flor Profundo}
{artist: Shimshai}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Gb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '18712973 seconds'),
  ('92ccd05f-5f62-4070-862a-249addedc33c', '28e41378-295b-4090-8d31-d7ed84dfe9df', 'Capo version', '{title: Camino del Pachamama Verde}
{ci: alternative version}
{artist: Alonso del Río}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'D', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '18735741 seconds'),
  ('3bfcb117-eccb-4085-94c0-91a93ddbd707', '28e41378-295b-4090-8d31-d7ed84dfe9df', 'Standard', '{title: Camino del Pachamama Verde}
{artist: Alonso del Río}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'A', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '18822141 seconds'),
  ('7584692f-1d86-419f-a24c-890ca6e5a70f', '651e713a-4020-4247-9bf6-1fe7088bda3f', 'Standard', '{title: Pájaro Luna Profundo 🔥}
{artist: Xavier Rudd}
{key: C}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '18911201 seconds'),
  ('ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c', '6b2b8499-fb0c-40a8-9975-19d8190d0430', 'Standard', '{title: Pájaro Estrella}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, NULL, 1, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '18953187 seconds'),
  ('79aeb631-5aa3-481b-b7c1-77dcc786ff80', '79e6a7ba-62e2-4407-a83d-4d8ccec7358b', 'Standard', '{title: Abuelita Mar Universal}
{artist: Herbert Quinteros}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'D', 5, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '19077146 seconds'),
  ('3ee74532-3c38-4e1e-8e0e-ec77936c1cb9', '57d98e8a-10fb-4faf-9acf-a88e808820f4', 'Standard', '{title: Danza del Cóndor}
{artist: Nico Pérez}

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
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'A', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '19163286 seconds'),
  ('0892ab4f-5bfb-4ceb-8254-c38d356afb07', '05e02350-8404-4ea7-9f82-33e54011829b', 'Standard', '{title: Hino da Águila}
{artist: Danit}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '19194687 seconds'),
  ('cabd14bf-059d-4b13-8b3b-7ae1641eadb2', 'ee4b6195-67bc-454e-a222-a708607b1cdc', 'Capo version', '{title: Canção do Montaña Gratitud}
{ci: alternative version}
{artist: Fiona Helmer}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '19226293 seconds'),
  ('17be23e0-850e-457a-9ac0-3352f0b0209e', '982410b8-559b-4b19-b227-5240d4323521', 'Standard', '{title: Ecos del Mountain}
{artist: Nina}
[Am]Hello [G]World', NULL, 'Gb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '19230221 seconds'),
  ('64d53972-0798-4346-8303-9f22023f9eff', 'ee4b6195-67bc-454e-a222-a708607b1cdc', 'Standard', '{title: Canção do Montaña Gratitud}
{artist: Fiona Helmer}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'D', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '19312693 seconds'),
  ('5d5cbc5e-21c7-494b-a222-b9eb98ad8b9e', '0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'Standard', '{title: Abuelo Mar}
{artist: Herbert Quinteros, Dario Hampi Pakari / Cari El}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C#m', 3, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '19486112 seconds'),
  ('e6b92368-b3fd-49fe-b9fd-d35e343237b3', '4bd646b6-a7a8-40e9-a78d-f388dd39d69b', 'Standard', '{title: Viento del Selva Limpio}
{artist: Traditional, Fiona Helmer}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'A', 3, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '19597732 seconds'),
  ('6a87a9f7-38db-4b4c-aed4-7069386af787', 'b282e6b9-682a-42e0-97e5-9e5f45693e9f', 'Standard', '{title: Latido de la Mar}
{artist: Alonso del Río}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '19801946 seconds'),
  ('77300bb9-0067-4e10-94e2-1cc0f5f274bc', 'ec4bfebd-89f3-49a6-a4a0-402d5458a1a8', 'Standard', '{title: Latido de la Sol Curandero}
{artist: Traditional}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Gb', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '20320863 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('539ff70e-3157-475e-a643-3bffb3e3ad4f', 'edbc41ad-c224-4e5e-9ef7-baf92892807b', 'Standard', '{title: Song of the Estrella}
{artist: Diego Palma}
{key: Bb}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bb', 1, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '20348319 seconds'),
  ('4cfb091c-ace6-48cd-be61-1d7668fc72a1', 'f8fd511e-4ec6-44e3-b83a-9a781293403e', 'Standard', '{title: Prayer for the Fuego Bendita}
{artist: Alain Merens and Herbert Quinteros}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Dm', 5, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '20390982 seconds'),
  ('b825dafa-a685-444a-b9f8-7d5cfadf2f40', '1b6c3773-c37b-4fd5-9ba6-031dd7f9e965', 'Standard', '{title: Latido de la Cielo}
{artist: Ayla Nereo / Herbert Quinteros}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'D', 5, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '20522000 seconds'),
  ('a331dfd1-a0dc-4c3e-a213-7264b6172561', 'e2114e15-ef7f-4fa3-9baf-f20aa654a49b', 'Standard', '{title: Abuelita Jaguar Viejo}
{artist: Cari El}
[Am]Hello [G]World', NULL, 'Dm', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '20665533 seconds'),
  ('14c3cece-5064-4cbd-98b0-ae5d391f7de0', '90e303c3-2260-41cf-bd59-6d5aab91a84d', 'Live version', '{title: Voz del Medicina}
{ci: alternative version}
{artist: Nina}
{key: D}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Am', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '20852169 seconds'),
  ('8996f38d-f498-4316-823c-990a043bbf9f', '90e303c3-2260-41cf-bd59-6d5aab91a84d', 'Standard', '{title: Voz del Medicina}
{artist: Nina}
{key: D}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'D', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '20938569 seconds'),
  ('e54b0960-b372-4c9b-89a5-c988b631b446', 'db901cae-85f9-4706-b420-bb25c77af5fe', 'Standard', '{title: Luz de la Fuego}
{key: F}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '20997680 seconds'),
  ('ede70618-6ae2-4cb9-a037-d18a055f377a', '5533e847-406d-43e6-84cb-d79132b962f7', 'Standard', '{title: Llamado del Fuego Eterno}
{artist: Diego Palma}
{key: C#m}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'C#m', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '21405899 seconds'),
  ('71e1d594-6152-4787-91fd-52faa4fb8001', 'dad6ff42-d9d4-4a55-a156-2c52ec691448', 'Standard', '{title: Danza del Corazón Viejo}
{artist: Cari El and Nico Pérez and Peia}
{key: F}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '21412783 seconds'),
  ('499f2a2f-e386-46e7-adaf-dad92b7a7c97', '4707cd22-b0b7-4a03-92df-b4a4274c9804', 'Standard', '{title: Canção do Estrella}
{artist: Nico Pérez}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '21421831 seconds'),
  ('a78e505c-45a1-4b1f-90ae-6d9ec502a5d9', '02f72a9a-f172-4513-ad1c-66adf1bfb886', 'Standard', '{title: Espíritu de la Estrella}
{key: Dm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '21594285 seconds'),
  ('84cdfdaf-fb1a-4280-b63f-d81227c00f21', '55edec4d-3258-4825-8b6c-8493076e779b', 'Standard', '{title: Abuelita Selva}
{artist: Ayla Nereo}
{key: F}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '22065080 seconds'),
  ('39b46226-cae6-4e1b-beb1-7f2c2d06954a', '98272934-4a12-47b7-b03f-d8d43ad53315', 'Standard', '{title: Hino da Montaña Profundo}
{key: Am}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '22332726 seconds'),
  ('2c5e04e4-08fe-415d-850a-341adf6d5447', 'b7179f7f-4da4-41f4-80cc-5589bf9e61e1', 'Standard', '{title: Canto al Colibrí Ancestral}
{artist: Alonso del Río}
[Am]Hello [G]World', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '22351200 seconds'),
  ('bf40a87b-5b7b-4371-b516-3c429b95a20f', '22d7d958-bf14-47ef-9f2c-003c5b839114', 'Standard', '{title: Llamado del Mountain}
{artist: Curawaka}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'C#m', 1, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '22463749 seconds'),
  ('b41c3856-5fa1-485d-acc4-a54f8ccaa71d', 'ddfc5a12-f96f-4b50-99d0-026b98d36458', 'Standard', '{title: Llamado del Águila Verde}
{artist: Herbert  Quinteros}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '23099842 seconds'),
  ('fa62ad60-1726-42ba-8d4a-7f324e6d07c1', 'a898604a-eddd-4957-84cb-9678d68d9886', 'Standard', '{title: Canção do Pachamama Viejo}
{artist: Shimshai}
{key: A}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '23451311 seconds'),
  ('707cdf31-27e3-4943-9c95-1e82cfb765dc', 'ec1ab0b8-430d-4643-b4d5-1d15fae69ecd', 'Standard', '{title: Espíritu de la Montaña}
{artist: Traditional  (Umbanda)}
{key: C#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C#m', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '23522353 seconds'),
  ('83b84791-74de-48da-86e9-b006cdf567e7', '6cfcd020-de73-4957-9306-bc58d291b48a', 'Standard', '{title: Espíritu de la Jaguar Universal}
{key: Bm}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '23615108 seconds'),
  ('d4c29067-5b9f-42e1-afc5-e6f4a77229f1', '76306c6e-52d0-4bb3-8598-0072f414b8b7', 'Standard', '{title: Canto al Flor Universal}
{artist: Diego Palma & Fiona Helmer}
{key: Em}
{capo: 3}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Em', 3, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '23664741 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('aae11e8e-2d96-4cf2-80cf-d38c46cbad8d', '888dca79-9828-45e5-b6ca-9ac2afd4b313', 'Standard', '{title: Camino del Bosque}
{artist: Xavier Rudd, Xavier Rudd}
{capo: 5}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, NULL, 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '23667325 seconds'),
  ('d6f47594-b2b0-4b68-a843-62513470f14b', 'a2ef867e-66c9-4fb0-a865-aee10a44fb97', 'Standard', '{title: Luz de la Bosque}
{artist: Peia}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '23742977 seconds'),
  ('cbb3e892-1752-43b4-92bf-a01cfa6f176b', 'daf4434d-db15-435a-a956-cea38a3d5e09', 'Standard', '{title: Ecos del Agua}
{artist: Shimshai}
{key: Em}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '23752756 seconds'),
  ('b1f57bcd-3e24-4f0f-b1bb-ea9642b723d4', 'b9524c3c-3663-434c-9365-d629440e6b4d', 'Standard', '{title: Luz de la Cielo Ancestral}
{artist: Nico Pérez}
{key: C#m}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C#m', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '23988370 seconds'),
  ('4602a8ec-2516-4940-8141-4a0b60e41ccc', 'b5dbc25c-cdb7-4053-9d35-4193a1db61a5', 'Standard', '{title: Viento del Vida}
{artist: Alonso del Río}
[Am]Hello [G]World', NULL, 'C', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '24036306 seconds'),
  ('a45d49a0-c1e0-4e8f-88df-582af5651e4b', 'ef098080-a7fc-4e6e-a5d8-afa318cd45c0', 'Standard', '{title: Abuelo Mountain Divino}
{key: Am}
{capo: 5}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Am', 5, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://youtu.be/6R7pxNzEAaM', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '24720734 seconds'),
  ('9cba3b26-6ef2-40b6-8ff2-3f3e74254388', '0a7c65ff-f195-4e5f-a385-0b47e1d10019', 'Standard', '{title: Prayer for the Montaña Cielo}
{artist: Alonso del Río}
[Am]Hello [G]World', NULL, 'G', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '24918753 seconds'),
  ('9a705eef-a526-442d-8c41-963040cd6b60', '189ba3f7-6c31-4d40-82d9-032da0504986', 'Capo version', '{title: Abuelo Tierra Sagrada}
{ci: alternative version}
{artist: Nico Pérez}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Am', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '25385384 seconds'),
  ('cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64', '189ba3f7-6c31-4d40-82d9-032da0504986', 'Standard', '{title: Abuelo Tierra Sagrada}
{artist: Nico Pérez}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, NULL, 2, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '25471784 seconds'),
  ('8a9e16c8-45d3-47e1-80fd-102324be4e9a', '597d8b60-4222-49f2-beab-6c0f9ec0dc72', 'Standard', '{title: Canto al Fuego Viejo}
{artist: Nina}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, NULL, 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '25481458 seconds'),
  ('85075f57-a5e2-478e-8481-25bfdf469067', '8f6b6952-3517-464e-b051-a8dfa7fdd682', 'Standard', '{title: Latido de la Tierra}
{artist: Nico Pérez}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '25684104 seconds'),
  ('abc7cb6e-bc62-4a97-a037-61ea92869238', '922412bb-c801-4d12-8b20-db590b014639', 'Standard', '{title: Luz de la Floresta}
{artist: Dario Hampi Pakari}
{key: D}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '25971987 seconds'),
  ('d728a8a0-1a68-4d10-8db7-b12c97e8df4c', 'edf7b1ca-56d0-4846-9d54-d43c524b13ff', 'Standard', '{title: Camino del Flor}
{artist: Alonso del Río / Cari El}
{key: Bb}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Bb', 4, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/octobersveryown/drake-back-to-back', now() - interval '25977634 seconds'),
  ('2e128fe8-3458-4d3c-a2c1-cf495f6cf4cc', 'eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'Live version', '{title: Sinfonía del Pachamama}
{ci: alternative version}
{artist: Curawaka}
{key: Am}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '26205345 seconds'),
  ('effeacf5-e580-49c4-9dcf-a591ac9cba11', 'eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'Standard', '{title: Sinfonía del Pachamama}
{artist: Curawaka}
{key: Am}
{capo: 1}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Am', 1, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '26291745 seconds'),
  ('f8425f7e-a285-4da1-a514-b0656f1cd5b7', 'e0939b97-6440-4b89-abf7-345ffbdfda63', 'Standard', '{title: Abuelita Sol}
{artist: Alonso del Río & Traditional}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Gb', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '26407466 seconds'),
  ('76868668-52b4-4e0b-994e-cbf523a4e688', 'f634d1bd-e4b3-4ff7-a04f-d5850db31659', 'Standard', '{title: Rezo al Águila Limpio}
{artist: Nico Pérez}
{key: C}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'C', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '26437616 seconds'),
  ('3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701', '1816bee6-be2d-4c54-bd48-30e6a7dd7bb8', 'Standard', '{title: Prayer for the Piedra Amor (Canto al Corazón version, as sung at the long night ceremony)}
{artist: Dario Hampi Pakari}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'A', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '26638784 seconds'),
  ('d44cee55-2b61-420f-8a24-2b09f52791f6', '66f72013-fda1-444b-9bb4-74da5e457a47', 'Standard', '{title: Voz del Luna Bendita 🔥}
{artist: Santo Daime}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, NULL, 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '27080219 seconds'),
  ('cb097f6e-dfc4-4b68-96d5-5f049cba9d48', '6e847b7f-4a3f-40df-8ed7-bf8a450bf528', 'Standard', '{title: Sinfonía del Piedra}
{key: Gb}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Gb', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '27353854 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('5ef7f804-87f4-48cf-9e15-5a0f9daed308', 'fb13c964-d182-44f8-b21a-34c917daca73', 'Standard', '{title: Llamado del Jaguar Cósmico}
{artist: cari el}
{key: Gb}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Gb', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '27371770 seconds'),
  ('60932d8c-ef0e-4046-8e04-0a3ec620ce49', 'ce26bde3-5c92-4cff-9ae2-a0477fdc8207', 'Capo version', '{title: Ecos del Colibrí Amor}
{ci: alternative version}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'F#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '27424470 seconds'),
  ('5fe22010-9a21-48f8-8b66-20b413ca1751', 'ce26bde3-5c92-4cff-9ae2-a0477fdc8207', 'Standard', '{title: Ecos del Colibrí Amor}
{key: Em}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Em', 2, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, 'https://soundcloud.com/user-778401370/la-curandera', now() - interval '27510870 seconds'),
  ('edf22099-c355-49a9-b138-88f0ec66c6d6', 'b1062ee2-1f2b-44d5-9ea4-3fd790f78613', 'Standard', '{title: Canção do Floresta}
{artist: Traditional (Umbanda)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'C#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '27916985 seconds'),
  ('b29d423e-e416-4bc3-a3e6-7a140bd5cd8a', 'd11719c3-bcec-4937-9687-beed71bc7360', 'Standard', '{title: Canto al Lluvia Limpio}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '28073447 seconds'),
  ('5f8b0e68-4694-4835-82c3-7123f8aee246', '4c1d2271-fd2b-47ff-a3f9-887a942b6a2b', 'Standard', '{title: Canto al Estrella Amor}
{artist:   Curawaka }
{key: F}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '28187396 seconds'),
  ('2a3e067c-a250-47fb-866f-b8bd68e7f4f6', '1f51be73-e14d-4f77-8f87-fc1bc9109f71', 'Live version', '{title: Canção do Jaguar Verde}
{ci: alternative version}
{artist: Nico Pérez}
{key: C}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'C', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '28246831 seconds'),
  ('acdd14b9-ea6d-43bd-a1fb-d13331140826', '1f51be73-e14d-4f77-8f87-fc1bc9109f71', 'Standard', '{title: Canção do Jaguar Verde}
{artist: Nico Pérez}
{key: C}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'C', 3, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '28333231 seconds'),
  ('ebfd91ea-86df-47ca-8a8b-768bb49801ec', '4c694b89-106d-4b98-8ea7-e994f67873d4', 'Standard', '{title: Grandmother''s Latido de la Mountain}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '28352221 seconds'),
  ('52526cb2-6811-4f6e-bf5f-f7801720eb8f', '665d7846-5e9b-4b81-9a67-272a65f3abbc', 'Standard', '{title: Ecos del Montaña Gratitud}
{artist: Ayla Nereo}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'F#m', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '28730397 seconds'),
  ('ba7d71a2-b411-49f7-ae9c-2e1b77545b62', 'c1567e35-fd4b-406f-9fdb-ff2ccae9c4c6', 'Standard', '{title: Guardián del Tierra Sagrado}
{artist: Danit}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'C', 3, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '28775609 seconds'),
  ('6ea99bdb-f30d-4b69-b8da-ebd6bd6ed2a2', 'a0fc41a0-2d7e-4e34-a0e6-4e60e0f1ca24', 'Standard', '{title: Rezo al Medicina Viejo}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'Dm', 0, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '28847462 seconds'),
  ('f7299e6f-0291-4490-a3cd-6f0b64b5aa99', 'a7d9bd5f-7842-4d6b-a7fc-ba24e89c98a4', 'Capo version', '{title: Canto al Montaña Profundo}
{ci: alternative version}
{artist: Traditional (Camino Rojo)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'F#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '28881962 seconds'),
  ('cdd7610b-48d6-45da-aa44-050cf6795056', 'a7d9bd5f-7842-4d6b-a7fc-ba24e89c98a4', 'Standard', '{title: Canto al Montaña Profundo}
{artist: Traditional (Camino Rojo)}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '28968362 seconds'),
  ('1bc498f1-3bb6-4322-938f-9e1525540b8d', 'efea1e63-2778-400e-8827-8463e864ea20', 'Standard', '{title: Luz de la Vida Universal}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '29408192 seconds'),
  ('ea57a0df-aee7-4c89-a949-eaaa934fd472', 'cd527dee-54d7-44bc-a5a4-6073b784a9f0', 'Standard', '{title: Hino da Estrella}
{key: C#m}

[G]Eu canto a canção [C]que não tem fim
[D]Coração aberto [G]dentro de mim
[G]Estou firme no [C]meu lugar
[D]Com a força da [G]mãe pra me guiar', NULL, 'C#m', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH', NULL, now() - interval '30292028 seconds'),
  ('9af2f471-3dde-4b4e-85b2-e9e074d3beaa', '30af1384-ed47-4372-9717-a9797a104d52', 'Standard', '{title: Ecos del Lluvia Amor}
{artist: Cari El}
{key: E}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'E', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '30424019 seconds'),
  ('f6f42ddc-4b47-40b0-af61-1fdef38aff25', '6076c167-867e-4201-ba2a-10ac971bcc1c', 'Standard', '{title: Rezo al River Cósmico}
{artist: Ayla Nereo}
{key: Gb}
{capo: 5}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Gb', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '30885103 seconds'),
  ('2f977aa1-f15c-4b8a-a92c-3da7841e898b', 'c8a96aff-3aa7-466c-a461-f1f2e7912357', 'Live version', '{title: Canção do Colibrí Ancestral}
{ci: alternative version}
{key: Am}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'D', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '31046465 seconds'),
  ('532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6', 'c8a96aff-3aa7-466c-a461-f1f2e7912357', 'Standard', '{title: Canção do Colibrí Ancestral}
{key: Am}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Am', 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '31132865 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('885f3547-413e-4893-8eac-029749c2992c', '5d9969b9-beb9-4f84-a73c-9f396c342ead', 'Standard', '{title: Luz de la Bosque Gratitud}
{artist: Traditional}
{key: F}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', 'X:1
T:Random Melody
M:3/4
L:1/8
K:D
A2 d2 f2 | e2 d2 B2 | A4 z2 |]', 'F', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '31140367 seconds'),
  ('3c33dfa0-13db-42ae-9168-dec1024a3a4a', '1bb98986-34d5-45f5-bff3-14ba03f6b5aa', 'Live version', '{title: Luz de la Colibrí Bendita}
{ci: alternative version}
{artist: Danit}
{key: A}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'Dm', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '31381101 seconds'),
  ('a057d26a-08e1-4273-be01-7eed9bcd3d52', '1bb98986-34d5-45f5-bff3-14ba03f6b5aa', 'Standard', '{title: Luz de la Colibrí Bendita}
{artist: Danit}
{key: A}

[Gbmaj7]Noite de [Dbmaj7]lua cheia
[Ebmaj7]Canta o [Bbm]coração
[F#m7]Sobe a [C#m]montanha
[D/F#]Desce ao [Bbm]mar', NULL, 'A', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '31467501 seconds'),
  ('abe8f644-16c0-4edc-848b-b46ad1d2a23c', 'ae4abbb5-7095-4c45-8cd7-0ff28b34f741', 'Standard', '{title: Viento del Montaña Curandero}
{artist: Nico Pérez}
{key: D}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'D', 5, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, NULL, now() - interval '31729232 seconds'),
  ('2f423b63-8efe-4292-b959-343f3b58baec', '29db8fb7-0402-48cc-b2db-40ce44046d30', 'Standard', '{title: Viento del Lluvia Puro}
{artist: Ayla Nereo}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'E', 0, 'Half-Step Down', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, NULL, 'https://soundcloud.com/curawaka/hey-yamayo', now() - interval '31948213 seconds'),
  ('137eb441-1e17-42e0-8c6d-0fc5a867c967', 'fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'Live version', '{title: Camino del Jaguar Curandero}
{ci: alternative version}
{artist: Alonso del Río}
{key: Em}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', NULL, NULL, NULL, now() - interval '31965555 seconds'),
  ('25a70ea9-1217-43d8-a8cd-791bc0d831d7', 'a92dd0c0-9985-4862-99f4-e65ab625ca2a', 'Standard', '{title: Espíritu de la Estrella Viejo}
{artist: Cari El}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=5qap5aO4i9A', NULL, NULL, now() - interval '32007862 seconds'),
  ('81d0a23f-a9ff-4bbe-b3bf-f8286b0c5d90', 'fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'Standard', '{title: Camino del Jaguar Curandero}
{artist: Alonso del Río}
{key: Em}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Em', 4, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', NULL, NULL, now() - interval '32051955 seconds'),
  ('d6905399-9fe9-470f-bfed-222ade0f4e81', 'f8274be9-9cfd-4408-aa7e-53b7023c29dd', 'Standard', '{title: Canto al Bosque Divino}
{artist: Traditional (Umbanda)}
[Am]Hello [G]World', NULL, NULL, 4, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '32189710 seconds'),
  ('7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826', '80bc2407-fa06-4fe3-abdd-811c129a878b', 'Standard', '{title: Sinfonía del Medicina}
{artist: Ayla Nereo and Dario Hampi Pakari / Traditional (Camino Rojo)}

   G                C
I am the river and the river is me
D                  G
Flowing to the sea, flowing to the sea

Page 1/1

   Em        C
O sisters, let’s go down
       D                G
Don’t you wait, down to the river we go', NULL, 'F#m', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '32215433 seconds'),
  ('d55c23e5-a791-417f-b4c1-c00824b77249', 'b51968a4-9eb4-425f-b781-8d0bf5dd7045', 'Standard', '{title: Guardián del Mountain Curandero}
{artist: Peia / Cari El}
{key: A}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'A', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', NULL, now() - interval '32270447 seconds'),
  ('88aa76c8-24a3-4606-9d9f-9bad6388d415', 'd2474ed2-c675-40da-a8cb-f9a9fdac4d5b', 'Standard', '{title: Canto al Selva}
{artist: fiona helmer}
{key: Bm}
{capo: 4}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 4, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=kXYiU_JCYtU', NULL, NULL, now() - interval '32419405 seconds'),
  ('426e748a-ce32-4ad6-9f3d-60d5432cb217', '32ff2fc4-b503-488a-95fb-fa68187893b4', 'Standard', '{title: Prayer for the Selva Cielo}
{artist: Dario Hampi Pakari}
{key: F#m}
{capo: 2}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'F#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '32534291 seconds'),
  ('dd16a0d8-ead0-4d95-a047-1d437d4f4070', 'af23ca2a-7901-4e69-9992-26f84badd072', 'Standard', '{title: Latido de la Tierra}
{artist: Nina}
{key: Gb}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Gb', 0, 'Drop D', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '32580773 seconds'),
  ('0b515922-be73-47fb-9735-49da3aa2982a', 'c0aa409b-a436-40ed-b7b2-e224388ba964', 'Standard', '{title: Fuerza de la Fuego Profundo}
{artist: Ayla Schafer}
{key: Dm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Dm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', NULL, NULL, NULL, now() - interval '32806805 seconds'),
  ('c6f2ef27-e671-420a-a791-2b3cff2c1260', '909a5dbb-5535-4498-85f5-0e698267bafa', 'Standard', '{title: Prayer for the Flor}
{key: G}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'G', 3, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', NULL, 'https://open.spotify.com/track/4PTG3Z6ehGkBF3zIqYQGKg', NULL, now() - interval '33012208 seconds'),
  ('d610baf4-2663-4ae9-9eec-8735e9b0e07d', '2bc676c2-5dea-4e32-8e44-3171ba776820', 'Live version', '{title: Viento del Pachamama Puro}
{ci: alternative version}
{artist: Alain Merens}
{key: D}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'E', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '33630133 seconds'),
  ('26480d01-e578-4d30-a465-bc50679fb1fc', '2bc676c2-5dea-4e32-8e44-3171ba776820', 'Standard', '{title: Viento del Pachamama Puro}
{artist: Alain Merens}
{key: D}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'D', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '33716533 seconds'),
  ('bee8f994-ba8d-45b1-ac19-f05cc93b6661', '0265318e-0c7b-4e9d-bcc1-c9a6859b8cc9', 'Standard', '{title: Canção do Corazón}
{artist: Nina}

Abuela luna, abuelo sol
Cantamos juntos esta canción
Agua que limpia, fuego que cura
Tierra que sostiene, viento que murmura', NULL, 'G', 4, 'DADGAD', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://youtu.be/6R7pxNzEAaM', NULL, NULL, now() - interval '33843987 seconds'),
  ('2a42ad54-1c56-43c3-b339-9833d806be29', '03aeae07-0161-44dc-8d6c-6357fc36f53f', 'Capo version', '{title: Hino da Corazón}
{ci: alternative version}
{key: Em}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'F#m', 2, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '34373853 seconds');
INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, melody_notation, key, capo, tuning, contributor_id, youtube_url, spotify_url, soundcloud_url, created_at) VALUES
  ('f7be370c-7598-42d9-8c12-a9388c9518e4', '3d20f822-590c-4810-94f2-3f1456c0a295', 'Standard', '{title: Viento del Flor Profundo}
{artist: Cari El, Herbert Quinteros & Nina}
{key: Bm}

[Am]Luna, luna, [C]luna llena
[G]Brilla en la [Am]noche entera
[Am]Abuelo fuego, [C]abuela tierra
[G]Canto con el [Am]corazón', NULL, 'Bm', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'https://www.youtube.com/watch?v=dbbZGLR_e20', NULL, NULL, now() - interval '34402240 seconds'),
  ('c51f0369-5810-4d46-8124-cf1f0d946dd7', '03aeae07-0161-44dc-8d6c-6357fc36f53f', 'Standard', '{title: Hino da Corazón}
{key: Em}
{c: Canto para el círculo}

{soc}
[G]Vuela, vuela [C]colibrí
[D]Lleva mi canto [G]hasta ti
{eoc}

[Em]Agua que [C]limpia, [G]fuego que [D]cura
[Em]Viento que [C]lleva la [G]noche os[D]cura

{ci: Repetir dos veces}', NULL, 'Em', 0, 'Standard', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', NULL, NULL, NULL, now() - interval '34460253 seconds');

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

-- Song ↔ category links by slug (778)
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('02228089-5819-4278-94de-71441668e5a5', 'artist-xavier-rudd'),
  ('02228089-5819-4278-94de-71441668e5a5', 'moon'),
  ('02228089-5819-4278-94de-71441668e5a5', 'mountain'),
  ('02228089-5819-4278-94de-71441668e5a5', 'traditional'),
  ('0265318e-0c7b-4e9d-bcc1-c9a6859b8cc9', 'air'),
  ('0265318e-0c7b-4e9d-bcc1-c9a6859b8cc9', 'artist-nina'),
  ('0265318e-0c7b-4e9d-bcc1-c9a6859b8cc9', 'earth'),
  ('0265318e-0c7b-4e9d-bcc1-c9a6859b8cc9', 'love-heart'),
  ('02f72a9a-f172-4513-ad1c-66adf1bfb886', 'english'),
  ('02f72a9a-f172-4513-ad1c-66adf1bfb886', 'traditional'),
  ('02f72a9a-f172-4513-ad1c-66adf1bfb886', 'women'),
  ('03259aae-85b6-4622-9962-d2c5be4cd1be', 'artist-danit'),
  ('03259aae-85b6-4622-9962-d2c5be4cd1be', 'artist-fiona-helmer'),
  ('03259aae-85b6-4622-9962-d2c5be4cd1be', 'artist-nico-perez'),
  ('03259aae-85b6-4622-9962-d2c5be4cd1be', 'protection'),
  ('03259aae-85b6-4622-9962-d2c5be4cd1be', 'santa-maria'),
  ('03aeae07-0161-44dc-8d6c-6357fc36f53f', 'healing-limpieza'),
  ('03aeae07-0161-44dc-8d6c-6357fc36f53f', 'traditional'),
  ('03aeae07-0161-44dc-8d6c-6357fc36f53f', 'umbanda'),
  ('0501f373-754c-4ab1-8b23-49565e513486', 'artist-alonso-del-rio'),
  ('0501f373-754c-4ab1-8b23-49565e513486', 'artist-curawaka'),
  ('0501f373-754c-4ab1-8b23-49565e513486', 'opening-closing'),
  ('0501f373-754c-4ab1-8b23-49565e513486', 'traditional'),
  ('0501f373-754c-4ab1-8b23-49565e513486', 'water'),
  ('05e02350-8404-4ea7-9f82-33e54011829b', 'artist-danit'),
  ('05e02350-8404-4ea7-9f82-33e54011829b', 'ayahuasca'),
  ('05e02350-8404-4ea7-9f82-33e54011829b', 'bird'),
  ('05e02350-8404-4ea7-9f82-33e54011829b', 'moon'),
  ('0a7c65ff-f195-4e5f-a385-0b47e1d10019', 'artist-alonso-del-rio'),
  ('0a7c65ff-f195-4e5f-a385-0b47e1d10019', 'opening-closing'),
  ('0a7c65ff-f195-4e5f-a385-0b47e1d10019', 'russian'),
  ('0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'artist-cari-el'),
  ('0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'artist-dario-hampi-pakari'),
  ('0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'artist-herbert-quinteros'),
  ('0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'mountain'),
  ('0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'santa-maria'),
  ('0ce93d4f-06c2-4212-a625-0e95fb3b4851', 'umbanda'),
  ('0ed70beb-9bad-46c3-889b-007fdeafeac8', 'artist-diego-palma'),
  ('0ed70beb-9bad-46c3-889b-007fdeafeac8', 'croatian'),
  ('0ed70beb-9bad-46c3-889b-007fdeafeac8', 'english'),
  ('0ed70beb-9bad-46c3-889b-007fdeafeac8', 'tobacco'),
  ('11b4a8a8-640a-4227-ba30-a126526784de', 'artist-herbert-quinteros'),
  ('11b4a8a8-640a-4227-ba30-a126526784de', 'fire'),
  ('11b4a8a8-640a-4227-ba30-a126526784de', 'healing-limpieza'),
  ('11b4a8a8-640a-4227-ba30-a126526784de', 'spanish'),
  ('16ba7046-30f5-460e-82e9-f4c04360ac99', 'artist-alain-merens'),
  ('16ba7046-30f5-460e-82e9-f4c04360ac99', 'belarusian'),
  ('16ba7046-30f5-460e-82e9-f4c04360ac99', 'italian'),
  ('16ba7046-30f5-460e-82e9-f4c04360ac99', 'lakota'),
  ('1816bee6-be2d-4c54-bd48-30e6a7dd7bb8', 'artist-dario-hampi-pakari'),
  ('1816bee6-be2d-4c54-bd48-30e6a7dd7bb8', 'moon'),
  ('1816bee6-be2d-4c54-bd48-30e6a7dd7bb8', 'opening-closing'),
  ('1816bee6-be2d-4c54-bd48-30e6a7dd7bb8', 'santo-daime'),
  ('189ba3f7-6c31-4d40-82d9-032da0504986', 'artist-nico-perez'),
  ('189ba3f7-6c31-4d40-82d9-032da0504986', 'croatian'),
  ('189ba3f7-6c31-4d40-82d9-032da0504986', 'sacred-pipe'),
  ('189ba3f7-6c31-4d40-82d9-032da0504986', 'temazcal'),
  ('18b5d6de-2e34-4a74-a963-8bf886a10222', 'artist-fiona-helmer'),
  ('18b5d6de-2e34-4a74-a963-8bf886a10222', 'healing-limpieza'),
  ('18b5d6de-2e34-4a74-a963-8bf886a10222', 'sacred-pipe'),
  ('1b1400d8-5163-4151-a633-a925786141ac', 'artist-santo-daime'),
  ('1b1400d8-5163-4151-a633-a925786141ac', 'healing-limpieza'),
  ('1b1400d8-5163-4151-a633-a925786141ac', 'santo-daime'),
  ('1b1400d8-5163-4151-a633-a925786141ac', 'selva'),
  ('1b6c3773-c37b-4fd5-9ba6-031dd7f9e965', 'animales'),
  ('1b6c3773-c37b-4fd5-9ba6-031dd7f9e965', 'artist-ayla-nereo'),
  ('1b6c3773-c37b-4fd5-9ba6-031dd7f9e965', 'artist-herbert-quinteros'),
  ('1b6c3773-c37b-4fd5-9ba6-031dd7f9e965', 'protection'),
  ('1b6c3773-c37b-4fd5-9ba6-031dd7f9e965', 'rape'),
  ('1bb98986-34d5-45f5-bff3-14ba03f6b5aa', 'artist-danit'),
  ('1bb98986-34d5-45f5-bff3-14ba03f6b5aa', 'lakota'),
  ('1bb98986-34d5-45f5-bff3-14ba03f6b5aa', 'love-heart'),
  ('1bb98986-34d5-45f5-bff3-14ba03f6b5aa', 'santo-daime'),
  ('1cc5673e-2033-46d6-adbb-93ae39772fb9', 'artist-herbert-quinteros'),
  ('1cc5673e-2033-46d6-adbb-93ae39772fb9', 'ayahuasca'),
  ('1cc5673e-2033-46d6-adbb-93ae39772fb9', 'bird'),
  ('1cc5673e-2033-46d6-adbb-93ae39772fb9', 'umbanda'),
  ('1cc5673e-2033-46d6-adbb-93ae39772fb9', 'women'),
  ('1e120ee0-bd36-44fe-abdd-7a22f1debb3e', 'artist-danit'),
  ('1e120ee0-bd36-44fe-abdd-7a22f1debb3e', 'spanish'),
  ('1e120ee0-bd36-44fe-abdd-7a22f1debb3e', 'water'),
  ('1f51be73-e14d-4f77-8f87-fc1bc9109f71', 'animales'),
  ('1f51be73-e14d-4f77-8f87-fc1bc9109f71', 'artist-nico-perez'),
  ('1f51be73-e14d-4f77-8f87-fc1bc9109f71', 'love-heart'),
  ('1f51be73-e14d-4f77-8f87-fc1bc9109f71', 'portuguese'),
  ('20d6218b-031b-42ec-ada2-87ebd84038cc', 'artist-ayla-schafer'),
  ('20d6218b-031b-42ec-ada2-87ebd84038cc', 'artist-nina'),
  ('20d6218b-031b-42ec-ada2-87ebd84038cc', 'lakota'),
  ('20d6218b-031b-42ec-ada2-87ebd84038cc', 'women'),
  ('22d7d958-bf14-47ef-9f2c-003c5b839114', 'artist-curawaka'),
  ('22d7d958-bf14-47ef-9f2c-003c5b839114', 'ayahuasca'),
  ('22d7d958-bf14-47ef-9f2c-003c5b839114', 'sacred-pipe'),
  ('22d7d958-bf14-47ef-9f2c-003c5b839114', 'santa-maria'),
  ('238cd10c-2c98-410c-90f8-cbdacc2f777a', 'air'),
  ('238cd10c-2c98-410c-90f8-cbdacc2f777a', 'artist-nico-perez'),
  ('238cd10c-2c98-410c-90f8-cbdacc2f777a', 'mountain'),
  ('25fdae11-9b72-46c6-815d-7af4274c6a40', 'artist-alain-merens'),
  ('25fdae11-9b72-46c6-815d-7af4274c6a40', 'lakota'),
  ('25fdae11-9b72-46c6-815d-7af4274c6a40', 'umbanda'),
  ('26115010-d4d4-4398-8477-d04f43f7a29a', 'moon')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('26115010-d4d4-4398-8477-d04f43f7a29a', 'san-pedro'),
  ('28e41378-295b-4090-8d31-d7ed84dfe9df', 'artist-alonso-del-rio'),
  ('28e41378-295b-4090-8d31-d7ed84dfe9df', 'belarusian'),
  ('28e41378-295b-4090-8d31-d7ed84dfe9df', 'bird'),
  ('28e41378-295b-4090-8d31-d7ed84dfe9df', 'plantas'),
  ('28e41378-295b-4090-8d31-d7ed84dfe9df', 'rape'),
  ('29db8fb7-0402-48cc-b2db-40ce44046d30', 'air'),
  ('29db8fb7-0402-48cc-b2db-40ce44046d30', 'artist-ayla-nereo'),
  ('29db8fb7-0402-48cc-b2db-40ce44046d30', 'russian'),
  ('2bc676c2-5dea-4e32-8e44-3171ba776820', 'artist-alain-merens'),
  ('2bc676c2-5dea-4e32-8e44-3171ba776820', 'earth'),
  ('2bc676c2-5dea-4e32-8e44-3171ba776820', 'english'),
  ('2bc676c2-5dea-4e32-8e44-3171ba776820', 'quechua-kichwa'),
  ('2bc676c2-5dea-4e32-8e44-3171ba776820', 'sun'),
  ('2dc98ea2-4a9b-4463-bfad-3321455489f6', 'artist-herbert-quinteros'),
  ('2ef4588a-dfa2-433d-9f5d-d04f02bcfa03', 'artist-ayla-nereo'),
  ('2ef4588a-dfa2-433d-9f5d-d04f02bcfa03', 'earth'),
  ('2ef4588a-dfa2-433d-9f5d-d04f02bcfa03', 'santo-daime'),
  ('2ef4588a-dfa2-433d-9f5d-d04f02bcfa03', 'traditional'),
  ('2efe5c03-8843-443b-b156-78d387132889', 'artist-curawaka'),
  ('2efe5c03-8843-443b-b156-78d387132889', 'artist-danit'),
  ('2efe5c03-8843-443b-b156-78d387132889', 'huni-kuin'),
  ('2efe5c03-8843-443b-b156-78d387132889', 'protection'),
  ('2efe5c03-8843-443b-b156-78d387132889', 'vocalization'),
  ('2efe5c03-8843-443b-b156-78d387132889', 'water'),
  ('30af1384-ed47-4372-9717-a9797a104d52', 'artist-cari-el'),
  ('30af1384-ed47-4372-9717-a9797a104d52', 'russian'),
  ('30af1384-ed47-4372-9717-a9797a104d52', 'sun'),
  ('30af1384-ed47-4372-9717-a9797a104d52', 'vocalization'),
  ('32ff2fc4-b503-488a-95fb-fa68187893b4', 'artist-dario-hampi-pakari'),
  ('32ff2fc4-b503-488a-95fb-fa68187893b4', 'opening-closing'),
  ('32ff2fc4-b503-488a-95fb-fa68187893b4', 'temazcal'),
  ('32ff2fc4-b503-488a-95fb-fa68187893b4', 'women'),
  ('3c24252d-61aa-4119-80ff-6564af36c83a', 'artist-nico-perez'),
  ('3c24252d-61aa-4119-80ff-6564af36c83a', 'santa-maria'),
  ('3c24252d-61aa-4119-80ff-6564af36c83a', 'traditional'),
  ('3c24252d-61aa-4119-80ff-6564af36c83a', 'women'),
  ('3d20f822-590c-4810-94f2-3f1456c0a295', 'artist-cari-el'),
  ('3d20f822-590c-4810-94f2-3f1456c0a295', 'artist-herbert-quinteros'),
  ('3d20f822-590c-4810-94f2-3f1456c0a295', 'artist-nina'),
  ('3d20f822-590c-4810-94f2-3f1456c0a295', 'german'),
  ('3d20f822-590c-4810-94f2-3f1456c0a295', 'love-heart'),
  ('3d20f822-590c-4810-94f2-3f1456c0a295', 'umbanda'),
  ('3e0c1684-2256-41d4-83ad-a05f39166719', 'artist-dario-hampi-pakari'),
  ('3e0c1684-2256-41d4-83ad-a05f39166719', 'spanish'),
  ('3e0c1684-2256-41d4-83ad-a05f39166719', 'vocalization'),
  ('3f000e29-76a3-4b2e-9894-0bafa980695c', 'mountain'),
  ('3f000e29-76a3-4b2e-9894-0bafa980695c', 'peyote'),
  ('3f000e29-76a3-4b2e-9894-0bafa980695c', 'sacred-pipe'),
  ('406f523a-fc13-48c0-a052-aea7fbbd5bbb', 'earth'),
  ('406f523a-fc13-48c0-a052-aea7fbbd5bbb', 'healing-limpieza'),
  ('406f523a-fc13-48c0-a052-aea7fbbd5bbb', 'selva'),
  ('406f523a-fc13-48c0-a052-aea7fbbd5bbb', 'temazcal'),
  ('406f88cc-a9d8-4476-9512-f957cfa59d07', 'artist-danit'),
  ('406f88cc-a9d8-4476-9512-f957cfa59d07', 'icaros'),
  ('406f88cc-a9d8-4476-9512-f957cfa59d07', 'plantas'),
  ('406f88cc-a9d8-4476-9512-f957cfa59d07', 'santa-maria'),
  ('43021aab-8a0a-4200-b725-b74d4974d980', 'animales'),
  ('43021aab-8a0a-4200-b725-b74d4974d980', 'artist-danit'),
  ('43021aab-8a0a-4200-b725-b74d4974d980', 'spanish'),
  ('43021aab-8a0a-4200-b725-b74d4974d980', 'sun'),
  ('43021aab-8a0a-4200-b725-b74d4974d980', 'women'),
  ('467cca04-1366-4136-8e70-a4b3637304af', 'artist-diego-palma'),
  ('467cca04-1366-4136-8e70-a4b3637304af', 'healing-limpieza'),
  ('467cca04-1366-4136-8e70-a4b3637304af', 'san-pedro'),
  ('467cca04-1366-4136-8e70-a4b3637304af', 'selva'),
  ('4707cd22-b0b7-4a03-92df-b4a4274c9804', 'artist-nico-perez'),
  ('4707cd22-b0b7-4a03-92df-b4a4274c9804', 'belarusian'),
  ('4707cd22-b0b7-4a03-92df-b4a4274c9804', 'bird'),
  ('4707cd22-b0b7-4a03-92df-b4a4274c9804', 'sun'),
  ('4707cd22-b0b7-4a03-92df-b4a4274c9804', 'traditional'),
  ('49238b30-f628-4aa3-b394-1647cce13639', 'artist-test-author'),
  ('49238b30-f628-4aa3-b394-1647cce13639', 'english'),
  ('49ac0253-13b4-480d-b76c-c46c4fd9dd06', 'artist-traditional-spiritual'),
  ('49ac0253-13b4-480d-b76c-c46c4fd9dd06', 'english'),
  ('49ac0253-13b4-480d-b76c-c46c4fd9dd06', 'traditional'),
  ('49ac0253-13b4-480d-b76c-c46c4fd9dd06', 'water'),
  ('4b38e8f7-8a7a-4ec6-a8c1-781d98138264', 'air'),
  ('4b38e8f7-8a7a-4ec6-a8c1-781d98138264', 'artist-nina'),
  ('4b38e8f7-8a7a-4ec6-a8c1-781d98138264', 'ayahuasca'),
  ('4b38e8f7-8a7a-4ec6-a8c1-781d98138264', 'gratitude'),
  ('4b38e8f7-8a7a-4ec6-a8c1-781d98138264', 'peyote'),
  ('4bd646b6-a7a8-40e9-a78d-f388dd39d69b', 'artist-fiona-helmer'),
  ('4bd646b6-a7a8-40e9-a78d-f388dd39d69b', 'artist-traditional'),
  ('4bd646b6-a7a8-40e9-a78d-f388dd39d69b', 'peyote'),
  ('4bd646b6-a7a8-40e9-a78d-f388dd39d69b', 'plantas'),
  ('4bd646b6-a7a8-40e9-a78d-f388dd39d69b', 'vocalization'),
  ('4c1d2271-fd2b-47ff-a3f9-887a942b6a2b', 'artist-curawaka'),
  ('4c1d2271-fd2b-47ff-a3f9-887a942b6a2b', 'croatian'),
  ('4c1d2271-fd2b-47ff-a3f9-887a942b6a2b', 'sacred-pipe'),
  ('4c1d2271-fd2b-47ff-a3f9-887a942b6a2b', 'umbanda'),
  ('4c694b89-106d-4b98-8ea7-e994f67873d4', 'huni-kuin'),
  ('4c694b89-106d-4b98-8ea7-e994f67873d4', 'rape'),
  ('4c694b89-106d-4b98-8ea7-e994f67873d4', 'vocalization'),
  ('4c71fd01-5606-4bf4-b6fc-99554d108f7c', 'artist-ayla-schafer'),
  ('4c71fd01-5606-4bf4-b6fc-99554d108f7c', 'artist-santo-daime'),
  ('4c71fd01-5606-4bf4-b6fc-99554d108f7c', 'artist-traditional-umbanda'),
  ('4c71fd01-5606-4bf4-b6fc-99554d108f7c', 'santo-daime'),
  ('4c71fd01-5606-4bf4-b6fc-99554d108f7c', 'tobacco'),
  ('4d1b4e81-7837-494f-849f-dc0cae51c8f9', 'artist-medicine-family')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('4d1b4e81-7837-494f-849f-dc0cae51c8f9', 'earth'),
  ('4d1b4e81-7837-494f-849f-dc0cae51c8f9', 'santa-maria'),
  ('4d1b4e81-7837-494f-849f-dc0cae51c8f9', 'spanish'),
  ('4e796b4b-e8c1-44e3-a58a-114a0e6132e7', 'artist-traditional'),
  ('4e796b4b-e8c1-44e3-a58a-114a0e6132e7', 'ayahuasca'),
  ('4e796b4b-e8c1-44e3-a58a-114a0e6132e7', 'selva'),
  ('50ae6402-88c7-4214-a0d6-c4c0896b3e42', 'artist-traditional'),
  ('50ae6402-88c7-4214-a0d6-c4c0896b3e42', 'plegarias'),
  ('50d30cfc-e6df-4e43-8020-e970a7c6cb15', 'artist-traditional-umbanda'),
  ('50d30cfc-e6df-4e43-8020-e970a7c6cb15', 'lithuanian'),
  ('50d30cfc-e6df-4e43-8020-e970a7c6cb15', 'traditional'),
  ('5290a783-975d-43b7-ad7b-f1ed33d96705', 'artist-nina'),
  ('5290a783-975d-43b7-ad7b-f1ed33d96705', 'fire'),
  ('5290a783-975d-43b7-ad7b-f1ed33d96705', 'german'),
  ('5290a783-975d-43b7-ad7b-f1ed33d96705', 'sacred-pipe'),
  ('5533e847-406d-43e6-84cb-d79132b962f7', 'animales'),
  ('5533e847-406d-43e6-84cb-d79132b962f7', 'artist-diego-palma'),
  ('5533e847-406d-43e6-84cb-d79132b962f7', 'huni-kuin'),
  ('5533e847-406d-43e6-84cb-d79132b962f7', 'vocalization'),
  ('55edec4d-3258-4825-8b6c-8493076e779b', 'artist-ayla-nereo'),
  ('55edec4d-3258-4825-8b6c-8493076e779b', 'italian'),
  ('55edec4d-3258-4825-8b6c-8493076e779b', 'rape'),
  ('55edec4d-3258-4825-8b6c-8493076e779b', 'umbanda'),
  ('56b7e061-bcab-4568-8227-ac54ca091d3e', 'artist-xavier-rudd'),
  ('56b7e061-bcab-4568-8227-ac54ca091d3e', 'earth'),
  ('56b7e061-bcab-4568-8227-ac54ca091d3e', 'portuguese'),
  ('56b7e061-bcab-4568-8227-ac54ca091d3e', 'temazcal'),
  ('57d98e8a-10fb-4faf-9acf-a88e808820f4', 'artist-nico-perez'),
  ('57d98e8a-10fb-4faf-9acf-a88e808820f4', 'moon'),
  ('57d98e8a-10fb-4faf-9acf-a88e808820f4', 'russian'),
  ('57d98e8a-10fb-4faf-9acf-a88e808820f4', 'san-pedro'),
  ('597d8b60-4222-49f2-beab-6c0f9ec0dc72', 'artist-nina'),
  ('597d8b60-4222-49f2-beab-6c0f9ec0dc72', 'english'),
  ('597d8b60-4222-49f2-beab-6c0f9ec0dc72', 'umbanda'),
  ('5ab69cfd-a1d0-42be-9a40-a4b8fe86386b', 'artist-cari-el'),
  ('5ab69cfd-a1d0-42be-9a40-a4b8fe86386b', 'ayahuasca'),
  ('5ab69cfd-a1d0-42be-9a40-a4b8fe86386b', 'english'),
  ('5ab69cfd-a1d0-42be-9a40-a4b8fe86386b', 'selva'),
  ('5ca00602-f12f-4d5a-8885-40e6d535060c', 'spanish'),
  ('5cd2ac28-d3b6-414f-88c2-e2955af4a759', 'artist-dario-hampi-pakari'),
  ('5cd2ac28-d3b6-414f-88c2-e2955af4a759', 'san-pedro'),
  ('5cd2ac28-d3b6-414f-88c2-e2955af4a759', 'temazcal'),
  ('5d9969b9-beb9-4f84-a73c-9f396c342ead', 'artist-traditional'),
  ('5d9969b9-beb9-4f84-a73c-9f396c342ead', 'opening-closing'),
  ('5d9969b9-beb9-4f84-a73c-9f396c342ead', 'plantas'),
  ('5d9969b9-beb9-4f84-a73c-9f396c342ead', 'temazcal'),
  ('6076c167-867e-4201-ba2a-10ac971bcc1c', 'artist-ayla-nereo'),
  ('6076c167-867e-4201-ba2a-10ac971bcc1c', 'english'),
  ('6076c167-867e-4201-ba2a-10ac971bcc1c', 'mountain'),
  ('6076c167-867e-4201-ba2a-10ac971bcc1c', 'plegarias'),
  ('63bb2f28-13c7-460f-8381-92ca0726c509', 'artist-nina'),
  ('63bb2f28-13c7-460f-8381-92ca0726c509', 'bird'),
  ('63bb2f28-13c7-460f-8381-92ca0726c509', 'quechua-kichwa'),
  ('63bb2f28-13c7-460f-8381-92ca0726c509', 'water'),
  ('642d7277-2842-43d1-abcb-4bf40202c576', 'artist-traditional-camino-rojo'),
  ('651e713a-4020-4247-9bf6-1fe7088bda3f', 'artist-xavier-rudd'),
  ('651e713a-4020-4247-9bf6-1fe7088bda3f', 'lithuanian'),
  ('651e713a-4020-4247-9bf6-1fe7088bda3f', 'plegarias'),
  ('651e713a-4020-4247-9bf6-1fe7088bda3f', 'tobacco'),
  ('665d7846-5e9b-4b81-9a67-272a65f3abbc', 'artist-ayla-nereo'),
  ('665d7846-5e9b-4b81-9a67-272a65f3abbc', 'earth'),
  ('665d7846-5e9b-4b81-9a67-272a65f3abbc', 'plantas'),
  ('66ad244b-05c1-46ec-8a40-21832ccdef2c', 'artist-tester'),
  ('66f72013-fda1-444b-9bb4-74da5e457a47', 'air'),
  ('66f72013-fda1-444b-9bb4-74da5e457a47', 'artist-santo-daime'),
  ('66f72013-fda1-444b-9bb4-74da5e457a47', 'bird'),
  ('66f72013-fda1-444b-9bb4-74da5e457a47', 'tobacco'),
  ('6b2b8499-fb0c-40a8-9975-19d8190d0430', 'fire'),
  ('6b2b8499-fb0c-40a8-9975-19d8190d0430', 'peyote'),
  ('6b2b8499-fb0c-40a8-9975-19d8190d0430', 'plegarias'),
  ('6b388904-d7ae-47e2-abf8-20d4b0e0f668', 'artist-traditional'),
  ('6b388904-d7ae-47e2-abf8-20d4b0e0f668', 'earth'),
  ('6b388904-d7ae-47e2-abf8-20d4b0e0f668', 'english'),
  ('6cfcd020-de73-4957-9306-bc58d291b48a', 'air'),
  ('6cfcd020-de73-4957-9306-bc58d291b48a', 'lakota'),
  ('6cfcd020-de73-4957-9306-bc58d291b48a', 'love-heart'),
  ('6cfcd020-de73-4957-9306-bc58d291b48a', 'santa-maria'),
  ('6dfb4524-b7d1-46a2-a826-ae2805b661be', 'artist-traditional'),
  ('6dfb4524-b7d1-46a2-a826-ae2805b661be', 'plantas'),
  ('6dfb4524-b7d1-46a2-a826-ae2805b661be', 'spanish'),
  ('6dfb4524-b7d1-46a2-a826-ae2805b661be', 'temazcal'),
  ('6dfb4524-b7d1-46a2-a826-ae2805b661be', 'water'),
  ('6e847b7f-4a3f-40df-8ed7-bf8a450bf528', 'animales'),
  ('6e847b7f-4a3f-40df-8ed7-bf8a450bf528', 'fire'),
  ('6e847b7f-4a3f-40df-8ed7-bf8a450bf528', 'umbanda'),
  ('6e847b7f-4a3f-40df-8ed7-bf8a450bf528', 'women'),
  ('6fd68efe-a5ca-4296-9bc6-1305f3b338b9', 'artist-traditional-camino-rojo'),
  ('6fd68efe-a5ca-4296-9bc6-1305f3b338b9', 'love-heart'),
  ('6fd68efe-a5ca-4296-9bc6-1305f3b338b9', 'san-pedro'),
  ('7064a945-910d-4747-a9c3-9e61f0e32d11', 'artist-fiona-helmer'),
  ('7064a945-910d-4747-a9c3-9e61f0e32d11', 'artist-nico-perez'),
  ('7064a945-910d-4747-a9c3-9e61f0e32d11', 'italian'),
  ('7064a945-910d-4747-a9c3-9e61f0e32d11', 'love-heart'),
  ('70c66f58-7d8d-410f-87d8-f8060c0d6031', 'air'),
  ('70c66f58-7d8d-410f-87d8-f8060c0d6031', 'artist-peia'),
  ('70c66f58-7d8d-410f-87d8-f8060c0d6031', 'artist-traditional'),
  ('70c66f58-7d8d-410f-87d8-f8060c0d6031', 'icaros'),
  ('71c921c0-521a-4251-ad98-9e9fcc2c5d91', 'artist-dario-hampi-pakari'),
  ('71c921c0-521a-4251-ad98-9e9fcc2c5d91', 'moon'),
  ('71c921c0-521a-4251-ad98-9e9fcc2c5d91', 'plegarias')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('76306c6e-52d0-4bb3-8598-0072f414b8b7', 'artist-diego-palma'),
  ('76306c6e-52d0-4bb3-8598-0072f414b8b7', 'artist-fiona-helmer'),
  ('76306c6e-52d0-4bb3-8598-0072f414b8b7', 'peyote'),
  ('76306c6e-52d0-4bb3-8598-0072f414b8b7', 'san-pedro'),
  ('76306c6e-52d0-4bb3-8598-0072f414b8b7', 'spanish'),
  ('76987b54-2f51-43da-8382-686bd9eee481', 'earth'),
  ('76987b54-2f51-43da-8382-686bd9eee481', 'quechua-kichwa'),
  ('76987b54-2f51-43da-8382-686bd9eee481', 'sun'),
  ('76987b54-2f51-43da-8382-686bd9eee481', 'water'),
  ('78583838-312a-43f8-b44a-ba86c0f1b5ac', 'artist-alain-merens'),
  ('78583838-312a-43f8-b44a-ba86c0f1b5ac', 'gratitude'),
  ('78583838-312a-43f8-b44a-ba86c0f1b5ac', 'lakota'),
  ('78583838-312a-43f8-b44a-ba86c0f1b5ac', 'vocalization'),
  ('787257ba-b7c2-41fb-91ae-ac44f67a1584', 'artist-herbert-quinteros'),
  ('787257ba-b7c2-41fb-91ae-ac44f67a1584', 'croatian'),
  ('787257ba-b7c2-41fb-91ae-ac44f67a1584', 'russian'),
  ('79e6a7ba-62e2-4407-a83d-4d8ccec7358b', 'artist-herbert-quinteros'),
  ('79e6a7ba-62e2-4407-a83d-4d8ccec7358b', 'huni-kuin'),
  ('79e6a7ba-62e2-4407-a83d-4d8ccec7358b', 'portuguese'),
  ('79e6a7ba-62e2-4407-a83d-4d8ccec7358b', 'selva'),
  ('7a273943-d521-4d07-b44b-e60b7c452b20', 'animales'),
  ('7a273943-d521-4d07-b44b-e60b7c452b20', 'artist-alonso-del-rio'),
  ('7a273943-d521-4d07-b44b-e60b7c452b20', 'artist-traditional-camino-rojo'),
  ('7a273943-d521-4d07-b44b-e60b7c452b20', 'mountain'),
  ('7a273943-d521-4d07-b44b-e60b7c452b20', 'protection'),
  ('7acdc055-c745-4f49-bbb7-23deaf34efe3', 'artist-alain-merens'),
  ('7acdc055-c745-4f49-bbb7-23deaf34efe3', 'artist-nico-perez'),
  ('7acdc055-c745-4f49-bbb7-23deaf34efe3', 'plegarias'),
  ('7acdc055-c745-4f49-bbb7-23deaf34efe3', 'sacred-pipe'),
  ('7acdc055-c745-4f49-bbb7-23deaf34efe3', 'santo-daime'),
  ('7acdc055-c745-4f49-bbb7-23deaf34efe3', 'temazcal'),
  ('7b30a3c1-eefe-4d70-8d73-78d467bc7287', 'artist-curawaka'),
  ('7b30a3c1-eefe-4d70-8d73-78d467bc7287', 'english'),
  ('7b30a3c1-eefe-4d70-8d73-78d467bc7287', 'nahuatl'),
  ('7b30a3c1-eefe-4d70-8d73-78d467bc7287', 'water'),
  ('7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'artist-ayla-schafer'),
  ('7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'artist-peia'),
  ('7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'artist-traditional-umbanda'),
  ('7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'healing-limpieza'),
  ('7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'santo-daime'),
  ('7efc34ea-ff72-4662-84d9-bc44c0f38c93', 'women'),
  ('7f4c2fd2-8a8d-456e-a1fc-f1d7091bfa67', 'artist-fiona-helmer'),
  ('7f4c2fd2-8a8d-456e-a1fc-f1d7091bfa67', 'ayahuasca'),
  ('7f4c2fd2-8a8d-456e-a1fc-f1d7091bfa67', 'quechua-kichwa'),
  ('7f4c2fd2-8a8d-456e-a1fc-f1d7091bfa67', 'temazcal'),
  ('80bc2407-fa06-4fe3-abdd-811c129a878b', 'artist-ayla-nereo'),
  ('80bc2407-fa06-4fe3-abdd-811c129a878b', 'artist-dario-hampi-pakari'),
  ('80bc2407-fa06-4fe3-abdd-811c129a878b', 'artist-traditional-camino-rojo'),
  ('80bc2407-fa06-4fe3-abdd-811c129a878b', 'icaros'),
  ('80bc2407-fa06-4fe3-abdd-811c129a878b', 'rape'),
  ('848b4bf6-f117-4ec3-911f-c87461ed311e', 'artist-nina'),
  ('848b4bf6-f117-4ec3-911f-c87461ed311e', 'huni-kuin'),
  ('848b4bf6-f117-4ec3-911f-c87461ed311e', 'peyote'),
  ('848b4bf6-f117-4ec3-911f-c87461ed311e', 'sun'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'artist-ayla-nereo'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'artist-cari-el'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'artist-danit'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'artist-shimshai'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'english'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'love-heart'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'water'),
  ('84bed3df-4ba5-443c-8a02-946d56397970', 'women'),
  ('86f3a071-99ce-4037-8020-562f5673ac6f', 'artist-danit'),
  ('86f3a071-99ce-4037-8020-562f5673ac6f', 'english'),
  ('86f3a071-99ce-4037-8020-562f5673ac6f', 'icaros'),
  ('86f3a071-99ce-4037-8020-562f5673ac6f', 'portuguese'),
  ('888dca79-9828-45e5-b6ca-9ac2afd4b313', 'artist-xavier-rudd'),
  ('888dca79-9828-45e5-b6ca-9ac2afd4b313', 'lakota'),
  ('888dca79-9828-45e5-b6ca-9ac2afd4b313', 'tobacco'),
  ('888dca79-9828-45e5-b6ca-9ac2afd4b313', 'vocalization'),
  ('89db152f-1ec2-4ed2-bde7-a3c797a41c72', 'artist-traditional'),
  ('89db152f-1ec2-4ed2-bde7-a3c797a41c72', 'healing-limpieza'),
  ('89db152f-1ec2-4ed2-bde7-a3c797a41c72', 'spanish'),
  ('89db152f-1ec2-4ed2-bde7-a3c797a41c72', 'water'),
  ('8b8eff16-124c-4986-bbbf-584ebfd6abca', 'artist-dario-hampi-pakari'),
  ('8b8eff16-124c-4986-bbbf-584ebfd6abca', 'belarusian'),
  ('8b8eff16-124c-4986-bbbf-584ebfd6abca', 'gratitude'),
  ('8b8eff16-124c-4986-bbbf-584ebfd6abca', 'mountain'),
  ('8bb79795-bbb9-44d1-b912-87dae428783c', 'animales'),
  ('8bb79795-bbb9-44d1-b912-87dae428783c', 'artist-alain-merens'),
  ('8bb79795-bbb9-44d1-b912-87dae428783c', 'bird'),
  ('8bb79795-bbb9-44d1-b912-87dae428783c', 'sacred-pipe'),
  ('8f6b6952-3517-464e-b051-a8dfa7fdd682', 'animales'),
  ('8f6b6952-3517-464e-b051-a8dfa7fdd682', 'artist-nico-perez'),
  ('8f6b6952-3517-464e-b051-a8dfa7fdd682', 'peyote'),
  ('8f6b6952-3517-464e-b051-a8dfa7fdd682', 'selva'),
  ('8f6b6952-3517-464e-b051-a8dfa7fdd682', 'water'),
  ('909a5dbb-5535-4498-85f5-0e698267bafa', 'icaros'),
  ('909a5dbb-5535-4498-85f5-0e698267bafa', 'rape'),
  ('909a5dbb-5535-4498-85f5-0e698267bafa', 'umbanda'),
  ('90e303c3-2260-41cf-bd59-6d5aab91a84d', 'artist-nina'),
  ('90e303c3-2260-41cf-bd59-6d5aab91a84d', 'german'),
  ('90e303c3-2260-41cf-bd59-6d5aab91a84d', 'portuguese'),
  ('922412bb-c801-4d12-8b20-db590b014639', 'artist-dario-hampi-pakari'),
  ('922412bb-c801-4d12-8b20-db590b014639', 'belarusian'),
  ('922412bb-c801-4d12-8b20-db590b014639', 'santa-maria'),
  ('92e2618c-e4da-4f16-9797-7468ec06e8fb', 'artist-shimshai'),
  ('92e2618c-e4da-4f16-9797-7468ec06e8fb', 'bird'),
  ('92e2618c-e4da-4f16-9797-7468ec06e8fb', 'croatian'),
  ('92e2618c-e4da-4f16-9797-7468ec06e8fb', 'english')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('92e2618c-e4da-4f16-9797-7468ec06e8fb', 'umbanda'),
  ('931dcbfa-a6b2-49e0-a9c1-308ae833c49d', 'artist-ayla-schafer'),
  ('931dcbfa-a6b2-49e0-a9c1-308ae833c49d', 'english'),
  ('931dcbfa-a6b2-49e0-a9c1-308ae833c49d', 'opening-closing'),
  ('931dcbfa-a6b2-49e0-a9c1-308ae833c49d', 'rape'),
  ('94f342e8-16e2-405e-adfb-71ee60c2cf32', 'artist-shimshai'),
  ('94f342e8-16e2-405e-adfb-71ee60c2cf32', 'belarusian'),
  ('94f342e8-16e2-405e-adfb-71ee60c2cf32', 'spanish'),
  ('94f342e8-16e2-405e-adfb-71ee60c2cf32', 'water'),
  ('961b015b-a2cc-4f16-bbd9-4c60bc31b5e5', 'artist-shimshai'),
  ('961b015b-a2cc-4f16-bbd9-4c60bc31b5e5', 'english'),
  ('961b015b-a2cc-4f16-bbd9-4c60bc31b5e5', 'gratitude'),
  ('961b015b-a2cc-4f16-bbd9-4c60bc31b5e5', 'sun'),
  ('96d470ee-e214-4418-a27e-e91fef3d44f7', 'artist-santo-daime'),
  ('96d470ee-e214-4418-a27e-e91fef3d44f7', 'plegarias'),
  ('96d470ee-e214-4418-a27e-e91fef3d44f7', 'portuguese'),
  ('96d470ee-e214-4418-a27e-e91fef3d44f7', 'santo-daime'),
  ('98169665-e928-49ef-8d6f-8e276ec9f8bd', 'artist-traditional-camino-rojo'),
  ('98169665-e928-49ef-8d6f-8e276ec9f8bd', 'protection'),
  ('98169665-e928-49ef-8d6f-8e276ec9f8bd', 'russian'),
  ('982410b8-559b-4b19-b227-5240d4323521', 'air'),
  ('982410b8-559b-4b19-b227-5240d4323521', 'artist-nina'),
  ('982410b8-559b-4b19-b227-5240d4323521', 'bird'),
  ('982410b8-559b-4b19-b227-5240d4323521', 'traditional'),
  ('98272934-4a12-47b7-b03f-d8d43ad53315', 'huni-kuin'),
  ('98272934-4a12-47b7-b03f-d8d43ad53315', 'vocalization'),
  ('98df05ac-4ab3-49d8-a77d-3ecbd538d8ca', 'artist-alain-merens'),
  ('98df05ac-4ab3-49d8-a77d-3ecbd538d8ca', 'belarusian'),
  ('98df05ac-4ab3-49d8-a77d-3ecbd538d8ca', 'croatian'),
  ('98df05ac-4ab3-49d8-a77d-3ecbd538d8ca', 'santo-daime'),
  ('98df1329-c226-4010-bd74-37c3cba5ba31', 'artist-diego-palma'),
  ('98df1329-c226-4010-bd74-37c3cba5ba31', 'bird'),
  ('98df1329-c226-4010-bd74-37c3cba5ba31', 'rape'),
  ('98df1329-c226-4010-bd74-37c3cba5ba31', 'tobacco'),
  ('9aa1616d-94f3-4a95-b2f7-e265f4a90f3d', 'artist-santo-daime'),
  ('9aa1616d-94f3-4a95-b2f7-e265f4a90f3d', 'portuguese'),
  ('9aa1616d-94f3-4a95-b2f7-e265f4a90f3d', 'quechua-kichwa'),
  ('9aa1616d-94f3-4a95-b2f7-e265f4a90f3d', 'traditional'),
  ('9d9acae7-8085-4e9a-9a6d-8fd710c2682c', 'artist-nico-perez'),
  ('9d9acae7-8085-4e9a-9a6d-8fd710c2682c', 'belarusian'),
  ('9d9acae7-8085-4e9a-9a6d-8fd710c2682c', 'moon'),
  ('9ef90859-92b7-4e09-bed4-40426528594c', 'artist-dario-hampi-pakari'),
  ('9ef90859-92b7-4e09-bed4-40426528594c', 'artist-traditional'),
  ('9ef90859-92b7-4e09-bed4-40426528594c', 'artist-traditional-camino-rojo'),
  ('9ef90859-92b7-4e09-bed4-40426528594c', 'nahuatl'),
  ('9ef90859-92b7-4e09-bed4-40426528594c', 'portuguese'),
  ('9ef90859-92b7-4e09-bed4-40426528594c', 'tobacco'),
  ('9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'animales'),
  ('9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'artist-danit'),
  ('9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'artist-nico-perez'),
  ('9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'artist-traditional-umbanda'),
  ('9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'nahuatl'),
  ('9fe5ef70-b576-4bfe-96f6-15697293f2d7', 'protection'),
  ('a0fc41a0-2d7e-4e34-a0e6-4e60e0f1ca24', 'lithuanian'),
  ('a0fc41a0-2d7e-4e34-a0e6-4e60e0f1ca24', 'russian'),
  ('a0fc41a0-2d7e-4e34-a0e6-4e60e0f1ca24', 'vocalization'),
  ('a2ef867e-66c9-4fb0-a865-aee10a44fb97', 'artist-peia'),
  ('a2ef867e-66c9-4fb0-a865-aee10a44fb97', 'huni-kuin'),
  ('a2ef867e-66c9-4fb0-a865-aee10a44fb97', 'italian'),
  ('a2ef867e-66c9-4fb0-a865-aee10a44fb97', 'russian'),
  ('a52bba73-48ad-4ac8-a913-2a95d6187c45', 'love-heart'),
  ('a52bba73-48ad-4ac8-a913-2a95d6187c45', 'sacred-pipe'),
  ('a52bba73-48ad-4ac8-a913-2a95d6187c45', 'tobacco'),
  ('a52bba73-48ad-4ac8-a913-2a95d6187c45', 'women'),
  ('a7d23501-363b-4d87-8a46-cef2353c1cc0', 'artist-shimshai'),
  ('a7d23501-363b-4d87-8a46-cef2353c1cc0', 'earth'),
  ('a7d23501-363b-4d87-8a46-cef2353c1cc0', 'english'),
  ('a7d23501-363b-4d87-8a46-cef2353c1cc0', 'love-heart'),
  ('a7d9bd5f-7842-4d6b-a7fc-ba24e89c98a4', 'artist-traditional-camino-rojo'),
  ('a7d9bd5f-7842-4d6b-a7fc-ba24e89c98a4', 'lakota'),
  ('a7d9bd5f-7842-4d6b-a7fc-ba24e89c98a4', 'plantas'),
  ('a898604a-eddd-4957-84cb-9678d68d9886', 'artist-shimshai'),
  ('a898604a-eddd-4957-84cb-9678d68d9886', 'ayahuasca'),
  ('a898604a-eddd-4957-84cb-9678d68d9886', 'love-heart'),
  ('a898604a-eddd-4957-84cb-9678d68d9886', 'plegarias'),
  ('a92dd0c0-9985-4862-99f4-e65ab625ca2a', 'artist-cari-el'),
  ('a92dd0c0-9985-4862-99f4-e65ab625ca2a', 'russian'),
  ('abe5358d-77a8-4c50-9855-5d8142ef66a8', 'artist-ayla-nereo'),
  ('abe5358d-77a8-4c50-9855-5d8142ef66a8', 'lithuanian'),
  ('abe5358d-77a8-4c50-9855-5d8142ef66a8', 'plantas'),
  ('abe5358d-77a8-4c50-9855-5d8142ef66a8', 'spanish'),
  ('ae4abbb5-7095-4c45-8cd7-0ff28b34f741', 'air'),
  ('ae4abbb5-7095-4c45-8cd7-0ff28b34f741', 'artist-nico-perez'),
  ('ae4abbb5-7095-4c45-8cd7-0ff28b34f741', 'plegarias'),
  ('ae4abbb5-7095-4c45-8cd7-0ff28b34f741', 'san-pedro'),
  ('ae4abbb5-7095-4c45-8cd7-0ff28b34f741', 'sun'),
  ('af23ca2a-7901-4e69-9992-26f84badd072', 'artist-nina'),
  ('af23ca2a-7901-4e69-9992-26f84badd072', 'rape'),
  ('af23ca2a-7901-4e69-9992-26f84badd072', 'sun'),
  ('af23ca2a-7901-4e69-9992-26f84badd072', 'traditional'),
  ('b069a5fa-5d2f-4957-b6be-42364c2ad770', 'artist-nico-perez'),
  ('b069a5fa-5d2f-4957-b6be-42364c2ad770', 'lakota'),
  ('b069a5fa-5d2f-4957-b6be-42364c2ad770', 'plegarias'),
  ('b069a5fa-5d2f-4957-b6be-42364c2ad770', 'san-pedro'),
  ('b069a5fa-5d2f-4957-b6be-42364c2ad770', 'santo-daime'),
  ('b1062ee2-1f2b-44d5-9ea4-3fd790f78613', 'artist-traditional-umbanda'),
  ('b1062ee2-1f2b-44d5-9ea4-3fd790f78613', 'earth'),
  ('b1062ee2-1f2b-44d5-9ea4-3fd790f78613', 'german'),
  ('b1062ee2-1f2b-44d5-9ea4-3fd790f78613', 'rape'),
  ('b22cbdfd-c1e9-4206-8348-644c8689d6ef', 'artist-ayla-nereo')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('b22cbdfd-c1e9-4206-8348-644c8689d6ef', 'artist-santo-daime'),
  ('b22cbdfd-c1e9-4206-8348-644c8689d6ef', 'love-heart'),
  ('b22cbdfd-c1e9-4206-8348-644c8689d6ef', 'opening-closing'),
  ('b22cbdfd-c1e9-4206-8348-644c8689d6ef', 'plantas'),
  ('b282e6b9-682a-42e0-97e5-9e5f45693e9f', 'artist-alonso-del-rio'),
  ('b282e6b9-682a-42e0-97e5-9e5f45693e9f', 'russian'),
  ('b282e6b9-682a-42e0-97e5-9e5f45693e9f', 'santa-maria'),
  ('b3635466-d73e-421d-9709-02fefdf4a89d', 'air'),
  ('b3635466-d73e-421d-9709-02fefdf4a89d', 'artist-curawaka'),
  ('b3635466-d73e-421d-9709-02fefdf4a89d', 'mountain'),
  ('b3635466-d73e-421d-9709-02fefdf4a89d', 'sacred-pipe'),
  ('b3635466-d73e-421d-9709-02fefdf4a89d', 'spanish'),
  ('b46ce544-b330-4ff3-9d7b-0b841ca80428', 'artist-peia'),
  ('b46ce544-b330-4ff3-9d7b-0b841ca80428', 'love-heart'),
  ('b46ce544-b330-4ff3-9d7b-0b841ca80428', 'opening-closing'),
  ('b51968a4-9eb4-425f-b781-8d0bf5dd7045', 'artist-cari-el'),
  ('b51968a4-9eb4-425f-b781-8d0bf5dd7045', 'artist-peia'),
  ('b5dbc25c-cdb7-4053-9d35-4193a1db61a5', 'artist-alonso-del-rio'),
  ('b5dbc25c-cdb7-4053-9d35-4193a1db61a5', 'huni-kuin'),
  ('b5dbc25c-cdb7-4053-9d35-4193a1db61a5', 'mountain'),
  ('b5dbc25c-cdb7-4053-9d35-4193a1db61a5', 'opening-closing'),
  ('b7179f7f-4da4-41f4-80cc-5589bf9e61e1', 'artist-alonso-del-rio'),
  ('b9524c3c-3663-434c-9365-d629440e6b4d', 'artist-nico-perez'),
  ('b9524c3c-3663-434c-9365-d629440e6b4d', 'huni-kuin'),
  ('b9524c3c-3663-434c-9365-d629440e6b4d', 'san-pedro'),
  ('b9524c3c-3663-434c-9365-d629440e6b4d', 'santo-daime'),
  ('b9524c3c-3663-434c-9365-d629440e6b4d', 'selva'),
  ('bc44fcd0-ae00-4162-9441-51f2f4db097e', 'artist-nico-perez'),
  ('bc44fcd0-ae00-4162-9441-51f2f4db097e', 'fire'),
  ('bc44fcd0-ae00-4162-9441-51f2f4db097e', 'traditional'),
  ('befe5b19-b7e2-4f29-ba0e-2841084b85b1', 'artist-danit'),
  ('befe5b19-b7e2-4f29-ba0e-2841084b85b1', 'gratitude'),
  ('befe5b19-b7e2-4f29-ba0e-2841084b85b1', 'rape'),
  ('befe5b19-b7e2-4f29-ba0e-2841084b85b1', 'spanish'),
  ('befe5b19-b7e2-4f29-ba0e-2841084b85b1', 'tobacco'),
  ('c053bf99-e35c-433c-a414-ed385f120924', 'artist-curawaka'),
  ('c053bf99-e35c-433c-a414-ed385f120924', 'lakota'),
  ('c053bf99-e35c-433c-a414-ed385f120924', 'moon'),
  ('c053bf99-e35c-433c-a414-ed385f120924', 'rape'),
  ('c0aa409b-a436-40ed-b7b2-e224388ba964', 'artist-ayla-schafer'),
  ('c0aa409b-a436-40ed-b7b2-e224388ba964', 'bird'),
  ('c0aa409b-a436-40ed-b7b2-e224388ba964', 'lithuanian'),
  ('c0aa409b-a436-40ed-b7b2-e224388ba964', 'tobacco'),
  ('c0aa409b-a436-40ed-b7b2-e224388ba964', 'umbanda'),
  ('c1567e35-fd4b-406f-9fdb-ff2ccae9c4c6', 'artist-danit'),
  ('c1567e35-fd4b-406f-9fdb-ff2ccae9c4c6', 'fire'),
  ('c1567e35-fd4b-406f-9fdb-ff2ccae9c4c6', 'plantas'),
  ('c170aa8a-5341-4adf-8c8d-d6e78bcb8fc0', 'artist-ayla-schafer'),
  ('c170aa8a-5341-4adf-8c8d-d6e78bcb8fc0', 'artist-diego-palma'),
  ('c170aa8a-5341-4adf-8c8d-d6e78bcb8fc0', 'bird'),
  ('c170aa8a-5341-4adf-8c8d-d6e78bcb8fc0', 'fire'),
  ('c170aa8a-5341-4adf-8c8d-d6e78bcb8fc0', 'rape'),
  ('c25b9ccc-56ff-488d-9cc3-f31931dd5cda', 'artist-peia'),
  ('c25b9ccc-56ff-488d-9cc3-f31931dd5cda', 'belarusian'),
  ('c25b9ccc-56ff-488d-9cc3-f31931dd5cda', 'sacred-pipe'),
  ('c25b9ccc-56ff-488d-9cc3-f31931dd5cda', 'umbanda'),
  ('c6e7894b-bac1-4c28-9ee3-519c14e933c9', 'quechua-kichwa'),
  ('c6e7894b-bac1-4c28-9ee3-519c14e933c9', 'temazcal'),
  ('c6e7894b-bac1-4c28-9ee3-519c14e933c9', 'traditional'),
  ('c6f2b7e7-51c7-47d7-ab2c-6e1ccf9ffaf5', 'artist-xavier-rudd'),
  ('c6f2b7e7-51c7-47d7-ab2c-6e1ccf9ffaf5', 'bird'),
  ('c6f2b7e7-51c7-47d7-ab2c-6e1ccf9ffaf5', 'english'),
  ('c6f2b7e7-51c7-47d7-ab2c-6e1ccf9ffaf5', 'moon'),
  ('c7bc0132-0f14-44de-ab23-24d80c12bcee', 'artist-traditional-camino-rojo'),
  ('c7bc0132-0f14-44de-ab23-24d80c12bcee', 'healing-limpieza'),
  ('c7bc0132-0f14-44de-ab23-24d80c12bcee', 'love-heart'),
  ('c7bc0132-0f14-44de-ab23-24d80c12bcee', 'moon'),
  ('c7bc0132-0f14-44de-ab23-24d80c12bcee', 'sun'),
  ('c8a96aff-3aa7-466c-a461-f1f2e7912357', 'animales'),
  ('c8a96aff-3aa7-466c-a461-f1f2e7912357', 'ayahuasca'),
  ('c8a96aff-3aa7-466c-a461-f1f2e7912357', 'italian'),
  ('c8a96aff-3aa7-466c-a461-f1f2e7912357', 'rape'),
  ('ca4fd6a8-0b16-4751-aaa7-9103171ea66d', 'artist-diego-palma'),
  ('ca4fd6a8-0b16-4751-aaa7-9103171ea66d', 'plegarias'),
  ('ca4fd6a8-0b16-4751-aaa7-9103171ea66d', 'spanish'),
  ('ca4fd6a8-0b16-4751-aaa7-9103171ea66d', 'tobacco'),
  ('cd527dee-54d7-44bc-a5a4-6073b784a9f0', 'russian'),
  ('cd527dee-54d7-44bc-a5a4-6073b784a9f0', 'santa-maria'),
  ('ce26bde3-5c92-4cff-9ae2-a0477fdc8207', 'air'),
  ('ce26bde3-5c92-4cff-9ae2-a0477fdc8207', 'gratitude'),
  ('ce26bde3-5c92-4cff-9ae2-a0477fdc8207', 'temazcal'),
  ('d11719c3-bcec-4937-9687-beed71bc7360', 'rape'),
  ('d2474ed2-c675-40da-a8cb-f9a9fdac4d5b', 'artist-fiona-helmer'),
  ('d2474ed2-c675-40da-a8cb-f9a9fdac4d5b', 'german'),
  ('d2474ed2-c675-40da-a8cb-f9a9fdac4d5b', 'moon'),
  ('d2474ed2-c675-40da-a8cb-f9a9fdac4d5b', 'opening-closing'),
  ('d2474ed2-c675-40da-a8cb-f9a9fdac4d5b', 'protection'),
  ('d24de494-9b00-4d2b-96bf-e98e7e61c1e2', 'healing-limpieza'),
  ('d28539e3-3e25-4235-9240-e656673f1310', 'artist-cari-el'),
  ('d28539e3-3e25-4235-9240-e656673f1310', 'gratitude'),
  ('d28539e3-3e25-4235-9240-e656673f1310', 'moon'),
  ('d28539e3-3e25-4235-9240-e656673f1310', 'san-pedro'),
  ('d28539e3-3e25-4235-9240-e656673f1310', 'santo-daime'),
  ('d2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'air'),
  ('d2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'artist-santo-daime'),
  ('d2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'artist-traditional-camino-rojo'),
  ('d2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'huni-kuin'),
  ('d2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'lithuanian'),
  ('d2e61caf-e27e-4f1c-be3c-281c8d65e27b', 'vocalization'),
  ('d34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'artist-alain-merens')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('d34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'artist-danit'),
  ('d34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'artist-traditional-camino-rojo'),
  ('d34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'gratitude'),
  ('d34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'opening-closing'),
  ('d34da6b1-cc5c-494c-9bc0-228d9c353cd3', 'portuguese'),
  ('d90f02a5-6bde-4b4b-92ff-de4801465487', 'artist-fiona-helmer'),
  ('d90f02a5-6bde-4b4b-92ff-de4801465487', 'artist-traditional'),
  ('d90f02a5-6bde-4b4b-92ff-de4801465487', 'croatian'),
  ('d90f02a5-6bde-4b4b-92ff-de4801465487', 'fire'),
  ('d90f02a5-6bde-4b4b-92ff-de4801465487', 'santa-maria'),
  ('dad6ff42-d9d4-4a55-a156-2c52ec691448', 'artist-cari-el'),
  ('dad6ff42-d9d4-4a55-a156-2c52ec691448', 'artist-nico-perez'),
  ('dad6ff42-d9d4-4a55-a156-2c52ec691448', 'artist-peia'),
  ('dad6ff42-d9d4-4a55-a156-2c52ec691448', 'healing-limpieza'),
  ('dad6ff42-d9d4-4a55-a156-2c52ec691448', 'temazcal'),
  ('daf4434d-db15-435a-a956-cea38a3d5e09', 'artist-shimshai'),
  ('daf4434d-db15-435a-a956-cea38a3d5e09', 'earth'),
  ('daf4434d-db15-435a-a956-cea38a3d5e09', 'santa-maria'),
  ('daf4434d-db15-435a-a956-cea38a3d5e09', 'spanish'),
  ('daf4434d-db15-435a-a956-cea38a3d5e09', 'traditional'),
  ('db901cae-85f9-4706-b420-bb25c77af5fe', 'portuguese'),
  ('db901cae-85f9-4706-b420-bb25c77af5fe', 'santa-maria'),
  ('db901cae-85f9-4706-b420-bb25c77af5fe', 'water'),
  ('ddb42e4a-4f13-4b9d-8162-9e83cccc5176', 'air'),
  ('ddb42e4a-4f13-4b9d-8162-9e83cccc5176', 'artist-danit'),
  ('ddb42e4a-4f13-4b9d-8162-9e83cccc5176', 'sacred-pipe'),
  ('ddb42e4a-4f13-4b9d-8162-9e83cccc5176', 'santo-daime'),
  ('ddfc5a12-f96f-4b50-99d0-026b98d36458', 'artist-herbert-quinteros'),
  ('ddfc5a12-f96f-4b50-99d0-026b98d36458', 'nahuatl'),
  ('ddfc5a12-f96f-4b50-99d0-026b98d36458', 'rape'),
  ('ddfc5a12-f96f-4b50-99d0-026b98d36458', 'san-pedro'),
  ('dfe65222-bee7-4c40-8b3c-31b9ba2e8468', 'artist-fiona-helmer'),
  ('e0939b97-6440-4b89-abf7-345ffbdfda63', 'artist-alonso-del-rio'),
  ('e0939b97-6440-4b89-abf7-345ffbdfda63', 'artist-traditional'),
  ('e0939b97-6440-4b89-abf7-345ffbdfda63', 'love-heart'),
  ('e0939b97-6440-4b89-abf7-345ffbdfda63', 'rape'),
  ('e0939b97-6440-4b89-abf7-345ffbdfda63', 'water'),
  ('e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'artist-danit'),
  ('e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'artist-herbert-quinteros'),
  ('e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'plegarias'),
  ('e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'san-pedro'),
  ('e0a735ad-18da-4b74-857d-63a8b4dc3a4e', 'spanish'),
  ('e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'artist-nina'),
  ('e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'artist-xavier-rudd'),
  ('e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'huni-kuin'),
  ('e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'opening-closing'),
  ('e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'portuguese'),
  ('e1a2fb16-e4c6-4894-bb7d-d2eaa097169a', 'umbanda'),
  ('e1bea378-8e22-4f4e-9c40-04fb09607499', 'artist-danit'),
  ('e1bea378-8e22-4f4e-9c40-04fb09607499', 'fire'),
  ('e1bea378-8e22-4f4e-9c40-04fb09607499', 'santo-daime'),
  ('e1bea378-8e22-4f4e-9c40-04fb09607499', 'umbanda'),
  ('e2114e15-ef7f-4fa3-9baf-f20aa654a49b', 'artist-cari-el'),
  ('e2114e15-ef7f-4fa3-9baf-f20aa654a49b', 'healing-limpieza'),
  ('e2114e15-ef7f-4fa3-9baf-f20aa654a49b', 'lithuanian'),
  ('e2114e15-ef7f-4fa3-9baf-f20aa654a49b', 'selva'),
  ('e2114e15-ef7f-4fa3-9baf-f20aa654a49b', 'spanish'),
  ('e39ee266-dd7b-40cf-994f-b81567435782', 'artist-traditional-nahuatl'),
  ('e39ee266-dd7b-40cf-994f-b81567435782', 'earth'),
  ('e39ee266-dd7b-40cf-994f-b81567435782', 'nahuatl'),
  ('e39ee266-dd7b-40cf-994f-b81567435782', 'women'),
  ('e5add47b-cad6-4115-9405-6e41ebc7ffc5', 'artist-peia'),
  ('e5add47b-cad6-4115-9405-6e41ebc7ffc5', 'gratitude'),
  ('e5add47b-cad6-4115-9405-6e41ebc7ffc5', 'portuguese'),
  ('ec1ab0b8-430d-4643-b4d5-1d15fae69ecd', 'artist-traditional-umbanda'),
  ('ec1ab0b8-430d-4643-b4d5-1d15fae69ecd', 'selva'),
  ('ec1ab0b8-430d-4643-b4d5-1d15fae69ecd', 'sun'),
  ('ec4bfebd-89f3-49a6-a4a0-402d5458a1a8', 'artist-traditional'),
  ('ec4bfebd-89f3-49a6-a4a0-402d5458a1a8', 'plegarias'),
  ('ec4bfebd-89f3-49a6-a4a0-402d5458a1a8', 'santa-maria'),
  ('ec4bfebd-89f3-49a6-a4a0-402d5458a1a8', 'sun'),
  ('eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'artist-curawaka'),
  ('eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'english'),
  ('eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'lakota'),
  ('eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'nahuatl'),
  ('eda85f52-c288-4fd8-bed0-a419fc04cdcf', 'water'),
  ('edbc41ad-c224-4e5e-9ef7-baf92892807b', 'artist-diego-palma'),
  ('edbc41ad-c224-4e5e-9ef7-baf92892807b', 'huni-kuin'),
  ('edbc41ad-c224-4e5e-9ef7-baf92892807b', 'plantas'),
  ('edf7b1ca-56d0-4846-9d54-d43c524b13ff', 'air'),
  ('edf7b1ca-56d0-4846-9d54-d43c524b13ff', 'artist-alonso-del-rio'),
  ('edf7b1ca-56d0-4846-9d54-d43c524b13ff', 'artist-cari-el'),
  ('ee4b6195-67bc-454e-a222-a708607b1cdc', 'artist-fiona-helmer'),
  ('ee4b6195-67bc-454e-a222-a708607b1cdc', 'plegarias'),
  ('eee40d80-0280-4c5f-8f3f-c1e6a5b6adb6', 'artist-ayla-nereo'),
  ('eee40d80-0280-4c5f-8f3f-c1e6a5b6adb6', 'italian'),
  ('eee40d80-0280-4c5f-8f3f-c1e6a5b6adb6', 'lithuanian'),
  ('eee40d80-0280-4c5f-8f3f-c1e6a5b6adb6', 'portuguese'),
  ('ef098080-a7fc-4e6e-a5d8-afa318cd45c0', 'italian'),
  ('ef098080-a7fc-4e6e-a5d8-afa318cd45c0', 'protection'),
  ('ef098080-a7fc-4e6e-a5d8-afa318cd45c0', 'water'),
  ('ef787c4f-0e41-4d00-9d9f-d47a37e8d24c', 'artist-dario-hampi-pakari'),
  ('ef787c4f-0e41-4d00-9d9f-d47a37e8d24c', 'opening-closing'),
  ('ef787c4f-0e41-4d00-9d9f-d47a37e8d24c', 'rape'),
  ('ef787c4f-0e41-4d00-9d9f-d47a37e8d24c', 'russian'),
  ('efea1e63-2778-400e-8827-8463e864ea20', 'gratitude'),
  ('efea1e63-2778-400e-8827-8463e864ea20', 'lithuanian'),
  ('efea1e63-2778-400e-8827-8463e864ea20', 'umbanda'),
  ('f234653d-22e8-46c4-a3b7-4d27e02be996', 'artist-traditional'),
  ('f234653d-22e8-46c4-a3b7-4d27e02be996', 'portuguese')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;
INSERT INTO public.song_category_map (song_id, category_id)
SELECT v.song_id::uuid, c.id FROM (VALUES
  ('f234653d-22e8-46c4-a3b7-4d27e02be996', 'santa-maria'),
  ('f28a79a0-024d-4b3b-97d5-ceda0ff755fa', 'artist-herbert-quinteros'),
  ('f28a79a0-024d-4b3b-97d5-ceda0ff755fa', 'lakota'),
  ('f28a79a0-024d-4b3b-97d5-ceda0ff755fa', 'plegarias'),
  ('f3d4b925-a56d-48b2-a34a-44d0d0cefc35', 'artist-cari-el'),
  ('f3d4b925-a56d-48b2-a34a-44d0d0cefc35', 'croatian'),
  ('f3d4b925-a56d-48b2-a34a-44d0d0cefc35', 'german'),
  ('f3d4b925-a56d-48b2-a34a-44d0d0cefc35', 'gratitude'),
  ('f3d4b925-a56d-48b2-a34a-44d0d0cefc35', 'nahuatl'),
  ('f40cbf92-e992-4ee0-a830-8461fd3e6a2d', 'artist-herbert-quinteros'),
  ('f40cbf92-e992-4ee0-a830-8461fd3e6a2d', 'english'),
  ('f40cbf92-e992-4ee0-a830-8461fd3e6a2d', 'portuguese'),
  ('f40cbf92-e992-4ee0-a830-8461fd3e6a2d', 'santo-daime'),
  ('f40cbf92-e992-4ee0-a830-8461fd3e6a2d', 'spanish'),
  ('f4cb6544-6f52-4707-8924-67549a215dec', 'artist-alonso-del-rio'),
  ('f4cb6544-6f52-4707-8924-67549a215dec', 'peyote'),
  ('f4cb6544-6f52-4707-8924-67549a215dec', 'selva'),
  ('f4cb6544-6f52-4707-8924-67549a215dec', 'women'),
  ('f4cfe115-4d69-4a46-bea8-4c1f91783ed5', 'artist-traditional-camino-rojo'),
  ('f4cfe115-4d69-4a46-bea8-4c1f91783ed5', 'earth'),
  ('f4cfe115-4d69-4a46-bea8-4c1f91783ed5', 'german'),
  ('f4cfe115-4d69-4a46-bea8-4c1f91783ed5', 'healing-limpieza'),
  ('f634d1bd-e4b3-4ff7-a04f-d5850db31659', 'animales'),
  ('f634d1bd-e4b3-4ff7-a04f-d5850db31659', 'artist-nico-perez'),
  ('f634d1bd-e4b3-4ff7-a04f-d5850db31659', 'fire'),
  ('f634d1bd-e4b3-4ff7-a04f-d5850db31659', 'lithuanian'),
  ('f643294a-e695-4b6b-b43a-2489986339b3', 'artist-xavier-rudd'),
  ('f643294a-e695-4b6b-b43a-2489986339b3', 'lithuanian'),
  ('f643294a-e695-4b6b-b43a-2489986339b3', 'plegarias'),
  ('f643294a-e695-4b6b-b43a-2489986339b3', 'temazcal'),
  ('f64ecf2f-30ad-4b94-b52d-e76aab3fcf62', 'artist-diego-palma'),
  ('f64ecf2f-30ad-4b94-b52d-e76aab3fcf62', 'ayahuasca'),
  ('f64ecf2f-30ad-4b94-b52d-e76aab3fcf62', 'gratitude'),
  ('f64ecf2f-30ad-4b94-b52d-e76aab3fcf62', 'portuguese'),
  ('f64ecf2f-30ad-4b94-b52d-e76aab3fcf62', 'quechua-kichwa'),
  ('f8274be9-9cfd-4408-aa7e-53b7023c29dd', 'artist-traditional-umbanda'),
  ('f8274be9-9cfd-4408-aa7e-53b7023c29dd', 'healing-limpieza'),
  ('f8274be9-9cfd-4408-aa7e-53b7023c29dd', 'traditional'),
  ('f8274be9-9cfd-4408-aa7e-53b7023c29dd', 'water'),
  ('f8fd511e-4ec6-44e3-b83a-9a781293403e', 'artist-alain-merens'),
  ('f8fd511e-4ec6-44e3-b83a-9a781293403e', 'artist-herbert-quinteros'),
  ('f8fd511e-4ec6-44e3-b83a-9a781293403e', 'lakota'),
  ('f8fd511e-4ec6-44e3-b83a-9a781293403e', 'nahuatl'),
  ('f8fd511e-4ec6-44e3-b83a-9a781293403e', 'selva'),
  ('f92dba1f-2038-4fc7-b840-2e4df2e5d8c6', 'artist-traditional-umbanda'),
  ('f92dba1f-2038-4fc7-b840-2e4df2e5d8c6', 'love-heart'),
  ('f92dba1f-2038-4fc7-b840-2e4df2e5d8c6', 'san-pedro'),
  ('f92dba1f-2038-4fc7-b840-2e4df2e5d8c6', 'tobacco'),
  ('f973c103-7efd-468e-9302-75538220c346', 'artist-alonso-del-rio'),
  ('f973c103-7efd-468e-9302-75538220c346', 'plantas'),
  ('f973c103-7efd-468e-9302-75538220c346', 'russian'),
  ('fb13c964-d182-44f8-b21a-34c917daca73', 'air'),
  ('fb13c964-d182-44f8-b21a-34c917daca73', 'artist-cari-el'),
  ('fb13c964-d182-44f8-b21a-34c917daca73', 'german'),
  ('fb70ffb8-9e2b-4143-acee-ee85e56c10a8', 'artist-shimshai'),
  ('fb70ffb8-9e2b-4143-acee-ee85e56c10a8', 'earth'),
  ('fb70ffb8-9e2b-4143-acee-ee85e56c10a8', 'italian'),
  ('fb70ffb8-9e2b-4143-acee-ee85e56c10a8', 'santo-daime'),
  ('fcd826fa-bee1-4632-a327-9db8884fd78c', 'artist-ayla-nereo'),
  ('fcd826fa-bee1-4632-a327-9db8884fd78c', 'italian'),
  ('fcd826fa-bee1-4632-a327-9db8884fd78c', 'plantas'),
  ('fcd826fa-bee1-4632-a327-9db8884fd78c', 'portuguese'),
  ('fcd826fa-bee1-4632-a327-9db8884fd78c', 'santo-daime'),
  ('fd0ef106-068b-4d00-8f25-4b36d138b00b', 'artist-curawaka'),
  ('fd0ef106-068b-4d00-8f25-4b36d138b00b', 'vocalization'),
  ('fd0ef106-068b-4d00-8f25-4b36d138b00b', 'water'),
  ('fd7deacd-7a66-4a75-a7b2-96ee95235649', 'artist-nina'),
  ('fd7deacd-7a66-4a75-a7b2-96ee95235649', 'mountain'),
  ('fd7deacd-7a66-4a75-a7b2-96ee95235649', 'sacred-pipe'),
  ('fd7deacd-7a66-4a75-a7b2-96ee95235649', 'san-pedro'),
  ('fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'artist-alonso-del-rio'),
  ('fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'ayahuasca'),
  ('fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'icaros'),
  ('fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'portuguese'),
  ('fe39ac14-1a84-49cc-8471-1e1c9a79d0e4', 'women'),
  ('fe948d62-af05-4004-b1c3-15e1898c93a2', 'artist-alain-merens'),
  ('fe948d62-af05-4004-b1c3-15e1898c93a2', 'lithuanian'),
  ('fe948d62-af05-4004-b1c3-15e1898c93a2', 'temazcal')
) AS v(song_id, slug) JOIN public.categories c ON c.slug = v.slug
ON CONFLICT DO NOTHING;

-- Playlists (10)
INSERT INTO public.playlists (id, owner_id, title, description, is_public, created_at) VALUES
  ('aaaaaaaa-0002-4000-a000-000000000002', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin Fire Circle', 'Public playlist curated by the admin.', true, now() - interval '1080300 seconds'),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Fire Songs', 'A collection of songs for the sacred fire circle.', true, now() - interval '2033909 seconds'),
  ('aaaaaaaa-0007-4000-a000-000000000007', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'Gatekeeper Circle', 'Curated by the gatekeeper.', true, now() - interval '577183 seconds'),
  ('15fc920e-5dc3-44e3-beca-d4f108403cb1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'My Favorites', 'Songs I love', false, now() - interval '0 seconds'),
  ('8b8a2897-564c-41b2-ba8b-d2523134265b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'My Favorites', 'Songs I love', false, now() - interval '0 seconds'),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'My Favorites', 'Songs I love', false, now() - interval '0 seconds'),
  ('aaaaaaaa-0003-4000-a000-000000000003', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'My Healing Practice', 'Private practice list.', false, now() - interval '148056 seconds'),
  ('aaaaaaaa-0004-4000-a000-000000000004', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'New Moon Ceremony', 'Private playlist for the next new moon.', false, now() - interval '1907922 seconds'),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Water Ceremony', 'Songs for water blessings and river ceremonies.', true, now() - interval '401158 seconds'),
  ('aaaaaaaa-0005-4000-a000-000000000005', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Work in Progress', 'Empty playlist, nothing added yet.', false, now() - interval '2285378 seconds')
ON CONFLICT (id) DO NOTHING;

-- Playlist items (58)
INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES
  ('15fc920e-5dc3-44e3-beca-d4f108403cb1', '1b9706f1-3477-4b41-b1de-2d51fd45201d', 1),
  ('15fc920e-5dc3-44e3-beca-d4f108403cb1', 'f6f888d6-4293-4e7c-b6f1-e72e4113db30', 2),
  ('15fc920e-5dc3-44e3-beca-d4f108403cb1', '4d26de23-f797-4b57-85be-43a595077056', 3),
  ('15fc920e-5dc3-44e3-beca-d4f108403cb1', '7a599544-e97f-4f4d-9379-002ef9d9ad1d', 4),
  ('15fc920e-5dc3-44e3-beca-d4f108403cb1', 'ebfd91ea-86df-47ca-8a8b-768bb49801ec', 5),
  ('8b8a2897-564c-41b2-ba8b-d2523134265b', '92b651c3-49e8-4887-a7cf-7e3198f58041', 1),
  ('8b8a2897-564c-41b2-ba8b-d2523134265b', '2eca1d2a-e6b6-489a-b053-1520cd9eedc3', 2),
  ('8b8a2897-564c-41b2-ba8b-d2523134265b', '6ea99bdb-f30d-4b69-b8da-ebd6bd6ed2a2', 3),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'f8425f7e-a285-4da1-a514-b0656f1cd5b7', 1),
  ('aaaaaaaa-0001-4000-a000-000000000001', '7458bc15-d119-42b4-88a5-a53da6a7ebf8', 2),
  ('aaaaaaaa-0001-4000-a000-000000000001', '65f7f366-a709-45a3-afec-02fb00bafd87', 3),
  ('aaaaaaaa-0001-4000-a000-000000000001', '9210f796-3283-49b3-b0af-dd4c4782a22e', 4),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'b92ef2f1-a480-4673-8938-4fb508f5a934', 5),
  ('aaaaaaaa-0001-4000-a000-000000000001', '4d26de23-f797-4b57-85be-43a595077056', 6),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'effeacf5-e580-49c4-9dcf-a591ac9cba11', 7),
  ('aaaaaaaa-0001-4000-a000-000000000001', 'd71b5032-55b2-4e04-b730-31b690790e32', 8),
  ('aaaaaaaa-0002-4000-a000-000000000002', '23264d58-c664-44c5-bbfd-b5ab5514a5ee', 1),
  ('aaaaaaaa-0002-4000-a000-000000000002', '76868668-52b4-4e0b-994e-cbf523a4e688', 2),
  ('aaaaaaaa-0002-4000-a000-000000000002', 'cf087aa3-7801-4f55-975e-08c5ec6dd957', 3),
  ('aaaaaaaa-0002-4000-a000-000000000002', '7935ae1a-1e7f-4b3e-a87b-e89593597888', 4),
  ('aaaaaaaa-0002-4000-a000-000000000002', 'cb097f6e-dfc4-4b68-96d5-5f049cba9d48', 5),
  ('aaaaaaaa-0002-4000-a000-000000000002', 'ba7d71a2-b411-49f7-ae9c-2e1b77545b62', 6),
  ('aaaaaaaa-0003-4000-a000-000000000003', '679c3788-c5db-4231-89a0-ae5ac6646b80', 1),
  ('aaaaaaaa-0003-4000-a000-000000000003', 'cf087aa3-7801-4f55-975e-08c5ec6dd957', 2),
  ('aaaaaaaa-0003-4000-a000-000000000003', '862ffd87-d59a-4b34-b9d4-ca434af525d6', 3),
  ('aaaaaaaa-0003-4000-a000-000000000003', 'f6f888d6-4293-4e7c-b6f1-e72e4113db30', 4),
  ('aaaaaaaa-0003-4000-a000-000000000003', '539ff70e-3157-475e-a643-3bffb3e3ad4f', 5),
  ('aaaaaaaa-0003-4000-a000-000000000003', '17be23e0-850e-457a-9ac0-3352f0b0209e', 6),
  ('aaaaaaaa-0003-4000-a000-000000000003', '25a70ea9-1217-43d8-a8cd-791bc0d831d7', 7),
  ('aaaaaaaa-0004-4000-a000-000000000004', '91cd05bd-e008-4d5c-a023-0085586e5a0b', 1),
  ('aaaaaaaa-0004-4000-a000-000000000004', '0892ab4f-5bfb-4ceb-8254-c38d356afb07', 2),
  ('aaaaaaaa-0004-4000-a000-000000000004', '88aa76c8-24a3-4606-9d9f-9bad6388d415', 3),
  ('aaaaaaaa-0004-4000-a000-000000000004', '3025aa64-9820-4176-8dcc-2754a32986a3', 4),
  ('aaaaaaaa-0004-4000-a000-000000000004', '3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701', 5),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'ba7d71a2-b411-49f7-ae9c-2e1b77545b62', 1),
  ('aaaaaaaa-0006-4000-a000-000000000006', '8b65424b-bbca-487c-8f9e-4fd729b05d4d', 2),
  ('aaaaaaaa-0006-4000-a000-000000000006', '76868668-52b4-4e0b-994e-cbf523a4e688', 3),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'c029a0c1-b792-4001-9c08-456f47cc0b85', 4),
  ('aaaaaaaa-0006-4000-a000-000000000006', '7935ae1a-1e7f-4b3e-a87b-e89593597888', 5),
  ('aaaaaaaa-0006-4000-a000-000000000006', '23264d58-c664-44c5-bbfd-b5ab5514a5ee', 6),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c', 7),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'cb097f6e-dfc4-4b68-96d5-5f049cba9d48', 8),
  ('aaaaaaaa-0006-4000-a000-000000000006', 'cf087aa3-7801-4f55-975e-08c5ec6dd957', 9),
  ('aaaaaaaa-0006-4000-a000-000000000006', '1b9706f1-3477-4b41-b1de-2d51fd45201d', 10),
  ('aaaaaaaa-0007-4000-a000-000000000007', 'ea370d3a-385d-412c-8bcf-ecbcc33394a4', 1),
  ('aaaaaaaa-0007-4000-a000-000000000007', '5657b833-5c89-469e-be8f-c42f688555bc', 2),
  ('aaaaaaaa-0007-4000-a000-000000000007', 'c5c28b26-259e-42b6-86bd-096ef185c9b3', 3),
  ('aaaaaaaa-0007-4000-a000-000000000007', 'cb097f6e-dfc4-4b68-96d5-5f049cba9d48', 4),
  ('aaaaaaaa-0007-4000-a000-000000000007', '1bc498f1-3bb6-4322-938f-9e1525540b8d', 5),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', '8b65424b-bbca-487c-8f9e-4fd729b05d4d', 1);
INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', 'ea370d3a-385d-412c-8bcf-ecbcc33394a4', 2),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', 'd71b5032-55b2-4e04-b730-31b690790e32', 3),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', '65f7f366-a709-45a3-afec-02fb00bafd87', 4),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', 'd6139dc1-c4cc-4223-a1c1-ccf0770d9364', 5),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', 'f75bd184-faac-4a3e-9583-83f24d1e0412', 6),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', '453e71d1-30b0-49db-b4cd-b2caa997765d', 7),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', '4176d48f-7ad5-49f2-9e62-efc9e70835fb', 8),
  ('c63227c1-4731-4ea6-a692-2dc2e756785f', 'effeacf5-e580-49c4-9dcf-a591ac9cba11', 9);

-- Private rehearsal recordings (metadata only, no files in storage) (422)
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('64c75ebf-adda-4793-9411-4fffb8c8d086', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '02429afc-c103-48d1-9255-1ef2150be4b9', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/02429afc-c103-48d1-9255-1ef2150be4b9/64c75ebf-adda-4793-9411-4fffb8c8d086.wav', 1, '1119226', 46, now() - interval '471476 seconds'),
  ('ffb20c3e-586f-40e3-99e1-9a149a383779', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '057648f6-491b-433b-9e52-9e8049886324', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/057648f6-491b-433b-9e52-9e8049886324/ffb20c3e-586f-40e3-99e1-9a149a383779.webm', 1, '3159429', 145, now() - interval '260323 seconds'),
  ('d43ab66e-0395-42bc-a645-09ec1789c551', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0892ab4f-5bfb-4ceb-8254-c38d356afb07', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0892ab4f-5bfb-4ceb-8254-c38d356afb07/d43ab66e-0395-42bc-a645-09ec1789c551.webm', 1, '2973282', 153, now() - interval '284716 seconds'),
  ('2a4927c0-3307-4f84-98f0-1b1c0da0395c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0b515922-be73-47fb-9735-49da3aa2982a', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0b515922-be73-47fb-9735-49da3aa2982a/2a4927c0-3307-4f84-98f0-1b1c0da0395c.webm', 1, '1900365', 82, now() - interval '566537 seconds'),
  ('19733a1e-3a3d-418f-9e94-b0f8ffb6c83b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0b515922-be73-47fb-9735-49da3aa2982a', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0b515922-be73-47fb-9735-49da3aa2982a/19733a1e-3a3d-418f-9e94-b0f8ffb6c83b.webm', 2, '544886', 45, now() - interval '320387 seconds'),
  ('f6e75575-0606-4098-8d05-32517cd5048a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0b515922-be73-47fb-9735-49da3aa2982a', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0b515922-be73-47fb-9735-49da3aa2982a/f6e75575-0606-4098-8d05-32517cd5048a.webm', 3, '2087911', 167, now() - interval '200208 seconds'),
  ('7e85e351-932f-4dc5-a486-7ad123a8bc18', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0c27c670-5e42-4080-bf66-145c2f5d9752', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0c27c670-5e42-4080-bf66-145c2f5d9752/7e85e351-932f-4dc5-a486-7ad123a8bc18.wav', 1, '2748956', 192, now() - interval '361398 seconds'),
  ('5467020d-323d-47a2-a2ef-1b1d5bf2f815', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0c27c670-5e42-4080-bf66-145c2f5d9752', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0c27c670-5e42-4080-bf66-145c2f5d9752/5467020d-323d-47a2-a2ef-1b1d5bf2f815.wav', 2, '2386786', 142, now() - interval '397944 seconds'),
  ('d0f08c92-0870-470e-9d6f-b2d12ce032df', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0c27c670-5e42-4080-bf66-145c2f5d9752', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0c27c670-5e42-4080-bf66-145c2f5d9752/d0f08c92-0870-470e-9d6f-b2d12ce032df.wav', 3, '1621016', 192, now() - interval '484782 seconds'),
  ('1a1bb7c2-4187-4732-9614-e1feff75234a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '0c27c670-5e42-4080-bf66-145c2f5d9752', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/0c27c670-5e42-4080-bf66-145c2f5d9752/1a1bb7c2-4187-4732-9614-e1feff75234a.wav', 4, '3379064', 192, now() - interval '233601 seconds'),
  ('329364a3-7f78-42e4-95ad-82b0a92ce028', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1101b7de-0d94-4f8f-9917-4f21d70b9d6f', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1101b7de-0d94-4f8f-9917-4f21d70b9d6f/329364a3-7f78-42e4-95ad-82b0a92ce028.webm', 1, '2308278', 83, now() - interval '42334 seconds'),
  ('757bdc93-ce0c-432a-9d2c-cd0ca5756d4b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1101b7de-0d94-4f8f-9917-4f21d70b9d6f', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/1101b7de-0d94-4f8f-9917-4f21d70b9d6f/757bdc93-ce0c-432a-9d2c-cd0ca5756d4b.webm', 2, '1405471', 168, now() - interval '181623 seconds'),
  ('6ca7ee08-945a-4f59-870e-ea835ba79d5f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '1bc498f1-3bb6-4322-938f-9e1525540b8d', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/1bc498f1-3bb6-4322-938f-9e1525540b8d/6ca7ee08-945a-4f59-870e-ea835ba79d5f.webm', 1, '509709', 95, now() - interval '66366 seconds'),
  ('43a4db8b-9577-4472-9b5e-902cf47589fa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '1bc498f1-3bb6-4322-938f-9e1525540b8d', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/1bc498f1-3bb6-4322-938f-9e1525540b8d/43a4db8b-9577-4472-9b5e-902cf47589fa.webm', 2, '2554421', 174, now() - interval '127949 seconds'),
  ('7f2be230-49b4-4cde-ae98-22ccb116bdee', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '216a9b3f-aa8c-4181-b85b-6cd175c202a3', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/216a9b3f-aa8c-4181-b85b-6cd175c202a3/7f2be230-49b4-4cde-ae98-22ccb116bdee.webm', 1, '1331715', 158, now() - interval '376290 seconds'),
  ('eb218ca3-adf3-49df-813b-c77145f794e9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '229fb4a4-64f1-454d-9885-d32ba5e11074', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/229fb4a4-64f1-454d-9885-d32ba5e11074/eb218ca3-adf3-49df-813b-c77145f794e9.webm', 1, '675186', 44, now() - interval '249372 seconds'),
  ('e00535aa-35b8-48fe-ac9b-f41e5682d2fe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '229fb4a4-64f1-454d-9885-d32ba5e11074', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/229fb4a4-64f1-454d-9885-d32ba5e11074/e00535aa-35b8-48fe-ac9b-f41e5682d2fe.webm', 2, '3575004', 113, now() - interval '379370 seconds'),
  ('61f4abcb-843b-499c-8e84-dd30375d7a73', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '229fb4a4-64f1-454d-9885-d32ba5e11074', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/229fb4a4-64f1-454d-9885-d32ba5e11074/61f4abcb-843b-499c-8e84-dd30375d7a73.webm', 3, '2300029', 57, now() - interval '555037 seconds'),
  ('74e40758-c433-4ccb-ab56-b4f7752a7f7d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '22ba2d84-d71d-4d26-a083-6496d9628b0e', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/22ba2d84-d71d-4d26-a083-6496d9628b0e/74e40758-c433-4ccb-ab56-b4f7752a7f7d.webm', 1, '1575148', 67, now() - interval '34236 seconds'),
  ('07790ea2-6b86-4773-9ea2-fc9a27a49b50', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '22ba2d84-d71d-4d26-a083-6496d9628b0e', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/22ba2d84-d71d-4d26-a083-6496d9628b0e/07790ea2-6b86-4773-9ea2-fc9a27a49b50.webm', 2, '3935402', 167, now() - interval '354007 seconds'),
  ('0a5a24a6-2d08-4955-9791-4d487bf54148', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '22ba2d84-d71d-4d26-a083-6496d9628b0e', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/22ba2d84-d71d-4d26-a083-6496d9628b0e/0a5a24a6-2d08-4955-9791-4d487bf54148.webm', 3, '997290', 107, now() - interval '442986 seconds'),
  ('73d96b54-114e-4d13-85c2-5ff730178c2e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '22ba2d84-d71d-4d26-a083-6496d9628b0e', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/22ba2d84-d71d-4d26-a083-6496d9628b0e/73d96b54-114e-4d13-85c2-5ff730178c2e.webm', 4, '1648454', 162, now() - interval '158404 seconds'),
  ('12392512-6e69-47d2-b6a5-1b644b92033b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '22ba2d84-d71d-4d26-a083-6496d9628b0e', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/22ba2d84-d71d-4d26-a083-6496d9628b0e/12392512-6e69-47d2-b6a5-1b644b92033b.webm', 5, '2253503', 29, now() - interval '516086 seconds'),
  ('d377223b-1889-4276-be09-e46a0ff64b45', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '26480d01-e578-4d30-a465-bc50679fb1fc', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/26480d01-e578-4d30-a465-bc50679fb1fc/d377223b-1889-4276-be09-e46a0ff64b45.webm', 1, '2732888', 171, now() - interval '133485 seconds'),
  ('e022522b-2675-406a-92fc-4e98954fe87b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '29136f5d-3139-491b-af5d-a3858e8efd38', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/29136f5d-3139-491b-af5d-a3858e8efd38/e022522b-2675-406a-92fc-4e98954fe87b.webm', 1, '3196296', 62, now() - interval '307289 seconds'),
  ('3426b341-623f-4267-91f4-05e458e74839', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '29136f5d-3139-491b-af5d-a3858e8efd38', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/29136f5d-3139-491b-af5d-a3858e8efd38/3426b341-623f-4267-91f4-05e458e74839.webm', 2, '3849370', 179, now() - interval '206466 seconds'),
  ('54505aac-ff5e-4e57-b500-c93804aba62d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '29136f5d-3139-491b-af5d-a3858e8efd38', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/29136f5d-3139-491b-af5d-a3858e8efd38/54505aac-ff5e-4e57-b500-c93804aba62d.webm', 3, '3534998', 39, now() - interval '429503 seconds'),
  ('424ebeec-51b8-43c8-aea3-d524ceb5ed65', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '29136f5d-3139-491b-af5d-a3858e8efd38', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/29136f5d-3139-491b-af5d-a3858e8efd38/424ebeec-51b8-43c8-aea3-d524ceb5ed65.webm', 4, '2795246', 153, now() - interval '397905 seconds'),
  ('c11296df-2711-4064-b272-8b169402a920', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '29136f5d-3139-491b-af5d-a3858e8efd38', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/29136f5d-3139-491b-af5d-a3858e8efd38/c11296df-2711-4064-b272-8b169402a920.webm', 5, '3790259', 116, now() - interval '520189 seconds'),
  ('2c71391e-c04a-4d46-a00b-d1d6f25fb7c4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '2c5e04e4-08fe-415d-850a-341adf6d5447', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/2c5e04e4-08fe-415d-850a-341adf6d5447/2c71391e-c04a-4d46-a00b-d1d6f25fb7c4.wav', 1, '3145762', 128, now() - interval '225933 seconds'),
  ('8c175b84-e818-49fa-b3a0-0659d495460c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '2c5e04e4-08fe-415d-850a-341adf6d5447', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/2c5e04e4-08fe-415d-850a-341adf6d5447/8c175b84-e818-49fa-b3a0-0659d495460c.wav', 2, '2334893', 72, now() - interval '285941 seconds'),
  ('4ec95281-5359-40f3-b511-89e5193cc94d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '2c5e04e4-08fe-415d-850a-341adf6d5447', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/2c5e04e4-08fe-415d-850a-341adf6d5447/4ec95281-5359-40f3-b511-89e5193cc94d.wav', 3, '2997949', 176, now() - interval '388373 seconds'),
  ('90cf632d-0ebf-4070-a07f-c554d3edd946', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2cc279b5-a615-43a7-83cf-c5654170714f', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2cc279b5-a615-43a7-83cf-c5654170714f/90cf632d-0ebf-4070-a07f-c554d3edd946.wav', 1, '1050819', 106, now() - interval '130864 seconds'),
  ('e5e9aa0c-1936-4755-9db3-9b57d3a9163e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2cc279b5-a615-43a7-83cf-c5654170714f', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2cc279b5-a615-43a7-83cf-c5654170714f/e5e9aa0c-1936-4755-9db3-9b57d3a9163e.wav', 2, '1157029', 173, now() - interval '318507 seconds'),
  ('e2b746d0-53af-41fa-88e3-02bcea28f724', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2cc279b5-a615-43a7-83cf-c5654170714f', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2cc279b5-a615-43a7-83cf-c5654170714f/e2b746d0-53af-41fa-88e3-02bcea28f724.wav', 3, '341552', 90, now() - interval '319882 seconds'),
  ('fb43ba70-7410-4d2c-8ea8-26f45546e3b0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2cc279b5-a615-43a7-83cf-c5654170714f', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2cc279b5-a615-43a7-83cf-c5654170714f/fb43ba70-7410-4d2c-8ea8-26f45546e3b0.wav', 4, '326769', 143, now() - interval '246872 seconds'),
  ('7f36ae49-9197-4a86-b6a8-471a7b2964b8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2eab3e24-7157-43d4-bccf-cfdce6bb43b8', 'Late Night run 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2eab3e24-7157-43d4-bccf-cfdce6bb43b8/7f36ae49-9197-4a86-b6a8-471a7b2964b8.webm', 1, '2953985', 124, now() - interval '572553 seconds'),
  ('d0470754-92a4-4cdb-a270-a242f736153e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2eab3e24-7157-43d4-bccf-cfdce6bb43b8', 'Late Night run 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2eab3e24-7157-43d4-bccf-cfdce6bb43b8/d0470754-92a4-4cdb-a270-a242f736153e.webm', 2, '1130073', 103, now() - interval '521415 seconds'),
  ('cca61209-b053-4af0-8567-6b623865bd98', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2eab3e24-7157-43d4-bccf-cfdce6bb43b8', 'Late Night run 3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2eab3e24-7157-43d4-bccf-cfdce6bb43b8/cca61209-b053-4af0-8567-6b623865bd98.webm', 3, '3408262', 107, now() - interval '476752 seconds'),
  ('bf4b11f0-4c71-407e-a9f1-b514264313f8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2eca1d2a-e6b6-489a-b053-1520cd9eedc3', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2eca1d2a-e6b6-489a-b053-1520cd9eedc3/bf4b11f0-4c71-407e-a9f1-b514264313f8.webm', 1, '3286428', 74, now() - interval '495482 seconds'),
  ('e306a259-f45e-4b0f-805e-290d747b59b1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2eca1d2a-e6b6-489a-b053-1520cd9eedc3', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2eca1d2a-e6b6-489a-b053-1520cd9eedc3/e306a259-f45e-4b0f-805e-290d747b59b1.webm', 2, '1814267', 177, now() - interval '343091 seconds'),
  ('2f5782e7-4829-4280-9699-3b445cc09705', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '2eca1d2a-e6b6-489a-b053-1520cd9eedc3', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/2eca1d2a-e6b6-489a-b053-1520cd9eedc3/2f5782e7-4829-4280-9699-3b445cc09705.webm', 3, '1111989', 41, now() - interval '543284 seconds'),
  ('b5b0565b-4d1b-4069-8ade-95a47a45f1f3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '2f423b63-8efe-4292-b959-343f3b58baec', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/2f423b63-8efe-4292-b959-343f3b58baec/b5b0565b-4d1b-4069-8ade-95a47a45f1f3.webm', 1, '809960', 62, now() - interval '241590 seconds'),
  ('211a7e88-85e6-4e61-8d1f-b5efaf0379fe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3025aa64-9820-4176-8dcc-2754a32986a3', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3025aa64-9820-4176-8dcc-2754a32986a3/211a7e88-85e6-4e61-8d1f-b5efaf0379fe.webm', 1, '3971412', 78, now() - interval '60429 seconds'),
  ('1c9106b9-39fc-49b7-b779-278b95132940', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3025aa64-9820-4176-8dcc-2754a32986a3', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3025aa64-9820-4176-8dcc-2754a32986a3/1c9106b9-39fc-49b7-b779-278b95132940.webm', 2, '684112', 91, now() - interval '539891 seconds'),
  ('e117ac58-2e24-48c4-94a9-60e3a828cdc1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3025aa64-9820-4176-8dcc-2754a32986a3', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3025aa64-9820-4176-8dcc-2754a32986a3/e117ac58-2e24-48c4-94a9-60e3a828cdc1.webm', 3, '1698521', 174, now() - interval '467379 seconds'),
  ('ab698c80-62a1-47e2-a2ce-a55aef4cf4af', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3025aa64-9820-4176-8dcc-2754a32986a3', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3025aa64-9820-4176-8dcc-2754a32986a3/ab698c80-62a1-47e2-a2ce-a55aef4cf4af.webm', 4, '2698298', 192, now() - interval '602092 seconds'),
  ('661fc973-9eae-4063-b3c9-50581f417d19', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '31720786-be60-42cb-8ece-723793e5a52e', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/31720786-be60-42cb-8ece-723793e5a52e/661fc973-9eae-4063-b3c9-50581f417d19.webm', 1, '3883321', 52, now() - interval '258543 seconds'),
  ('94ea26cd-e975-4313-9fb3-5d95cd76f2f9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '34d85eeb-b74a-4ddf-bd25-f40532b2c504', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/34d85eeb-b74a-4ddf-bd25-f40532b2c504/94ea26cd-e975-4313-9fb3-5d95cd76f2f9.webm', 1, '811401', 77, now() - interval '42850 seconds'),
  ('45d48206-36a8-46ca-8f4e-0ead10518fa0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f/45d48206-36a8-46ca-8f4e-0ead10518fa0.webm', 1, '3324262', 133, now() - interval '379391 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('18c2d079-2395-4d3c-a622-5fb684dbbfde', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f/18c2d079-2395-4d3c-a622-5fb684dbbfde.webm', 2, '379708', 69, now() - interval '451737 seconds'),
  ('3608e003-06e4-42f2-8a27-1c05104913a8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f/3608e003-06e4-42f2-8a27-1c05104913a8.webm', 3, '282722', 118, now() - interval '555753 seconds'),
  ('a744ebb2-6bd9-45c2-ba64-486106515bea', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f/a744ebb2-6bd9-45c2-ba64-486106515bea.webm', 4, '1991795', 148, now() - interval '165763 seconds'),
  ('c69507b7-8fe7-4129-90ee-1fbf9192de39', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f', 'Slow practice (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/365204f6-cb3c-4c69-b76d-6b2dbb4c3a7f/c69507b7-8fe7-4129-90ee-1fbf9192de39.webm', 5, '2801108', 159, now() - interval '33802 seconds'),
  ('e12e02f1-17b7-4519-b6be-bb9783d4f930', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '39b46226-cae6-4e1b-beb1-7f2c2d06954a', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/39b46226-cae6-4e1b-beb1-7f2c2d06954a/e12e02f1-17b7-4519-b6be-bb9783d4f930.webm', 1, '2139013', 45, now() - interval '191285 seconds'),
  ('89b5a582-6777-4988-b862-2ac3997cb50b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '39b46226-cae6-4e1b-beb1-7f2c2d06954a', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/39b46226-cae6-4e1b-beb1-7f2c2d06954a/89b5a582-6777-4988-b862-2ac3997cb50b.webm', 2, '2273680', 187, now() - interval '282394 seconds'),
  ('196799a1-82c5-45da-a834-2bcb7bbc6a71', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '39b46226-cae6-4e1b-beb1-7f2c2d06954a', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/39b46226-cae6-4e1b-beb1-7f2c2d06954a/196799a1-82c5-45da-a834-2bcb7bbc6a71.webm', 3, '3316126', 179, now() - interval '322351 seconds'),
  ('abefcb42-4695-4166-8ce3-c678b2ecb7f1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701/abefcb42-4695-4166-8ce3-c678b2ecb7f1.webm', 1, '337898', 187, now() - interval '76552 seconds'),
  ('19a45349-583a-4dcc-8aa6-b4a62d118294', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701/19a45349-583a-4dcc-8aa6-b4a62d118294.webm', 2, '3147690', 138, now() - interval '42503 seconds'),
  ('5d0284a8-f4ed-4394-9728-f6ab9a50b989', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3a7bfb40-b5eb-4c38-a1c2-ac3c8a8ed701/5d0284a8-f4ed-4394-9728-f6ab9a50b989.webm', 3, '1745302', 172, now() - interval '257807 seconds'),
  ('cf3a0655-6a79-4d4e-a556-fd72244e714e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '3ab162b9-7d96-4428-9f08-ed63d1ad5869', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/3ab162b9-7d96-4428-9f08-ed63d1ad5869/cf3a0655-6a79-4d4e-a556-fd72244e714e.webm', 1, '480757', 78, now() - interval '332467 seconds'),
  ('6b70c92c-67af-4934-8914-8b141efbe956', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '3ab162b9-7d96-4428-9f08-ed63d1ad5869', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/3ab162b9-7d96-4428-9f08-ed63d1ad5869/6b70c92c-67af-4934-8914-8b141efbe956.webm', 2, '2059821', 126, now() - interval '405625 seconds'),
  ('eceb3491-4b0a-4551-8c79-cc67ca24c835', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3b5e63e0-dc13-4ba1-bb45-0527b65c6b12', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3b5e63e0-dc13-4ba1-bb45-0527b65c6b12/eceb3491-4b0a-4551-8c79-cc67ca24c835.webm', 1, '3077540', 145, now() - interval '530918 seconds'),
  ('ab1c677a-25a3-4172-b9b8-f14fb5044f83', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3b5e63e0-dc13-4ba1-bb45-0527b65c6b12', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3b5e63e0-dc13-4ba1-bb45-0527b65c6b12/ab1c677a-25a3-4172-b9b8-f14fb5044f83.webm', 2, '3714072', 171, now() - interval '38883 seconds'),
  ('6d0ecfe3-55f1-46d7-ab4e-d6ef5d932ade', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3b5e63e0-dc13-4ba1-bb45-0527b65c6b12', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3b5e63e0-dc13-4ba1-bb45-0527b65c6b12/6d0ecfe3-55f1-46d7-ab4e-d6ef5d932ade.webm', 3, '2622172', 101, now() - interval '272711 seconds'),
  ('436fb824-6f86-4a67-a71c-ad9d7a1536ca', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3b5e63e0-dc13-4ba1-bb45-0527b65c6b12', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3b5e63e0-dc13-4ba1-bb45-0527b65c6b12/436fb824-6f86-4a67-a71c-ad9d7a1536ca.webm', 4, '407969', 153, now() - interval '142904 seconds'),
  ('5745f037-1cc5-4e6e-bb7d-323f2c3c89ef', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3b5e63e0-dc13-4ba1-bb45-0527b65c6b12', 'First Take (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3b5e63e0-dc13-4ba1-bb45-0527b65c6b12/5745f037-1cc5-4e6e-bb7d-323f2c3c89ef.webm', 5, '3903941', 193, now() - interval '92021 seconds'),
  ('10b9e6a2-c11e-4f66-a4ae-dd94457223d2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3bfcb117-eccb-4085-94c0-91a93ddbd707', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3bfcb117-eccb-4085-94c0-91a93ddbd707/10b9e6a2-c11e-4f66-a4ae-dd94457223d2.webm', 1, '1007708', 34, now() - interval '575802 seconds'),
  ('959eb0aa-97f3-4ef9-80aa-f88fadb1debc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3bfcb117-eccb-4085-94c0-91a93ddbd707', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3bfcb117-eccb-4085-94c0-91a93ddbd707/959eb0aa-97f3-4ef9-80aa-f88fadb1debc.webm', 2, '2553175', 81, now() - interval '391184 seconds'),
  ('09c0acd1-5f49-45b0-8d25-4a10dc702d38', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3bfcb117-eccb-4085-94c0-91a93ddbd707', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3bfcb117-eccb-4085-94c0-91a93ddbd707/09c0acd1-5f49-45b0-8d25-4a10dc702d38.webm', 3, '2343962', 173, now() - interval '111811 seconds'),
  ('1fe5cb01-2111-4bc4-973e-6bff3c3aa27b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '3bfcb117-eccb-4085-94c0-91a93ddbd707', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/3bfcb117-eccb-4085-94c0-91a93ddbd707/1fe5cb01-2111-4bc4-973e-6bff3c3aa27b.webm', 4, '449092', 194, now() - interval '213804 seconds'),
  ('49e450fa-0c3f-4aeb-b1c0-033f69f19d2e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3ee74532-3c38-4e1e-8e0e-ec77936c1cb9', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3ee74532-3c38-4e1e-8e0e-ec77936c1cb9/49e450fa-0c3f-4aeb-b1c0-033f69f19d2e.webm', 1, '1163035', 171, now() - interval '585778 seconds'),
  ('c88c8eee-2f31-427f-a988-fafbe27e138c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3ee74532-3c38-4e1e-8e0e-ec77936c1cb9', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3ee74532-3c38-4e1e-8e0e-ec77936c1cb9/c88c8eee-2f31-427f-a988-fafbe27e138c.webm', 2, '901614', 31, now() - interval '588407 seconds'),
  ('eb0c2f1f-4345-43d6-ae33-75fd99ac8eaf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3ee74532-3c38-4e1e-8e0e-ec77936c1cb9', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3ee74532-3c38-4e1e-8e0e-ec77936c1cb9/eb0c2f1f-4345-43d6-ae33-75fd99ac8eaf.webm', 3, '3289739', 135, now() - interval '434014 seconds'),
  ('ab21b68c-e657-4053-8ebd-4043993a7f18', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '3ee74532-3c38-4e1e-8e0e-ec77936c1cb9', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/3ee74532-3c38-4e1e-8e0e-ec77936c1cb9/ab21b68c-e657-4053-8ebd-4043993a7f18.webm', 4, '1219121', 104, now() - interval '22488 seconds'),
  ('a87fbd41-8a26-47c5-a5a6-366dbeb9a451', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '416d7b70-acd6-410b-8f66-fae7f207c0fa', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/416d7b70-acd6-410b-8f66-fae7f207c0fa/a87fbd41-8a26-47c5-a5a6-366dbeb9a451.webm', 1, '1308484', 110, now() - interval '45264 seconds'),
  ('1ce6836e-9cb7-4784-ac06-d3a713d995e4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '426e748a-ce32-4ad6-9f3d-60d5432cb217', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/426e748a-ce32-4ad6-9f3d-60d5432cb217/1ce6836e-9cb7-4784-ac06-d3a713d995e4.webm', 1, '1246840', 190, now() - interval '394365 seconds'),
  ('84c847f4-8af7-4484-ac84-a262ffdfe2f0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '426e748a-ce32-4ad6-9f3d-60d5432cb217', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/426e748a-ce32-4ad6-9f3d-60d5432cb217/84c847f4-8af7-4484-ac84-a262ffdfe2f0.webm', 2, '1244102', 163, now() - interval '471443 seconds'),
  ('2e273b1a-b0ee-47ef-bbcd-a347040f7005', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '426e748a-ce32-4ad6-9f3d-60d5432cb217', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/426e748a-ce32-4ad6-9f3d-60d5432cb217/2e273b1a-b0ee-47ef-bbcd-a347040f7005.webm', 3, '2801696', 150, now() - interval '40948 seconds'),
  ('c840d207-b3ae-4387-9ba2-cfa94973b84d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '426e748a-ce32-4ad6-9f3d-60d5432cb217', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/426e748a-ce32-4ad6-9f3d-60d5432cb217/c840d207-b3ae-4387-9ba2-cfa94973b84d.webm', 4, '1865180', 39, now() - interval '400308 seconds'),
  ('a0b0a351-bd89-4679-ab1b-478f117ce9ef', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '445cb281-a8a9-445a-bdc7-977d3fa6d99f', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/445cb281-a8a9-445a-bdc7-977d3fa6d99f/a0b0a351-bd89-4679-ab1b-478f117ce9ef.webm', 1, '3121593', 91, now() - interval '183498 seconds'),
  ('d9a75047-aa1b-47c7-91c8-52f3d0f14c6c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '44dd8497-922d-4aee-967d-1fc543c8dd96', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/44dd8497-922d-4aee-967d-1fc543c8dd96/d9a75047-aa1b-47c7-91c8-52f3d0f14c6c.webm', 1, '591003', 194, now() - interval '4303 seconds'),
  ('b79ba53c-803e-4dbc-8f73-94ceecae4e28', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '453e71d1-30b0-49db-b4cd-b2caa997765d', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/453e71d1-30b0-49db-b4cd-b2caa997765d/b79ba53c-803e-4dbc-8f73-94ceecae4e28.webm', 1, '1407789', 58, now() - interval '11367 seconds'),
  ('21ca9b16-314f-4678-82b7-7b50d63067d0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '453e71d1-30b0-49db-b4cd-b2caa997765d', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/453e71d1-30b0-49db-b4cd-b2caa997765d/21ca9b16-314f-4678-82b7-7b50d63067d0.webm', 2, '3873025', 142, now() - interval '484019 seconds'),
  ('08e4493b-2cde-42b3-af81-e6a203113380', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '49c1e64d-c911-4f20-8504-14b45b02e126', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/49c1e64d-c911-4f20-8504-14b45b02e126/08e4493b-2cde-42b3-af81-e6a203113380.webm', 1, '974253', 191, now() - interval '306448 seconds'),
  ('13009e4d-3c0b-4405-9c0f-e55fb67b291f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '49c1e64d-c911-4f20-8504-14b45b02e126', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/49c1e64d-c911-4f20-8504-14b45b02e126/13009e4d-3c0b-4405-9c0f-e55fb67b291f.webm', 2, '3970775', 25, now() - interval '177441 seconds'),
  ('407e320e-3ada-4c44-8ef5-74fd403ffcaf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '49c1e64d-c911-4f20-8504-14b45b02e126', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/49c1e64d-c911-4f20-8504-14b45b02e126/407e320e-3ada-4c44-8ef5-74fd403ffcaf.webm', 3, '1533934', 150, now() - interval '237074 seconds'),
  ('84767e97-6281-4d82-8a47-bcc07342c1de', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '49c1e64d-c911-4f20-8504-14b45b02e126', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/49c1e64d-c911-4f20-8504-14b45b02e126/84767e97-6281-4d82-8a47-bcc07342c1de.webm', 4, '1858822', 142, now() - interval '337614 seconds'),
  ('5414da6d-6207-4a6c-8281-3143e2b9a273', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '4aa9f167-c040-4efc-a6c7-480f5e602c09', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/4aa9f167-c040-4efc-a6c7-480f5e602c09/5414da6d-6207-4a6c-8281-3143e2b9a273.webm', 1, '638740', 40, now() - interval '42244 seconds'),
  ('23f0d9e1-8117-4a7c-80e5-fd4fdb630b00', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '4aa9f167-c040-4efc-a6c7-480f5e602c09', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/4aa9f167-c040-4efc-a6c7-480f5e602c09/23f0d9e1-8117-4a7c-80e5-fd4fdb630b00.webm', 2, '2832013', 58, now() - interval '473360 seconds'),
  ('5b2330d9-ec5c-4810-9c6c-2b2ad14b158e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '4aa9f167-c040-4efc-a6c7-480f5e602c09', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/4aa9f167-c040-4efc-a6c7-480f5e602c09/5b2330d9-ec5c-4810-9c6c-2b2ad14b158e.webm', 3, '1372273', 39, now() - interval '188805 seconds'),
  ('85c91a8b-c853-492d-a80d-772726a2a028', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '4cfb091c-ace6-48cd-be61-1d7668fc72a1', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/4cfb091c-ace6-48cd-be61-1d7668fc72a1/85c91a8b-c853-492d-a80d-772726a2a028.webm', 1, '3217360', 49, now() - interval '563098 seconds'),
  ('99f1cb75-044c-4d2a-809f-36667bef577a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '4cfb091c-ace6-48cd-be61-1d7668fc72a1', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/4cfb091c-ace6-48cd-be61-1d7668fc72a1/99f1cb75-044c-4d2a-809f-36667bef577a.webm', 2, '2445256', 102, now() - interval '465916 seconds'),
  ('f32507ff-bd3d-4240-a283-8810c1353c4c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '4cfb091c-ace6-48cd-be61-1d7668fc72a1', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/4cfb091c-ace6-48cd-be61-1d7668fc72a1/f32507ff-bd3d-4240-a283-8810c1353c4c.webm', 3, '2233490', 102, now() - interval '561629 seconds'),
  ('c78b43dc-e3f8-4f05-b2f1-6a74c0bafb0b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4d26de23-f797-4b57-85be-43a595077056', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/4d26de23-f797-4b57-85be-43a595077056/c78b43dc-e3f8-4f05-b2f1-6a74c0bafb0b.wav', 1, '3688666', 88, now() - interval '297592 seconds'),
  ('fc3ce6f9-8bcf-449e-9fc5-bbc9a9314045', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '4d26de23-f797-4b57-85be-43a595077056', 'Tempo check 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/4d26de23-f797-4b57-85be-43a595077056/fc3ce6f9-8bcf-449e-9fc5-bbc9a9314045.webm', 1, '1060711', 121, now() - interval '354994 seconds'),
  ('32b8bee6-5c70-458b-9db2-c96a2df1b9a1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '4d26de23-f797-4b57-85be-43a595077056', 'Tempo check 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/4d26de23-f797-4b57-85be-43a595077056/32b8bee6-5c70-458b-9db2-c96a2df1b9a1.webm', 2, '1625573', 28, now() - interval '104465 seconds'),
  ('b82681df-3d06-4a5f-9863-b85cc2d6c237', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '51b72c4f-b9df-421a-9d3a-f69da0e75bbe', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/51b72c4f-b9df-421a-9d3a-f69da0e75bbe/b82681df-3d06-4a5f-9863-b85cc2d6c237.webm', 1, '3140856', 184, now() - interval '218248 seconds'),
  ('22714413-a829-4999-9fcd-d74c1cdc61c0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '51b72c4f-b9df-421a-9d3a-f69da0e75bbe', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/51b72c4f-b9df-421a-9d3a-f69da0e75bbe/22714413-a829-4999-9fcd-d74c1cdc61c0.webm', 2, '3864693', 35, now() - interval '156621 seconds'),
  ('f4bf3ed4-01da-4177-8b8e-1e00943eb18c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '51b72c4f-b9df-421a-9d3a-f69da0e75bbe', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/51b72c4f-b9df-421a-9d3a-f69da0e75bbe/f4bf3ed4-01da-4177-8b8e-1e00943eb18c.webm', 3, '943603', 61, now() - interval '484932 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('5858394d-3369-43dc-981b-716db99abe96', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '51b72c4f-b9df-421a-9d3a-f69da0e75bbe', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/51b72c4f-b9df-421a-9d3a-f69da0e75bbe/5858394d-3369-43dc-981b-716db99abe96.webm', 4, '528571', 25, now() - interval '191482 seconds'),
  ('df9d34d6-9bb8-4581-997e-32712a7b3aa3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '51b72c4f-b9df-421a-9d3a-f69da0e75bbe', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/51b72c4f-b9df-421a-9d3a-f69da0e75bbe/df9d34d6-9bb8-4581-997e-32712a7b3aa3.webm', 5, '671235', 53, now() - interval '510202 seconds'),
  ('3dea9573-94ce-4da2-9e5c-ab6b4439cfb4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '52526cb2-6811-4f6e-bf5f-f7801720eb8f', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/52526cb2-6811-4f6e-bf5f-f7801720eb8f/3dea9573-94ce-4da2-9e5c-ab6b4439cfb4.webm', 1, '2781774', 144, now() - interval '591772 seconds'),
  ('3a085ba0-3dd7-4ea1-a5e0-e4963505799d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6/3a085ba0-3dd7-4ea1-a5e0-e4963505799d.webm', 1, '3514832', 121, now() - interval '500716 seconds'),
  ('b083b84f-d1f7-461a-bf14-d2eb550ddb5f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6/b083b84f-d1f7-461a-bf14-d2eb550ddb5f.webm', 2, '1727646', 90, now() - interval '425568 seconds'),
  ('fb822ba2-e72f-4698-a837-21cc776852db', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6/fb822ba2-e72f-4698-a837-21cc776852db.webm', 3, '2049840', 145, now() - interval '18093 seconds'),
  ('55fe2b7c-592a-492f-9c71-056383d725e4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6/55fe2b7c-592a-492f-9c71-056383d725e4.webm', 4, '1108495', 156, now() - interval '186009 seconds'),
  ('e3e71e6d-d96b-497e-b2e4-03d4cee6265c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/532d00ea-9ad9-4bf8-b3c2-3c417eccd8f6/e3e71e6d-d96b-497e-b2e4-03d4cee6265c.webm', 5, '764332', 49, now() - interval '398587 seconds'),
  ('292c3305-ea45-4757-9b62-2b62d860d3ee', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '539ff70e-3157-475e-a643-3bffb3e3ad4f', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/539ff70e-3157-475e-a643-3bffb3e3ad4f/292c3305-ea45-4757-9b62-2b62d860d3ee.webm', 1, '1121225', 116, now() - interval '48438 seconds'),
  ('c9d85522-3647-4879-8d6f-469f78509181', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '539ff70e-3157-475e-a643-3bffb3e3ad4f', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/539ff70e-3157-475e-a643-3bffb3e3ad4f/c9d85522-3647-4879-8d6f-469f78509181.webm', 2, '1983790', 166, now() - interval '557147 seconds'),
  ('95013354-dbdc-44bc-988b-14353b1a819a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '5785867b-7c81-4c1c-95e1-1551c5fad2a8', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/5785867b-7c81-4c1c-95e1-1551c5fad2a8/95013354-dbdc-44bc-988b-14353b1a819a.webm', 1, '2495639', 157, now() - interval '26622 seconds'),
  ('f7b03c35-9984-4ee4-86a5-f1c8e5f5b03d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '5b5c9775-dbf4-4497-9ace-9e5eb814b1ef', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/5b5c9775-dbf4-4497-9ace-9e5eb814b1ef/f7b03c35-9984-4ee4-86a5-f1c8e5f5b03d.webm', 1, '1350123', 80, now() - interval '358815 seconds'),
  ('802eea48-bc88-4df3-b41c-aa857abddbab', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5d5cbc5e-21c7-494b-a222-b9eb98ad8b9e', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5d5cbc5e-21c7-494b-a222-b9eb98ad8b9e/802eea48-bc88-4df3-b41c-aa857abddbab.wav', 1, '414887', 59, now() - interval '126530 seconds'),
  ('5b31c263-260f-498f-9b9e-da276e69fc96', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5d5cbc5e-21c7-494b-a222-b9eb98ad8b9e', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5d5cbc5e-21c7-494b-a222-b9eb98ad8b9e/5b31c263-260f-498f-9b9e-da276e69fc96.wav', 2, '3999904', 180, now() - interval '364357 seconds'),
  ('068d6707-3eaf-4a37-b2a5-1914fd8e6c75', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5d5cbc5e-21c7-494b-a222-b9eb98ad8b9e', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5d5cbc5e-21c7-494b-a222-b9eb98ad8b9e/068d6707-3eaf-4a37-b2a5-1914fd8e6c75.wav', 3, '3272163', 147, now() - interval '592317 seconds'),
  ('0f9a3e00-e2fe-4138-a226-d3db9ea0d010', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5ef7f804-87f4-48cf-9e15-5a0f9daed308', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5ef7f804-87f4-48cf-9e15-5a0f9daed308/0f9a3e00-e2fe-4138-a226-d3db9ea0d010.webm', 1, '1763730', 153, now() - interval '100455 seconds'),
  ('a9add350-8afc-4688-a8e8-319ca63d0785', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5ef7f804-87f4-48cf-9e15-5a0f9daed308', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/5ef7f804-87f4-48cf-9e15-5a0f9daed308/a9add350-8afc-4688-a8e8-319ca63d0785.webm', 2, '2517334', 100, now() - interval '25845 seconds'),
  ('f54d6787-1a7c-4121-9c3c-797ea1387b2b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '5fe22010-9a21-48f8-8b66-20b413ca1751', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/5fe22010-9a21-48f8-8b66-20b413ca1751/f54d6787-1a7c-4121-9c3c-797ea1387b2b.webm', 1, '318466', 114, now() - interval '510607 seconds'),
  ('ae1c23d8-b062-4eec-81ed-ed8bf139c03e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '62770fec-8ef1-4ef0-8870-2a45af63f232', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/62770fec-8ef1-4ef0-8870-2a45af63f232/ae1c23d8-b062-4eec-81ed-ed8bf139c03e.webm', 1, '234883', 147, now() - interval '528214 seconds'),
  ('29af8f69-a987-4192-9e38-ebb966dbe4f3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '62770fec-8ef1-4ef0-8870-2a45af63f232', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/62770fec-8ef1-4ef0-8870-2a45af63f232/29af8f69-a987-4192-9e38-ebb966dbe4f3.webm', 2, '1002496', 53, now() - interval '583342 seconds'),
  ('f60817da-791a-4ac8-b5b5-a0eb6f421722', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '62770fec-8ef1-4ef0-8870-2a45af63f232', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/62770fec-8ef1-4ef0-8870-2a45af63f232/f60817da-791a-4ac8-b5b5-a0eb6f421722.webm', 3, '2942516', 62, now() - interval '308929 seconds'),
  ('2a57e4c0-7805-4456-9b9c-c471e006b65f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '62770fec-8ef1-4ef0-8870-2a45af63f232', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/62770fec-8ef1-4ef0-8870-2a45af63f232/2a57e4c0-7805-4456-9b9c-c471e006b65f.webm', 4, '3768860', 144, now() - interval '248186 seconds'),
  ('ee658e22-f345-45c9-a5f4-2825ed0b12a5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '64d53972-0798-4346-8303-9f22023f9eff', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/64d53972-0798-4346-8303-9f22023f9eff/ee658e22-f345-45c9-a5f4-2825ed0b12a5.webm', 1, '362866', 52, now() - interval '115053 seconds'),
  ('454d7e76-9976-4bbb-8c42-9fdfc6f7a015', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '65f7f366-a709-45a3-afec-02fb00bafd87', 'Vocal guide', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/65f7f366-a709-45a3-afec-02fb00bafd87/454d7e76-9976-4bbb-8c42-9fdfc6f7a015.webm', 1, '1244282', 60, now() - interval '167584 seconds'),
  ('0650eb80-2717-4ae6-b100-1e8c7a30182a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '6a87a9f7-38db-4b4c-aed4-7069386af787', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/6a87a9f7-38db-4b4c-aed4-7069386af787/0650eb80-2717-4ae6-b100-1e8c7a30182a.webm', 1, '3574495', 183, now() - interval '54686 seconds'),
  ('9b11de9b-e98c-4085-b65f-6360702df798', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '6a87a9f7-38db-4b4c-aed4-7069386af787', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/6a87a9f7-38db-4b4c-aed4-7069386af787/9b11de9b-e98c-4085-b65f-6360702df798.webm', 2, '3861377', 39, now() - interval '69441 seconds'),
  ('9698cf93-52d2-46d4-8cb7-b0a6ea0312cf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '6a87a9f7-38db-4b4c-aed4-7069386af787', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/6a87a9f7-38db-4b4c-aed4-7069386af787/9698cf93-52d2-46d4-8cb7-b0a6ea0312cf.webm', 3, '3258178', 158, now() - interval '59444 seconds'),
  ('8bf8b824-6783-4280-9123-72444aecb180', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '6a87a9f7-38db-4b4c-aed4-7069386af787', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/6a87a9f7-38db-4b4c-aed4-7069386af787/8bf8b824-6783-4280-9123-72444aecb180.webm', 4, '3531974', 46, now() - interval '405624 seconds'),
  ('8f35df80-888c-4001-8a5e-43a58bdae674', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6b396f70-eb71-407b-8417-f74e484c456f', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6b396f70-eb71-407b-8417-f74e484c456f/8f35df80-888c-4001-8a5e-43a58bdae674.webm', 1, '3577278', 28, now() - interval '244390 seconds'),
  ('875f0b9f-7157-453a-b91d-d23c37a3bbe0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6b396f70-eb71-407b-8417-f74e484c456f', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6b396f70-eb71-407b-8417-f74e484c456f/875f0b9f-7157-453a-b91d-d23c37a3bbe0.webm', 2, '2079699', 35, now() - interval '506568 seconds'),
  ('5eae715c-450f-43fe-b102-ed3334bd27bd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6b396f70-eb71-407b-8417-f74e484c456f', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6b396f70-eb71-407b-8417-f74e484c456f/5eae715c-450f-43fe-b102-ed3334bd27bd.webm', 3, '1445822', 174, now() - interval '290560 seconds'),
  ('f5acf614-4ca5-4859-9014-f033cab75180', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6b396f70-eb71-407b-8417-f74e484c456f', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/6b396f70-eb71-407b-8417-f74e484c456f/f5acf614-4ca5-4859-9014-f033cab75180.webm', 4, '3739985', 139, now() - interval '38916 seconds'),
  ('1ca5fa82-7035-464e-ba0d-ee760610a457', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '707cdf31-27e3-4943-9c95-1e82cfb765dc', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/707cdf31-27e3-4943-9c95-1e82cfb765dc/1ca5fa82-7035-464e-ba0d-ee760610a457.webm', 1, '895466', 39, now() - interval '386111 seconds'),
  ('24caf40c-ed88-495f-99ab-ab33644d2995', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '707cdf31-27e3-4943-9c95-1e82cfb765dc', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/707cdf31-27e3-4943-9c95-1e82cfb765dc/24caf40c-ed88-495f-99ab-ab33644d2995.webm', 2, '1433097', 76, now() - interval '125425 seconds'),
  ('dd2db28e-3989-4460-b742-6ce4072c5340', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '707cdf31-27e3-4943-9c95-1e82cfb765dc', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/707cdf31-27e3-4943-9c95-1e82cfb765dc/dd2db28e-3989-4460-b742-6ce4072c5340.webm', 3, '3657227', 177, now() - interval '525797 seconds'),
  ('3b2452a0-f834-496d-80a1-3919e7a8d3e1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '707cdf31-27e3-4943-9c95-1e82cfb765dc', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/707cdf31-27e3-4943-9c95-1e82cfb765dc/3b2452a0-f834-496d-80a1-3919e7a8d3e1.webm', 4, '748390', 104, now() - interval '369678 seconds'),
  ('cf7a133d-0950-4240-80f2-713ac5fff5b1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '707cdf31-27e3-4943-9c95-1e82cfb765dc', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/707cdf31-27e3-4943-9c95-1e82cfb765dc/cf7a133d-0950-4240-80f2-713ac5fff5b1.webm', 5, '1540551', 89, now() - interval '605875 seconds'),
  ('d4a7d6de-386b-431c-bd68-acde13833d35', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '71e1d594-6152-4787-91fd-52faa4fb8001', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/71e1d594-6152-4787-91fd-52faa4fb8001/d4a7d6de-386b-431c-bd68-acde13833d35.webm', 1, '3321883', 132, now() - interval '158327 seconds'),
  ('d467bf69-38dc-419e-a561-ed9b03f51276', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7458bc15-d119-42b4-88a5-a53da6a7ebf8', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7458bc15-d119-42b4-88a5-a53da6a7ebf8/d467bf69-38dc-419e-a561-ed9b03f51276.webm', 1, '2750308', 169, now() - interval '392363 seconds'),
  ('7f738d82-3eec-4b2e-9eb3-383751b15cb8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7458bc15-d119-42b4-88a5-a53da6a7ebf8', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7458bc15-d119-42b4-88a5-a53da6a7ebf8/7f738d82-3eec-4b2e-9eb3-383751b15cb8.webm', 2, '2318102', 171, now() - interval '353833 seconds'),
  ('bfb4b7b1-601a-4b1e-845b-85d861d99275', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/bfb4b7b1-601a-4b1e-845b-85d861d99275.webm', 1, '1002248', 97, now() - interval '450465 seconds'),
  ('ae3bc136-aff2-40d8-9fee-66cc08519283', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/ae3bc136-aff2-40d8-9fee-66cc08519283.webm', 2, '2248284', 55, now() - interval '329919 seconds'),
  ('260e9216-b51a-49c8-a154-55077f415b21', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/260e9216-b51a-49c8-a154-55077f415b21.webm', 3, '923353', 166, now() - interval '418389 seconds'),
  ('e23ac75f-1f97-45d0-945b-a4e2d4ed9bbd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/e23ac75f-1f97-45d0-945b-a4e2d4ed9bbd.webm', 4, '3662123', 178, now() - interval '595582 seconds'),
  ('1660ce1e-29c8-49a2-ba84-2efbbcf3671e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/1660ce1e-29c8-49a2-ba84-2efbbcf3671e.webm', 5, '1238273', 90, now() - interval '318374 seconds'),
  ('b067cda8-b49b-44a7-af21-13e376facb95', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/b067cda8-b49b-44a7-af21-13e376facb95.webm', 6, '408687', 33, now() - interval '257552 seconds'),
  ('aedb1731-19cf-49f5-bfc3-c918aff84d91', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/aedb1731-19cf-49f5-bfc3-c918aff84d91.webm', 7, '3991620', 86, now() - interval '228982 seconds'),
  ('dfb42e7c-cdf8-4264-a09d-a087415aa6c6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/dfb42e7c-cdf8-4264-a09d-a087415aa6c6.webm', 8, '3546862', 76, now() - interval '410201 seconds'),
  ('36d77a4b-5cd8-442f-8e43-efb525f4b863', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/36d77a4b-5cd8-442f-8e43-efb525f4b863.webm', 9, '2405091', 61, now() - interval '70639 seconds'),
  ('fd21b73a-cd0e-4e49-ad7c-1661dd9ea0be', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 10', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/fd21b73a-cd0e-4e49-ad7c-1661dd9ea0be.webm', 10, '1254877', 143, now() - interval '611961 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('7e447116-e135-4a90-895f-e53c861ce826', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/7e447116-e135-4a90-895f-e53c861ce826.webm', 11, '771669', 186, now() - interval '563247 seconds'),
  ('715cd3ae-45ba-490f-bfb3-53dd3673f256', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '75631d05-60fb-4382-9d52-9e892a545f1a', 'Practice Session 12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/75631d05-60fb-4382-9d52-9e892a545f1a/715cd3ae-45ba-490f-bfb3-53dd3673f256.webm', 12, '2970681', 31, now() - interval '375116 seconds'),
  ('128ab421-6d96-4f9a-9279-10fb5a2a2ed6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7584692f-1d86-419f-a24c-890ca6e5a70f', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7584692f-1d86-419f-a24c-890ca6e5a70f/128ab421-6d96-4f9a-9279-10fb5a2a2ed6.webm', 1, '3306266', 137, now() - interval '55208 seconds'),
  ('21852653-2330-4058-9e69-ad6e24ad72e0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7584692f-1d86-419f-a24c-890ca6e5a70f', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7584692f-1d86-419f-a24c-890ca6e5a70f/21852653-2330-4058-9e69-ad6e24ad72e0.webm', 2, '2242947', 115, now() - interval '476156 seconds'),
  ('ef84ec9c-4d00-4201-a072-79f7bdfae75d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7584692f-1d86-419f-a24c-890ca6e5a70f', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7584692f-1d86-419f-a24c-890ca6e5a70f/ef84ec9c-4d00-4201-a072-79f7bdfae75d.webm', 3, '3049070', 92, now() - interval '444439 seconds'),
  ('dc4a2694-ca92-42af-9edf-0e9d1a08cbef', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7584692f-1d86-419f-a24c-890ca6e5a70f', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7584692f-1d86-419f-a24c-890ca6e5a70f/dc4a2694-ca92-42af-9edf-0e9d1a08cbef.webm', 4, '3465079', 170, now() - interval '477611 seconds'),
  ('83d97975-7097-49ff-a30b-2ca7c158b6b7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '76868668-52b4-4e0b-994e-cbf523a4e688', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/76868668-52b4-4e0b-994e-cbf523a4e688/83d97975-7097-49ff-a30b-2ca7c158b6b7.webm', 1, '1977260', 83, now() - interval '415901 seconds'),
  ('a8c83ecd-d9a2-411f-a275-9286f8147e13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '76868668-52b4-4e0b-994e-cbf523a4e688', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/76868668-52b4-4e0b-994e-cbf523a4e688/a8c83ecd-d9a2-411f-a275-9286f8147e13.webm', 2, '1127142', 127, now() - interval '485485 seconds'),
  ('f3cb5fda-f2c4-4a4d-8daa-fefe240fcf50', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '77300bb9-0067-4e10-94e2-1cc0f5f274bc', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/77300bb9-0067-4e10-94e2-1cc0f5f274bc/f3cb5fda-f2c4-4a4d-8daa-fefe240fcf50.webm', 1, '3346847', 111, now() - interval '556976 seconds'),
  ('ae4761b7-cb0a-49fc-b19f-894c79ce22ba', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7984ac45-d438-4d42-9319-9c3142467824', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7984ac45-d438-4d42-9319-9c3142467824/ae4761b7-cb0a-49fc-b19f-894c79ce22ba.webm', 1, '1565813', 64, now() - interval '301122 seconds'),
  ('e865ee56-a473-4e80-a58d-5cb2f9b0669e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '79aeb631-5aa3-481b-b7c1-77dcc786ff80', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/79aeb631-5aa3-481b-b7c1-77dcc786ff80/e865ee56-a473-4e80-a58d-5cb2f9b0669e.webm', 1, '3824181', 34, now() - interval '115893 seconds'),
  ('c0f8f60b-01c8-4f92-a525-e3cfa5cf42ca', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a599544-e97f-4f4d-9379-002ef9d9ad1d', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7a599544-e97f-4f4d-9379-002ef9d9ad1d/c0f8f60b-01c8-4f92-a525-e3cfa5cf42ca.webm', 1, '1015592', 107, now() - interval '34539 seconds'),
  ('4f4ccb1d-82f7-4329-b806-7c19e16e683b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a599544-e97f-4f4d-9379-002ef9d9ad1d', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7a599544-e97f-4f4d-9379-002ef9d9ad1d/4f4ccb1d-82f7-4329-b806-7c19e16e683b.webm', 2, '1038319', 148, now() - interval '401398 seconds'),
  ('58bccd19-f52f-42e2-86fd-6f5d4907ba8a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7a599544-e97f-4f4d-9379-002ef9d9ad1d', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7a599544-e97f-4f4d-9379-002ef9d9ad1d/58bccd19-f52f-42e2-86fd-6f5d4907ba8a.webm', 3, '3162288', 175, now() - interval '134751 seconds'),
  ('f2c5c378-973d-42c2-8a2f-43ce57c2571d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7c55b3a2-d786-46f9-924d-43aea3a4aa39', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7c55b3a2-d786-46f9-924d-43aea3a4aa39/f2c5c378-973d-42c2-8a2f-43ce57c2571d.webm', 1, '427190', 42, now() - interval '269843 seconds'),
  ('6323e7dc-ae66-4137-9585-cd46ee88b617', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7c55b3a2-d786-46f9-924d-43aea3a4aa39', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7c55b3a2-d786-46f9-924d-43aea3a4aa39/6323e7dc-ae66-4137-9585-cd46ee88b617.webm', 2, '3933623', 143, now() - interval '468151 seconds'),
  ('22d2bd7d-0deb-4ec7-a8da-4ea6325a5730', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7c55b3a2-d786-46f9-924d-43aea3a4aa39', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7c55b3a2-d786-46f9-924d-43aea3a4aa39/22d2bd7d-0deb-4ec7-a8da-4ea6325a5730.webm', 3, '1553248', 26, now() - interval '548677 seconds'),
  ('0889f393-7214-4173-a8f7-cf219051969b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826/0889f393-7214-4173-a8f7-cf219051969b.webm', 1, '1180824', 136, now() - interval '70623 seconds'),
  ('fc4bff55-8751-4693-84da-6a10816cb649', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826/fc4bff55-8751-4693-84da-6a10816cb649.webm', 2, '3320496', 61, now() - interval '52385 seconds'),
  ('0ca5a780-b005-4e00-9ec0-443d9e0fa622', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826/0ca5a780-b005-4e00-9ec0-443d9e0fa622.webm', 3, '3028463', 31, now() - interval '289714 seconds'),
  ('b1057920-ee24-403b-aa9a-92a0372da465', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826/b1057920-ee24-403b-aa9a-92a0372da465.webm', 4, '3159080', 144, now() - interval '584458 seconds'),
  ('f1f03031-592f-4aeb-9b87-9f9b7ea95159', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826', 'First Take (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7d776637-ab5f-4bbf-9b9b-f0ff3b2d3826/f1f03031-592f-4aeb-9b87-9f9b7ea95159.webm', 5, '697560', 128, now() - interval '258890 seconds'),
  ('d442307d-dc50-41f7-b04c-0780492609d6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '7dbb639c-82f2-4aee-ba06-a5a9e370ba18', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/7dbb639c-82f2-4aee-ba06-a5a9e370ba18/d442307d-dc50-41f7-b04c-0780492609d6.webm', 1, '3289145', 30, now() - interval '249581 seconds'),
  ('8392bd0e-84e1-42f1-b72a-68c974da4811', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '81d0a23f-a9ff-4bbe-b3bf-f8286b0c5d90', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/81d0a23f-a9ff-4bbe-b3bf-f8286b0c5d90/8392bd0e-84e1-42f1-b72a-68c974da4811.webm', 1, '668936', 88, now() - interval '384593 seconds'),
  ('f8347c9f-27e6-44e6-92bf-f474250bf3fc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '81d0a23f-a9ff-4bbe-b3bf-f8286b0c5d90', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/81d0a23f-a9ff-4bbe-b3bf-f8286b0c5d90/f8347c9f-27e6-44e6-92bf-f474250bf3fc.webm', 2, '3525430', 76, now() - interval '352631 seconds'),
  ('afe65564-c536-43da-86fa-4cc0b9da5860', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '83b84791-74de-48da-86e9-b006cdf567e7', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/83b84791-74de-48da-86e9-b006cdf567e7/afe65564-c536-43da-86fa-4cc0b9da5860.webm', 1, '1759339', 170, now() - interval '428068 seconds'),
  ('f0e50cb1-d826-4834-ab73-df6e282fbc7a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '84cdfdaf-fb1a-4280-b63f-d81227c00f21', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/84cdfdaf-fb1a-4280-b63f-d81227c00f21/f0e50cb1-d826-4834-ab73-df6e282fbc7a.wav', 1, '3720795', 159, now() - interval '416139 seconds'),
  ('b6409f0e-8a95-435f-982f-6715a724c1df', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '84cdfdaf-fb1a-4280-b63f-d81227c00f21', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/84cdfdaf-fb1a-4280-b63f-d81227c00f21/b6409f0e-8a95-435f-982f-6715a724c1df.wav', 2, '1843358', 57, now() - interval '334234 seconds'),
  ('311fae48-f2df-4bcb-a743-b46edd992ed8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '84cdfdaf-fb1a-4280-b63f-d81227c00f21', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/84cdfdaf-fb1a-4280-b63f-d81227c00f21/311fae48-f2df-4bcb-a743-b46edd992ed8.wav', 3, '3144973', 183, now() - interval '573502 seconds'),
  ('dc87bed8-3955-41bd-8e04-b1f0b9d61869', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '84cdfdaf-fb1a-4280-b63f-d81227c00f21', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/84cdfdaf-fb1a-4280-b63f-d81227c00f21/dc87bed8-3955-41bd-8e04-b1f0b9d61869.wav', 4, '3330639', 124, now() - interval '100316 seconds'),
  ('c70cfef2-d775-4408-ad3e-0f58a036400e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '85075f57-a5e2-478e-8481-25bfdf469067', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/85075f57-a5e2-478e-8481-25bfdf469067/c70cfef2-d775-4408-ad3e-0f58a036400e.webm', 1, '3640093', 110, now() - interval '45493 seconds'),
  ('8c52042a-af43-41b0-9cfb-d3f4199859ec', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '85075f57-a5e2-478e-8481-25bfdf469067', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/85075f57-a5e2-478e-8481-25bfdf469067/8c52042a-af43-41b0-9cfb-d3f4199859ec.webm', 2, '390834', 185, now() - interval '560595 seconds'),
  ('6d84f8ba-c343-4583-98d5-e53d3dc331af', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '862ffd87-d59a-4b34-b9d4-ca434af525d6', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/862ffd87-d59a-4b34-b9d4-ca434af525d6/6d84f8ba-c343-4583-98d5-e53d3dc331af.webm', 1, '1361197', 131, now() - interval '404583 seconds'),
  ('0db10e1d-f684-48ba-823c-bc13ae0e4c06', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '862ffd87-d59a-4b34-b9d4-ca434af525d6', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/862ffd87-d59a-4b34-b9d4-ca434af525d6/0db10e1d-f684-48ba-823c-bc13ae0e4c06.webm', 2, '631348', 148, now() - interval '401170 seconds'),
  ('9547a7e6-c1a8-429c-8e5e-0d2aed3c1775', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8849c67b-c891-43c6-a458-3348eafbd2e8', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8849c67b-c891-43c6-a458-3348eafbd2e8/9547a7e6-c1a8-429c-8e5e-0d2aed3c1775.webm', 1, '3158217', 144, now() - interval '13923 seconds'),
  ('8d31bc81-a9d8-4822-8484-d812616226a8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8849c67b-c891-43c6-a458-3348eafbd2e8', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8849c67b-c891-43c6-a458-3348eafbd2e8/8d31bc81-a9d8-4822-8484-d812616226a8.webm', 2, '210904', 105, now() - interval '208183 seconds'),
  ('a77ec5a3-248b-4a0b-b039-66aa7c1b221e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8849c67b-c891-43c6-a458-3348eafbd2e8', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8849c67b-c891-43c6-a458-3348eafbd2e8/a77ec5a3-248b-4a0b-b039-66aa7c1b221e.webm', 3, '3304098', 98, now() - interval '303212 seconds'),
  ('609cee29-4fe5-469c-98f1-400dd0f48dfe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8849c67b-c891-43c6-a458-3348eafbd2e8', 'Vocal guide (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8849c67b-c891-43c6-a458-3348eafbd2e8/609cee29-4fe5-469c-98f1-400dd0f48dfe.webm', 4, '2476981', 35, now() - interval '101105 seconds'),
  ('fddfcf1d-e56e-456a-8cc0-918a21876414', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8849c67b-c891-43c6-a458-3348eafbd2e8', 'Vocal guide (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8849c67b-c891-43c6-a458-3348eafbd2e8/fddfcf1d-e56e-456a-8cc0-918a21876414.webm', 5, '2299101', 145, now() - interval '429792 seconds'),
  ('8b1d267f-0be0-49ee-9b2a-cb5c2067e6ac', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '88500ba6-51db-4aa0-947e-622f39c60a88', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/88500ba6-51db-4aa0-947e-622f39c60a88/8b1d267f-0be0-49ee-9b2a-cb5c2067e6ac.webm', 1, '899190', 55, now() - interval '283366 seconds'),
  ('dfc9ff21-fc84-4757-9b64-413ec8a59297', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '885f3547-413e-4893-8eac-029749c2992c', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/885f3547-413e-4893-8eac-029749c2992c/dfc9ff21-fc84-4757-9b64-413ec8a59297.webm', 1, '2194298', 124, now() - interval '371416 seconds'),
  ('bd639ab0-bc96-45d2-93ae-237a1726d953', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '885f3547-413e-4893-8eac-029749c2992c', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/885f3547-413e-4893-8eac-029749c2992c/bd639ab0-bc96-45d2-93ae-237a1726d953.webm', 2, '368309', 181, now() - interval '427151 seconds'),
  ('f10e31d1-e3b3-47c1-87e0-eedbc05e90a8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '885f3547-413e-4893-8eac-029749c2992c', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/885f3547-413e-4893-8eac-029749c2992c/f10e31d1-e3b3-47c1-87e0-eedbc05e90a8.webm', 3, '714384', 120, now() - interval '271824 seconds'),
  ('b1add9d7-763f-4c84-99c8-460c26d45988', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '885f3547-413e-4893-8eac-029749c2992c', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/885f3547-413e-4893-8eac-029749c2992c/b1add9d7-763f-4c84-99c8-460c26d45988.webm', 4, '2638443', 157, now() - interval '249883 seconds'),
  ('30beedad-55e8-482b-ba98-6d00ca59b6ba', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '885f3547-413e-4893-8eac-029749c2992c', 'Tempo check (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/885f3547-413e-4893-8eac-029749c2992c/30beedad-55e8-482b-ba98-6d00ca59b6ba.webm', 5, '3421802', 184, now() - interval '567861 seconds'),
  ('2c084c59-03c7-4023-91c9-d6e921a2df50', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8996f38d-f498-4316-823c-990a043bbf9f', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8996f38d-f498-4316-823c-990a043bbf9f/2c084c59-03c7-4023-91c9-d6e921a2df50.webm', 1, '615906', 158, now() - interval '575500 seconds'),
  ('3baf16d5-c013-4e57-bbca-25a6715bcc8b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8996f38d-f498-4316-823c-990a043bbf9f', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8996f38d-f498-4316-823c-990a043bbf9f/3baf16d5-c013-4e57-bbca-25a6715bcc8b.webm', 2, '1580664', 192, now() - interval '205966 seconds'),
  ('0a48299c-7bbf-4b8d-a75f-4c5ecfa02c82', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8996f38d-f498-4316-823c-990a043bbf9f', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8996f38d-f498-4316-823c-990a043bbf9f/0a48299c-7bbf-4b8d-a75f-4c5ecfa02c82.webm', 3, '1818290', 48, now() - interval '21249 seconds'),
  ('16263268-0e46-4379-be1c-1aeb04c1f1ac', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8996f38d-f498-4316-823c-990a043bbf9f', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8996f38d-f498-4316-823c-990a043bbf9f/16263268-0e46-4379-be1c-1aeb04c1f1ac.webm', 4, '2731432', 42, now() - interval '346414 seconds'),
  ('1a8517dd-2d7b-475a-b0e3-8cbed3ee2e74', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '8a10e9ff-cad6-423b-92e5-eb8487d30e7c', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/8a10e9ff-cad6-423b-92e5-eb8487d30e7c/1a8517dd-2d7b-475a-b0e3-8cbed3ee2e74.webm', 1, '1282648', 126, now() - interval '525942 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('72832eb3-026f-455d-b602-4bf0bb5cb94b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '8a10e9ff-cad6-423b-92e5-eb8487d30e7c', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/8a10e9ff-cad6-423b-92e5-eb8487d30e7c/72832eb3-026f-455d-b602-4bf0bb5cb94b.webm', 2, '2528307', 136, now() - interval '104637 seconds'),
  ('61477161-2737-4938-8067-a1ee263c379c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '8a10e9ff-cad6-423b-92e5-eb8487d30e7c', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/8a10e9ff-cad6-423b-92e5-eb8487d30e7c/61477161-2737-4938-8067-a1ee263c379c.webm', 3, '403834', 163, now() - interval '543649 seconds'),
  ('f47fcf8e-483a-4b3d-a566-e634835de8f5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8b65424b-bbca-487c-8f9e-4fd729b05d4d', 'Rehearsal Take 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8b65424b-bbca-487c-8f9e-4fd729b05d4d/f47fcf8e-483a-4b3d-a566-e634835de8f5.webm', 1, '2263340', 69, now() - interval '432450 seconds'),
  ('67c7e6b4-b97f-479d-904e-3565836eb796', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8b65424b-bbca-487c-8f9e-4fd729b05d4d', 'Rehearsal Take 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8b65424b-bbca-487c-8f9e-4fd729b05d4d/67c7e6b4-b97f-479d-904e-3565836eb796.webm', 2, '824405', 56, now() - interval '547027 seconds'),
  ('8a30bd33-8e13-4ce3-98cd-ff98652573ec', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8b65424b-bbca-487c-8f9e-4fd729b05d4d', 'Rehearsal Take 3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8b65424b-bbca-487c-8f9e-4fd729b05d4d/8a30bd33-8e13-4ce3-98cd-ff98652573ec.webm', 3, '860176', 185, now() - interval '28963 seconds'),
  ('41fed815-032c-4a5f-9805-e9595f46e998', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8b65424b-bbca-487c-8f9e-4fd729b05d4d', 'Rehearsal Take 4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8b65424b-bbca-487c-8f9e-4fd729b05d4d/41fed815-032c-4a5f-9805-e9595f46e998.webm', 4, '2462593', 68, now() - interval '192378 seconds'),
  ('ce1ebbeb-16cb-47da-9de7-be096a8e146c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8b65424b-bbca-487c-8f9e-4fd729b05d4d', 'Rehearsal Take 5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8b65424b-bbca-487c-8f9e-4fd729b05d4d/ce1ebbeb-16cb-47da-9de7-be096a8e146c.webm', 5, '3969407', 165, now() - interval '593247 seconds'),
  ('6dd0a201-33e7-4e16-8352-d047e418bef0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8be21d50-cfef-4cda-b73e-1eb400720d40', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8be21d50-cfef-4cda-b73e-1eb400720d40/6dd0a201-33e7-4e16-8352-d047e418bef0.webm', 1, '337437', 120, now() - interval '409050 seconds'),
  ('73200a7b-b611-4334-b73f-63db995d0806', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8be21d50-cfef-4cda-b73e-1eb400720d40', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8be21d50-cfef-4cda-b73e-1eb400720d40/73200a7b-b611-4334-b73f-63db995d0806.webm', 2, '3284782', 156, now() - interval '32398 seconds'),
  ('66f8e355-ed02-4def-9a8e-097b5358c939', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8be21d50-cfef-4cda-b73e-1eb400720d40', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8be21d50-cfef-4cda-b73e-1eb400720d40/66f8e355-ed02-4def-9a8e-097b5358c939.webm', 3, '539703', 47, now() - interval '79004 seconds'),
  ('62f32050-74da-4e8d-aa3e-e1e0798cfcaa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8be21d50-cfef-4cda-b73e-1eb400720d40', 'Vocal guide (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8be21d50-cfef-4cda-b73e-1eb400720d40/62f32050-74da-4e8d-aa3e-e1e0798cfcaa.webm', 4, '1273349', 143, now() - interval '216816 seconds'),
  ('e63c61ff-04d4-47e2-b352-cb64fb75eb6d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47/e63c61ff-04d4-47e2-b352-cb64fb75eb6d.webm', 1, '728211', 165, now() - interval '526206 seconds'),
  ('83a34f85-495c-4436-8c4b-1d3944e4b61c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47/83a34f85-495c-4436-8c4b-1d3944e4b61c.webm', 2, '2554691', 42, now() - interval '534122 seconds'),
  ('2bc66d9f-4c05-43da-bbb8-d62e74e5938b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47/2bc66d9f-4c05-43da-bbb8-d62e74e5938b.webm', 3, '3163932', 194, now() - interval '314456 seconds'),
  ('26915e76-481a-4032-8d66-41942cf48194', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8bf3e1a4-64cc-4cb7-a5fb-1a19809ffb47/26915e76-481a-4032-8d66-41942cf48194.webm', 4, '3358571', 85, now() - interval '217470 seconds'),
  ('8d79492e-9f68-422a-bcaa-8cb1c961d74d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '8dda76ca-74b6-47ed-9d8e-abb60e4c04ed', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/8dda76ca-74b6-47ed-9d8e-abb60e4c04ed/8d79492e-9f68-422a-bcaa-8cb1c961d74d.webm', 1, '735453', 157, now() - interval '234158 seconds'),
  ('881c4291-1485-4183-a16c-6999d7ef1970', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '91002459-839e-423b-b2ee-4dcb0afee440', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/91002459-839e-423b-b2ee-4dcb0afee440/881c4291-1485-4183-a16c-6999d7ef1970.webm', 1, '2739636', 147, now() - interval '221496 seconds'),
  ('0e915ce7-b7ae-4c8a-b59a-6a3ea77de00e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '91002459-839e-423b-b2ee-4dcb0afee440', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/91002459-839e-423b-b2ee-4dcb0afee440/0e915ce7-b7ae-4c8a-b59a-6a3ea77de00e.webm', 2, '978948', 63, now() - interval '489472 seconds'),
  ('6d5ab71c-71e1-4dde-8d2a-f1796a76f1bb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '91002459-839e-423b-b2ee-4dcb0afee440', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/91002459-839e-423b-b2ee-4dcb0afee440/6d5ab71c-71e1-4dde-8d2a-f1796a76f1bb.webm', 3, '259022', 150, now() - interval '308000 seconds'),
  ('ca4d50e2-ffc8-42bc-9fe9-590393fb1284', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '91002459-839e-423b-b2ee-4dcb0afee440', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/91002459-839e-423b-b2ee-4dcb0afee440/ca4d50e2-ffc8-42bc-9fe9-590393fb1284.webm', 4, '586038', 132, now() - interval '208646 seconds'),
  ('a010dc3d-8a05-4e0f-b253-aefde5a43fa5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '91cd05bd-e008-4d5c-a023-0085586e5a0b', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/91cd05bd-e008-4d5c-a023-0085586e5a0b/a010dc3d-8a05-4e0f-b253-aefde5a43fa5.webm', 1, '359217', 161, now() - interval '364866 seconds'),
  ('d9d324f5-eb17-40df-9f97-2734d1f4b088', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '91cd05bd-e008-4d5c-a023-0085586e5a0b', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/91cd05bd-e008-4d5c-a023-0085586e5a0b/d9d324f5-eb17-40df-9f97-2734d1f4b088.webm', 2, '3693290', 159, now() - interval '259842 seconds'),
  ('debcefa8-6c51-4e24-ac1b-51947f5516e6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '91cd05bd-e008-4d5c-a023-0085586e5a0b', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/91cd05bd-e008-4d5c-a023-0085586e5a0b/debcefa8-6c51-4e24-ac1b-51947f5516e6.webm', 3, '1258023', 185, now() - interval '153666 seconds'),
  ('bfe3879f-a8ce-400d-8da9-8edd5f07b171', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9210f796-3283-49b3-b0af-dd4c4782a22e', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/9210f796-3283-49b3-b0af-dd4c4782a22e/bfe3879f-a8ce-400d-8da9-8edd5f07b171.webm', 1, '3041396', 71, now() - interval '393185 seconds'),
  ('3b3d916f-cc23-4e10-8300-e8b187208d5a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '92dfa16d-20a6-4a47-8d01-32ccd52f173c', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/92dfa16d-20a6-4a47-8d01-32ccd52f173c/3b3d916f-cc23-4e10-8300-e8b187208d5a.wav', 1, '1943887', 36, now() - interval '56077 seconds'),
  ('83f75b73-137f-4bc7-bbcf-a7992881f7fc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '92dfa16d-20a6-4a47-8d01-32ccd52f173c', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/92dfa16d-20a6-4a47-8d01-32ccd52f173c/83f75b73-137f-4bc7-bbcf-a7992881f7fc.wav', 2, '2285131', 192, now() - interval '330002 seconds'),
  ('74d3fde9-1c00-4e5b-ac27-6c573c4ba48c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '92dfa16d-20a6-4a47-8d01-32ccd52f173c', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/92dfa16d-20a6-4a47-8d01-32ccd52f173c/74d3fde9-1c00-4e5b-ac27-6c573c4ba48c.wav', 3, '390661', 52, now() - interval '577036 seconds'),
  ('28aa689b-96d3-4fe1-bdc6-c976308b7c9d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '92dfa16d-20a6-4a47-8d01-32ccd52f173c', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/92dfa16d-20a6-4a47-8d01-32ccd52f173c/28aa689b-96d3-4fe1-bdc6-c976308b7c9d.wav', 4, '1205334', 136, now() - interval '360815 seconds'),
  ('128014f1-df69-45a9-8695-ec48f2a53caa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '92dfa16d-20a6-4a47-8d01-32ccd52f173c', 'Acoustic draft (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/92dfa16d-20a6-4a47-8d01-32ccd52f173c/128014f1-df69-45a9-8695-ec48f2a53caa.wav', 5, '3717053', 107, now() - interval '269212 seconds'),
  ('b1e284c9-a359-4c0d-ad46-6ce877c007f7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '97dc244b-511a-4238-9c18-5e4caf3c5841', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/97dc244b-511a-4238-9c18-5e4caf3c5841/b1e284c9-a359-4c0d-ad46-6ce877c007f7.wav', 1, '3529743', 78, now() - interval '291041 seconds'),
  ('1d8ff596-c56d-45a1-b641-314c911e664e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '97dc244b-511a-4238-9c18-5e4caf3c5841', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/97dc244b-511a-4238-9c18-5e4caf3c5841/1d8ff596-c56d-45a1-b641-314c911e664e.wav', 2, '548791', 54, now() - interval '542511 seconds'),
  ('a3cf8190-af20-413e-93ba-2f9d2d8278d0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '97dc244b-511a-4238-9c18-5e4caf3c5841', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/97dc244b-511a-4238-9c18-5e4caf3c5841/a3cf8190-af20-413e-93ba-2f9d2d8278d0.wav', 3, '826400', 51, now() - interval '379937 seconds'),
  ('fbc9f5ec-4971-492a-bf5d-7330c18c2225', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '97dc244b-511a-4238-9c18-5e4caf3c5841', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/97dc244b-511a-4238-9c18-5e4caf3c5841/fbc9f5ec-4971-492a-bf5d-7330c18c2225.wav', 4, '3011600', 149, now() - interval '270044 seconds'),
  ('e8f23a9d-e703-4ff2-b633-d432b7dadf21', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '97dc244b-511a-4238-9c18-5e4caf3c5841', 'First Take (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/97dc244b-511a-4238-9c18-5e4caf3c5841/e8f23a9d-e703-4ff2-b633-d432b7dadf21.wav', 5, '879472', 174, now() - interval '165027 seconds'),
  ('502c594c-c801-406a-88a7-189d00e2153f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9c2f2895-ebad-43b7-95e8-a9bd15fd1d7a', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/9c2f2895-ebad-43b7-95e8-a9bd15fd1d7a/502c594c-c801-406a-88a7-189d00e2153f.webm', 1, '426644', 179, now() - interval '210973 seconds'),
  ('fbbed97b-6016-4f94-be8b-2ad1d0377dd6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '9cba3b26-6ef2-40b6-8ff2-3f3e74254388', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/9cba3b26-6ef2-40b6-8ff2-3f3e74254388/fbbed97b-6016-4f94-be8b-2ad1d0377dd6.webm', 1, '3629234', 163, now() - interval '383091 seconds'),
  ('44a8cc96-f413-4ec1-9fdc-846576d97752', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a01b3c5d-b1b6-40eb-b7d4-b97d1636664a', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a01b3c5d-b1b6-40eb-b7d4-b97d1636664a/44a8cc96-f413-4ec1-9fdc-846576d97752.webm', 1, '1037814', 74, now() - interval '56251 seconds'),
  ('c7944d89-cfcf-4361-8ad6-024fb9bfdd50', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a01b3c5d-b1b6-40eb-b7d4-b97d1636664a', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a01b3c5d-b1b6-40eb-b7d4-b97d1636664a/c7944d89-cfcf-4361-8ad6-024fb9bfdd50.webm', 2, '3986789', 72, now() - interval '461373 seconds'),
  ('8a097bbb-6f93-4db0-9b62-c2f71682fb7b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a01b3c5d-b1b6-40eb-b7d4-b97d1636664a', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a01b3c5d-b1b6-40eb-b7d4-b97d1636664a/8a097bbb-6f93-4db0-9b62-c2f71682fb7b.webm', 3, '3432022', 146, now() - interval '254471 seconds'),
  ('29a17d19-70c9-4b57-99b1-5cb4a13cd985', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a01b3c5d-b1b6-40eb-b7d4-b97d1636664a', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a01b3c5d-b1b6-40eb-b7d4-b97d1636664a/29a17d19-70c9-4b57-99b1-5cb4a13cd985.webm', 4, '3827635', 87, now() - interval '103287 seconds'),
  ('caa467de-3549-40d3-8fd2-70feb88523e3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a01b3c5d-b1b6-40eb-b7d4-b97d1636664a', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a01b3c5d-b1b6-40eb-b7d4-b97d1636664a/caa467de-3549-40d3-8fd2-70feb88523e3.webm', 5, '965235', 120, now() - interval '310889 seconds'),
  ('7e17b406-fb85-406b-bff5-2db0055158a6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a057d26a-08e1-4273-be01-7eed9bcd3d52', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a057d26a-08e1-4273-be01-7eed9bcd3d52/7e17b406-fb85-406b-bff5-2db0055158a6.webm', 1, '1714385', 99, now() - interval '490174 seconds'),
  ('758a6543-eafa-4184-867c-f49181ec5656', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a45d49a0-c1e0-4e8f-88df-582af5651e4b', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/a45d49a0-c1e0-4e8f-88df-582af5651e4b/758a6543-eafa-4184-867c-f49181ec5656.webm', 1, '3776921', 168, now() - interval '560414 seconds'),
  ('a5cef5da-f76c-4c1a-8daa-1aa0ef0b30a3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a45d49a0-c1e0-4e8f-88df-582af5651e4b', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/a45d49a0-c1e0-4e8f-88df-582af5651e4b/a5cef5da-f76c-4c1a-8daa-1aa0ef0b30a3.webm', 2, '1070101', 72, now() - interval '447553 seconds'),
  ('f6581f51-f934-4507-85b1-af18c8275c67', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a45d49a0-c1e0-4e8f-88df-582af5651e4b', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/a45d49a0-c1e0-4e8f-88df-582af5651e4b/f6581f51-f934-4507-85b1-af18c8275c67.webm', 3, '3426797', 132, now() - interval '610480 seconds'),
  ('2782deed-5405-44ff-a7f0-65705b972a35', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a45d49a0-c1e0-4e8f-88df-582af5651e4b', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/a45d49a0-c1e0-4e8f-88df-582af5651e4b/2782deed-5405-44ff-a7f0-65705b972a35.webm', 4, '1851015', 103, now() - interval '591598 seconds'),
  ('7a958c59-1964-4d8f-a415-797bc1d2f718', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a45d49a0-c1e0-4e8f-88df-582af5651e4b', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/a45d49a0-c1e0-4e8f-88df-582af5651e4b/7a958c59-1964-4d8f-a415-797bc1d2f718.webm', 5, '1604276', 140, now() - interval '173305 seconds'),
  ('bc2e96a9-b3b4-4a26-90ab-ba3833a6b40d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a54aaf78-8987-4a4a-955b-c3fa12e70638', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/a54aaf78-8987-4a4a-955b-c3fa12e70638/bc2e96a9-b3b4-4a26-90ab-ba3833a6b40d.webm', 1, '3594326', 158, now() - interval '6362 seconds'),
  ('5e23909a-18e5-4e30-a5a6-e31998a90baa', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a54aaf78-8987-4a4a-955b-c3fa12e70638', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/a54aaf78-8987-4a4a-955b-c3fa12e70638/5e23909a-18e5-4e30-a5a6-e31998a90baa.webm', 2, '3245502', 169, now() - interval '84194 seconds'),
  ('415fdd83-a022-4753-bae5-394da3d629b9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a78e505c-45a1-4b1f-90ae-6d9ec502a5d9', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a78e505c-45a1-4b1f-90ae-6d9ec502a5d9/415fdd83-a022-4753-bae5-394da3d629b9.webm', 1, '1615491', 181, now() - interval '380090 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('acfb24dc-cb01-40ea-8227-c7f7a088bacf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a78e505c-45a1-4b1f-90ae-6d9ec502a5d9', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a78e505c-45a1-4b1f-90ae-6d9ec502a5d9/acfb24dc-cb01-40ea-8227-c7f7a088bacf.webm', 2, '3459818', 179, now() - interval '527749 seconds'),
  ('81b54b7a-43c0-4f57-b11b-cc12514ef881', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a78e505c-45a1-4b1f-90ae-6d9ec502a5d9', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a78e505c-45a1-4b1f-90ae-6d9ec502a5d9/81b54b7a-43c0-4f57-b11b-cc12514ef881.webm', 3, '1865272', 129, now() - interval '334584 seconds'),
  ('0c778b7a-4e2c-48c2-aaed-d4b51b64a234', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a78e505c-45a1-4b1f-90ae-6d9ec502a5d9', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/a78e505c-45a1-4b1f-90ae-6d9ec502a5d9/0c778b7a-4e2c-48c2-aaed-d4b51b64a234.webm', 4, '1426265', 47, now() - interval '233334 seconds'),
  ('0b8181da-aa01-4997-b119-dc3aadcf950a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ab031705-7b9b-4f5e-b2f1-578987e2414b', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ab031705-7b9b-4f5e-b2f1-578987e2414b/0b8181da-aa01-4997-b119-dc3aadcf950a.webm', 1, '3022297', 56, now() - interval '182698 seconds'),
  ('18285e9e-bcda-447e-a578-56fb0def8829', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ab031705-7b9b-4f5e-b2f1-578987e2414b', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ab031705-7b9b-4f5e-b2f1-578987e2414b/18285e9e-bcda-447e-a578-56fb0def8829.webm', 2, '685324', 43, now() - interval '222275 seconds'),
  ('875cb9a9-c9f1-4883-aed7-47e1071083ac', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ab031705-7b9b-4f5e-b2f1-578987e2414b', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ab031705-7b9b-4f5e-b2f1-578987e2414b/875cb9a9-c9f1-4883-aed7-47e1071083ac.webm', 3, '2096773', 150, now() - interval '111576 seconds'),
  ('74961120-c0f9-4395-9151-fd1c9d386ae7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ab031705-7b9b-4f5e-b2f1-578987e2414b', 'Vocal guide (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ab031705-7b9b-4f5e-b2f1-578987e2414b/74961120-c0f9-4395-9151-fd1c9d386ae7.webm', 4, '547504', 169, now() - interval '67512 seconds'),
  ('dfd44875-39f7-4519-87b8-b55394ac3855', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'abc7cb6e-bc62-4a97-a037-61ea92869238', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/abc7cb6e-bc62-4a97-a037-61ea92869238/dfd44875-39f7-4519-87b8-b55394ac3855.webm', 1, '2115820', 137, now() - interval '62797 seconds'),
  ('bc8818c4-38a6-41d6-b179-a9695fc043a4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'abc7cb6e-bc62-4a97-a037-61ea92869238', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/abc7cb6e-bc62-4a97-a037-61ea92869238/bc8818c4-38a6-41d6-b179-a9695fc043a4.webm', 2, '2075860', 144, now() - interval '325370 seconds'),
  ('cc116fe5-55f7-42c3-a89b-7eebba440017', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'abc7cb6e-bc62-4a97-a037-61ea92869238', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/abc7cb6e-bc62-4a97-a037-61ea92869238/cc116fe5-55f7-42c3-a89b-7eebba440017.webm', 3, '3116101', 51, now() - interval '235739 seconds'),
  ('46f148ec-bf26-4699-8c9c-74cd9427b6e7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'abe8f644-16c0-4edc-848b-b46ad1d2a23c', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/abe8f644-16c0-4edc-848b-b46ad1d2a23c/46f148ec-bf26-4699-8c9c-74cd9427b6e7.wav', 1, '836381', 66, now() - interval '322098 seconds'),
  ('e02cced6-72e6-4e63-b1f1-ed9deaa7093a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'abe8f644-16c0-4edc-848b-b46ad1d2a23c', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/abe8f644-16c0-4edc-848b-b46ad1d2a23c/e02cced6-72e6-4e63-b1f1-ed9deaa7093a.wav', 2, '1079516', 164, now() - interval '67400 seconds'),
  ('789e73aa-713c-4cc7-9ee0-a8c6032057de', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'acdd14b9-ea6d-43bd-a1fb-d13331140826', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/acdd14b9-ea6d-43bd-a1fb-d13331140826/789e73aa-713c-4cc7-9ee0-a8c6032057de.webm', 1, '2298789', 93, now() - interval '193680 seconds'),
  ('d90ba78a-9593-4231-81a8-a132500ad706', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b1f57bcd-3e24-4f0f-b1bb-ea9642b723d4', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b1f57bcd-3e24-4f0f-b1bb-ea9642b723d4/d90ba78a-9593-4231-81a8-a132500ad706.webm', 1, '3855394', 81, now() - interval '185292 seconds'),
  ('ada5fdc0-4021-445f-bdb1-f393057ac650', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b1f57bcd-3e24-4f0f-b1bb-ea9642b723d4', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b1f57bcd-3e24-4f0f-b1bb-ea9642b723d4/ada5fdc0-4021-445f-bdb1-f393057ac650.webm', 2, '2490214', 28, now() - interval '362568 seconds'),
  ('29d537d9-a4fe-43b8-938c-94106979b4cf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b29d423e-e416-4bc3-a3e6-7a140bd5cd8a', 'Late Night run', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b29d423e-e416-4bc3-a3e6-7a140bd5cd8a/29d537d9-a4fe-43b8-938c-94106979b4cf.webm', 1, '2963966', 119, now() - interval '534468 seconds'),
  ('2a1a4538-d389-4dc0-a9ad-f3deee041261', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'b41c3856-5fa1-485d-acc4-a54f8ccaa71d', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/b41c3856-5fa1-485d-acc4-a54f8ccaa71d/2a1a4538-d389-4dc0-a9ad-f3deee041261.webm', 1, '1196259', 37, now() - interval '324460 seconds'),
  ('9b3af854-f20f-4223-8ebc-5a72e3cb803c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b75cf1fe-b95d-47d9-ba95-2e1b7120640d', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b75cf1fe-b95d-47d9-ba95-2e1b7120640d/9b3af854-f20f-4223-8ebc-5a72e3cb803c.webm', 1, '1354694', 107, now() - interval '575828 seconds'),
  ('8dccf905-040f-4568-ac19-70542bb1516b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b75cf1fe-b95d-47d9-ba95-2e1b7120640d', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b75cf1fe-b95d-47d9-ba95-2e1b7120640d/8dccf905-040f-4568-ac19-70542bb1516b.webm', 2, '533705', 178, now() - interval '537785 seconds'),
  ('341c8084-67cf-453e-8662-08d6a46a8518', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b75cf1fe-b95d-47d9-ba95-2e1b7120640d', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b75cf1fe-b95d-47d9-ba95-2e1b7120640d/341c8084-67cf-453e-8662-08d6a46a8518.webm', 3, '3085677', 53, now() - interval '223467 seconds'),
  ('180b1712-9a87-4a67-958c-c6b83e4c8929', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'b86a322a-ee33-43af-8c0e-f1eb3e243010', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/b86a322a-ee33-43af-8c0e-f1eb3e243010/180b1712-9a87-4a67-958c-c6b83e4c8929.webm', 1, '660630', 175, now() - interval '97923 seconds'),
  ('33188416-7290-4243-a848-8ad70bab2b32', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'b86a322a-ee33-43af-8c0e-f1eb3e243010', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/b86a322a-ee33-43af-8c0e-f1eb3e243010/33188416-7290-4243-a848-8ad70bab2b32.webm', 2, '2736992', 124, now() - interval '185453 seconds'),
  ('dbcc86f1-71ad-4715-b675-ca8040ed6340', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'b86a322a-ee33-43af-8c0e-f1eb3e243010', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/b86a322a-ee33-43af-8c0e-f1eb3e243010/dbcc86f1-71ad-4715-b675-ca8040ed6340.webm', 3, '642582', 53, now() - interval '559434 seconds'),
  ('111e9d7d-0674-45be-8b4b-030cb189d81a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b975ac97-0cd6-4eca-90a2-fe47bc6a93f7', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b975ac97-0cd6-4eca-90a2-fe47bc6a93f7/111e9d7d-0674-45be-8b4b-030cb189d81a.webm', 1, '2931277', 136, now() - interval '191620 seconds'),
  ('adf6f16a-4d7c-4799-89e3-42b5b0734b97', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b975ac97-0cd6-4eca-90a2-fe47bc6a93f7', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b975ac97-0cd6-4eca-90a2-fe47bc6a93f7/adf6f16a-4d7c-4799-89e3-42b5b0734b97.webm', 2, '3376920', 120, now() - interval '557264 seconds'),
  ('5731618d-c72e-4ce6-8a31-c953a1df7b12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b975ac97-0cd6-4eca-90a2-fe47bc6a93f7', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b975ac97-0cd6-4eca-90a2-fe47bc6a93f7/5731618d-c72e-4ce6-8a31-c953a1df7b12.webm', 3, '2970450', 109, now() - interval '365442 seconds'),
  ('eb42b0f1-45ab-41b7-8f40-276f8a04144c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'b975ac97-0cd6-4eca-90a2-fe47bc6a93f7', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/b975ac97-0cd6-4eca-90a2-fe47bc6a93f7/eb42b0f1-45ab-41b7-8f40-276f8a04144c.webm', 4, '2991997', 66, now() - interval '189964 seconds'),
  ('9014c67f-9cc3-4575-ac03-bb331df58da2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba403843-0e4b-4a8c-ab40-c154dd460d16', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba403843-0e4b-4a8c-ab40-c154dd460d16/9014c67f-9cc3-4575-ac03-bb331df58da2.webm', 1, '3009576', 107, now() - interval '494884 seconds'),
  ('4b5e23d0-88e4-459b-9d68-5ad207c01fe3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba403843-0e4b-4a8c-ab40-c154dd460d16', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba403843-0e4b-4a8c-ab40-c154dd460d16/4b5e23d0-88e4-459b-9d68-5ad207c01fe3.webm', 2, '559664', 36, now() - interval '168536 seconds'),
  ('b9296198-5daf-444c-bfe2-101edb397c3c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba403843-0e4b-4a8c-ab40-c154dd460d16', 'Vocal guide (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba403843-0e4b-4a8c-ab40-c154dd460d16/b9296198-5daf-444c-bfe2-101edb397c3c.webm', 3, '2349975', 176, now() - interval '542423 seconds'),
  ('da62faba-dad1-448a-8c6a-38284e521946', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba403843-0e4b-4a8c-ab40-c154dd460d16', 'Vocal guide (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba403843-0e4b-4a8c-ab40-c154dd460d16/da62faba-dad1-448a-8c6a-38284e521946.webm', 4, '3700563', 169, now() - interval '147872 seconds'),
  ('b26c15d4-cc32-4c73-be43-bb7143acba29', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ba403843-0e4b-4a8c-ab40-c154dd460d16', 'Vocal guide (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ba403843-0e4b-4a8c-ab40-c154dd460d16/b26c15d4-cc32-4c73-be43-bb7143acba29.webm', 5, '1692767', 129, now() - interval '442022 seconds'),
  ('14befd11-5f42-4d96-a19b-8c8f0105bda1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ba7d71a2-b411-49f7-ae9c-2e1b77545b62', 'Practice Session', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ba7d71a2-b411-49f7-ae9c-2e1b77545b62/14befd11-5f42-4d96-a19b-8c8f0105bda1.webm', 1, '2886379', 145, now() - interval '518037 seconds'),
  ('3ebfe98f-4010-4310-97c8-b7a2a271dc69', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'bc877986-ebad-44bc-b5c3-f60d47263f6d', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/bc877986-ebad-44bc-b5c3-f60d47263f6d/3ebfe98f-4010-4310-97c8-b7a2a271dc69.webm', 1, '682478', 100, now() - interval '160070 seconds'),
  ('47e15899-c110-42f2-a5e7-40f9e4ed2760', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'bc877986-ebad-44bc-b5c3-f60d47263f6d', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/bc877986-ebad-44bc-b5c3-f60d47263f6d/47e15899-c110-42f2-a5e7-40f9e4ed2760.webm', 2, '3369291', 182, now() - interval '490887 seconds'),
  ('e9db40f6-ecae-4a0e-9918-8c1cacce47a2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'bc877986-ebad-44bc-b5c3-f60d47263f6d', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/bc877986-ebad-44bc-b5c3-f60d47263f6d/e9db40f6-ecae-4a0e-9918-8c1cacce47a2.webm', 3, '1871377', 160, now() - interval '195233 seconds'),
  ('3e947cdc-5414-4fef-b293-c4dc55f9e21f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'bc877986-ebad-44bc-b5c3-f60d47263f6d', 'Slow practice (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/bc877986-ebad-44bc-b5c3-f60d47263f6d/3e947cdc-5414-4fef-b293-c4dc55f9e21f.webm', 4, '2949027', 74, now() - interval '378944 seconds'),
  ('ff2b9a95-39cd-473e-89e1-793da1cb966b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'bc877986-ebad-44bc-b5c3-f60d47263f6d', 'Slow practice (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/bc877986-ebad-44bc-b5c3-f60d47263f6d/ff2b9a95-39cd-473e-89e1-793da1cb966b.webm', 5, '290595', 115, now() - interval '151387 seconds'),
  ('213f28c8-a7db-4bf4-bc9e-f71731817fe9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bdd1801f-559d-4d85-bc25-c0b40c4d17a2', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bdd1801f-559d-4d85-bc25-c0b40c4d17a2/213f28c8-a7db-4bf4-bc9e-f71731817fe9.webm', 1, '2661188', 98, now() - interval '449702 seconds'),
  ('6273146f-caaa-4fbc-9940-368db2bf4b0d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bee8f994-ba8d-45b1-ac19-f05cc93b6661', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bee8f994-ba8d-45b1-ac19-f05cc93b6661/6273146f-caaa-4fbc-9940-368db2bf4b0d.webm', 1, '2678108', 138, now() - interval '291315 seconds'),
  ('afff0f0a-2244-41ca-9e0f-b63a4cace9c5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bee8f994-ba8d-45b1-ac19-f05cc93b6661', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bee8f994-ba8d-45b1-ac19-f05cc93b6661/afff0f0a-2244-41ca-9e0f-b63a4cace9c5.webm', 2, '1257067', 118, now() - interval '115511 seconds'),
  ('cfff5a07-39da-48fa-b42a-3e68feb47757', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'bf40a87b-5b7b-4371-b516-3c429b95a20f', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/bf40a87b-5b7b-4371-b516-3c429b95a20f/cfff5a07-39da-48fa-b42a-3e68feb47757.webm', 1, '1500864', 173, now() - interval '181170 seconds'),
  ('9c135423-b647-472e-ac98-17c1cac06d62', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c029a0c1-b792-4001-9c08-456f47cc0b85', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c029a0c1-b792-4001-9c08-456f47cc0b85/9c135423-b647-472e-ac98-17c1cac06d62.wav', 1, '1571087', 65, now() - interval '76075 seconds'),
  ('2039ce06-eb39-451b-88f9-ab16fc7c7cea', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c029a0c1-b792-4001-9c08-456f47cc0b85', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c029a0c1-b792-4001-9c08-456f47cc0b85/2039ce06-eb39-451b-88f9-ab16fc7c7cea.wav', 2, '1873658', 77, now() - interval '217207 seconds'),
  ('c7c1b09d-7fad-46ee-8a6b-b1560e11578f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c029a0c1-b792-4001-9c08-456f47cc0b85', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c029a0c1-b792-4001-9c08-456f47cc0b85/c7c1b09d-7fad-46ee-8a6b-b1560e11578f.wav', 3, '329067', 70, now() - interval '220251 seconds'),
  ('23e7e9a5-db11-4e84-8128-2d42ad8851b4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c029a0c1-b792-4001-9c08-456f47cc0b85', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c029a0c1-b792-4001-9c08-456f47cc0b85/23e7e9a5-db11-4e84-8128-2d42ad8851b4.wav', 4, '414094', 28, now() - interval '264104 seconds'),
  ('9101044f-bf4c-4e6f-bf0e-05a26de57bb6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c1d7cbee-c745-4b41-92f1-cd1884821cab', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c1d7cbee-c745-4b41-92f1-cd1884821cab/9101044f-bf4c-4e6f-bf0e-05a26de57bb6.webm', 1, '2903238', 186, now() - interval '80439 seconds'),
  ('50c502e6-a4a4-4f00-8b3c-77911ffb6d65', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c1d7cbee-c745-4b41-92f1-cd1884821cab', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c1d7cbee-c745-4b41-92f1-cd1884821cab/50c502e6-a4a4-4f00-8b3c-77911ffb6d65.webm', 2, '2161928', 187, now() - interval '9133 seconds'),
  ('8a1f77d5-eb54-4bfb-9052-756d016ec5fe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c1d7cbee-c745-4b41-92f1-cd1884821cab', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c1d7cbee-c745-4b41-92f1-cd1884821cab/8a1f77d5-eb54-4bfb-9052-756d016ec5fe.webm', 3, '980375', 130, now() - interval '98274 seconds'),
  ('f11d64af-4fc1-4faa-af9c-e965a00f97ba', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c1d7cbee-c745-4b41-92f1-cd1884821cab', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c1d7cbee-c745-4b41-92f1-cd1884821cab/f11d64af-4fc1-4faa-af9c-e965a00f97ba.webm', 4, '2735098', 121, now() - interval '137641 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('7ad8dae6-1f91-43f3-b9ea-1b069e8e6379', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'c1d7cbee-c745-4b41-92f1-cd1884821cab', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/c1d7cbee-c745-4b41-92f1-cd1884821cab/7ad8dae6-1f91-43f3-b9ea-1b069e8e6379.webm', 5, '3035931', 141, now() - interval '406535 seconds'),
  ('f3ad63b8-1a47-4337-a1b6-ac42b201bb54', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c51f0369-5810-4d46-8124-cf1f0d946dd7', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c51f0369-5810-4d46-8124-cf1f0d946dd7/f3ad63b8-1a47-4337-a1b6-ac42b201bb54.webm', 1, '2563730', 113, now() - interval '607089 seconds'),
  ('c11bbf75-524c-472f-9636-94a92d7d61fe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c51f0369-5810-4d46-8124-cf1f0d946dd7', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c51f0369-5810-4d46-8124-cf1f0d946dd7/c11bbf75-524c-472f-9636-94a92d7d61fe.webm', 2, '3717931', 134, now() - interval '381230 seconds'),
  ('4c5d3174-e21f-46d1-b2da-cb2b269a0662', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c51f0369-5810-4d46-8124-cf1f0d946dd7', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c51f0369-5810-4d46-8124-cf1f0d946dd7/4c5d3174-e21f-46d1-b2da-cb2b269a0662.webm', 3, '2340386', 151, now() - interval '382158 seconds'),
  ('ccb2f32b-c540-4b7f-ae25-9c296a328fca', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c51f0369-5810-4d46-8124-cf1f0d946dd7', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c51f0369-5810-4d46-8124-cf1f0d946dd7/ccb2f32b-c540-4b7f-ae25-9c296a328fca.webm', 4, '1174437', 117, now() - interval '613395 seconds'),
  ('e2e8a155-dc12-4802-8195-47d61d15fa38', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c5c28b26-259e-42b6-86bd-096ef185c9b3', 'Slow practice (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c5c28b26-259e-42b6-86bd-096ef185c9b3/e2e8a155-dc12-4802-8195-47d61d15fa38.wav', 1, '2469999', 98, now() - interval '102689 seconds'),
  ('625fec21-787d-429e-863c-f8dc1cc85eb8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c5c28b26-259e-42b6-86bd-096ef185c9b3', 'Slow practice (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c5c28b26-259e-42b6-86bd-096ef185c9b3/625fec21-787d-429e-863c-f8dc1cc85eb8.wav', 2, '1089559', 90, now() - interval '261446 seconds'),
  ('75c40b39-5126-4a92-923b-46473968e528', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'c5c28b26-259e-42b6-86bd-096ef185c9b3', 'Slow practice (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/c5c28b26-259e-42b6-86bd-096ef185c9b3/75c40b39-5126-4a92-923b-46473968e528.wav', 3, '900323', 97, now() - interval '18144 seconds'),
  ('ce60da1c-7f3d-459e-862b-293f3dc07964', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'cb097f6e-dfc4-4b68-96d5-5f049cba9d48', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/cb097f6e-dfc4-4b68-96d5-5f049cba9d48/ce60da1c-7f3d-459e-862b-293f3dc07964.webm', 1, '1620873', 164, now() - interval '74198 seconds'),
  ('5f38ea6c-b09a-4228-a46b-2927a46a0d36', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c/5f38ea6c-b09a-4228-a46b-2927a46a0d36.wav', 1, '2054402', 48, now() - interval '87865 seconds'),
  ('b4148458-57a0-48a5-b534-2822b04bca0a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c/b4148458-57a0-48a5-b534-2822b04bca0a.wav', 2, '2907458', 84, now() - interval '113172 seconds'),
  ('860532ff-5483-4e63-969b-c47bb27bfd48', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c/860532ff-5483-4e63-969b-c47bb27bfd48.wav', 3, '3544660', 67, now() - interval '573372 seconds'),
  ('aa27953b-7121-442d-82f7-b09af7475eb2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ccd664c5-8e0a-4d5f-b10b-4f7014bd6f8c/aa27953b-7121-442d-82f7-b09af7475eb2.wav', 4, '2094856', 130, now() - interval '41555 seconds'),
  ('0c027c7d-618e-41eb-bc62-5e7fbd8de0fe', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdd7610b-48d6-45da-aa44-050cf6795056', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdd7610b-48d6-45da-aa44-050cf6795056/0c027c7d-618e-41eb-bc62-5e7fbd8de0fe.webm', 1, '3039703', 189, now() - interval '521995 seconds'),
  ('bdd224bd-9ec7-4a36-a18c-1d6aeef977d7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdd7610b-48d6-45da-aa44-050cf6795056', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdd7610b-48d6-45da-aa44-050cf6795056/bdd224bd-9ec7-4a36-a18c-1d6aeef977d7.webm', 2, '283361', 110, now() - interval '407236 seconds'),
  ('7fbe68a7-c3fa-4750-983e-169a6c194379', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdd7610b-48d6-45da-aa44-050cf6795056', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdd7610b-48d6-45da-aa44-050cf6795056/7fbe68a7-c3fa-4750-983e-169a6c194379.webm', 3, '2298325', 134, now() - interval '60815 seconds'),
  ('a823825d-dedb-4909-bcb3-4979bad36fb8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdd7610b-48d6-45da-aa44-050cf6795056', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdd7610b-48d6-45da-aa44-050cf6795056/a823825d-dedb-4909-bcb3-4979bad36fb8.webm', 4, '3568167', 175, now() - interval '46121 seconds'),
  ('1dccc394-1ed4-4f97-b3d4-0eca069e0d38', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdd7610b-48d6-45da-aa44-050cf6795056', 'Practice Session (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdd7610b-48d6-45da-aa44-050cf6795056/1dccc394-1ed4-4f97-b3d4-0eca069e0d38.webm', 5, '2173944', 46, now() - interval '520780 seconds'),
  ('a627fdc4-37b1-4465-ac4f-1538aaae9b68', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64/a627fdc4-37b1-4465-ac4f-1538aaae9b68.webm', 1, '721312', 89, now() - interval '275679 seconds'),
  ('2b74ce90-327f-4f1a-b7d9-49f0e80e80d7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64/2b74ce90-327f-4f1a-b7d9-49f0e80e80d7.webm', 2, '3149869', 133, now() - interval '152373 seconds'),
  ('ffffd5e0-d02a-40a6-b4a5-49c8de1bc322', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64/ffffd5e0-d02a-40a6-b4a5-49c8de1bc322.webm', 3, '1468164', 91, now() - interval '513257 seconds'),
  ('7d88a73b-4618-4258-87ff-09980651b47b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64/7d88a73b-4618-4258-87ff-09980651b47b.webm', 4, '2157046', 90, now() - interval '241896 seconds'),
  ('4a2812a1-8f30-4ac7-a86f-b2756672e2c0', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cdebd6a9-d452-4bc0-b7cc-c34b79ce2f64/4a2812a1-8f30-4ac7-a86f-b2756672e2c0.webm', 5, '1676525', 119, now() - interval '299365 seconds'),
  ('b87850f3-f923-4fad-b49a-70965232347f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb0ac87-3f7e-4c51-8864-5e261c2ee870', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb0ac87-3f7e-4c51-8864-5e261c2ee870/b87850f3-f923-4fad-b49a-70965232347f.webm', 1, '2846568', 99, now() - interval '563616 seconds'),
  ('484d875e-e0c8-427a-984d-0f9b782b34b2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb0ac87-3f7e-4c51-8864-5e261c2ee870', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb0ac87-3f7e-4c51-8864-5e261c2ee870/484d875e-e0c8-427a-984d-0f9b782b34b2.webm', 2, '2638165', 106, now() - interval '201938 seconds'),
  ('a0a5057d-eff4-4679-8d15-94a349bbb6e2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb0ac87-3f7e-4c51-8864-5e261c2ee870', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb0ac87-3f7e-4c51-8864-5e261c2ee870/a0a5057d-eff4-4679-8d15-94a349bbb6e2.webm', 3, '884622', 34, now() - interval '249897 seconds'),
  ('3f055028-ac2a-4816-bdc7-66add5d32811', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb0ac87-3f7e-4c51-8864-5e261c2ee870', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb0ac87-3f7e-4c51-8864-5e261c2ee870/3f055028-ac2a-4816-bdc7-66add5d32811.webm', 4, '1797537', 26, now() - interval '594952 seconds'),
  ('90a9edb1-19e2-4834-a812-9ed8d25ac3d5', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ceb0ac87-3f7e-4c51-8864-5e261c2ee870', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ceb0ac87-3f7e-4c51-8864-5e261c2ee870/90a9edb1-19e2-4834-a812-9ed8d25ac3d5.webm', 5, '2947165', 167, now() - interval '319517 seconds'),
  ('c5beb451-d7cb-4e12-8482-bd25f406d58a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cf087aa3-7801-4f55-975e-08c5ec6dd957', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cf087aa3-7801-4f55-975e-08c5ec6dd957/c5beb451-d7cb-4e12-8482-bd25f406d58a.webm', 1, '2783815', 194, now() - interval '56603 seconds'),
  ('c1fcd0a3-7787-479d-956d-8221ee31aeb7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'cfabaea0-7091-4e45-84ee-ec58ac57844a', 'Tempo check', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/cfabaea0-7091-4e45-84ee-ec58ac57844a/c1fcd0a3-7787-479d-956d-8221ee31aeb7.webm', 1, '3126902', 71, now() - interval '570826 seconds'),
  ('28d59fc1-a8df-4f21-bcd9-36e0fdc62807', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd44cee55-2b61-420f-8a24-2b09f52791f6', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d44cee55-2b61-420f-8a24-2b09f52791f6/28d59fc1-a8df-4f21-bcd9-36e0fdc62807.webm', 1, '1314926', 80, now() - interval '32172 seconds'),
  ('8309a366-be7d-45c4-99b0-a37a0142c059', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd44cee55-2b61-420f-8a24-2b09f52791f6', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d44cee55-2b61-420f-8a24-2b09f52791f6/8309a366-be7d-45c4-99b0-a37a0142c059.webm', 2, '3354575', 56, now() - interval '134508 seconds'),
  ('7a68da0d-21e9-453f-90a7-93f6a0eb3ce7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd44cee55-2b61-420f-8a24-2b09f52791f6', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d44cee55-2b61-420f-8a24-2b09f52791f6/7a68da0d-21e9-453f-90a7-93f6a0eb3ce7.webm', 3, '1948032', 98, now() - interval '283245 seconds'),
  ('44aa513b-36f2-4346-8bbc-5e566cb216bf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd44cee55-2b61-420f-8a24-2b09f52791f6', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d44cee55-2b61-420f-8a24-2b09f52791f6/44aa513b-36f2-4346-8bbc-5e566cb216bf.webm', 4, '490686', 57, now() - interval '403230 seconds'),
  ('1da0549d-bc6a-4fde-a877-1ce5f9809022', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'd5270204-8593-416b-94ba-f54a02abb8bc', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/d5270204-8593-416b-94ba-f54a02abb8bc/1da0549d-bc6a-4fde-a877-1ce5f9809022.webm', 1, '3001331', 141, now() - interval '477366 seconds'),
  ('3303b1fc-18fb-40f9-8878-fc1af303ba18', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'd5270204-8593-416b-94ba-f54a02abb8bc', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/d5270204-8593-416b-94ba-f54a02abb8bc/3303b1fc-18fb-40f9-8878-fc1af303ba18.webm', 2, '2582512', 78, now() - interval '356520 seconds'),
  ('54150b9e-20b8-4b7e-8033-d2763ecd8d8a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd6139dc1-c4cc-4223-a1c1-ccf0770d9364', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d6139dc1-c4cc-4223-a1c1-ccf0770d9364/54150b9e-20b8-4b7e-8033-d2763ecd8d8a.webm', 1, '3746133', 75, now() - interval '240467 seconds'),
  ('d3922e15-d668-4f92-8edb-cb3e9d2eaaad', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd6151b2a-d281-4fdb-a98e-4d34951f430a', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d6151b2a-d281-4fdb-a98e-4d34951f430a/d3922e15-d668-4f92-8edb-cb3e9d2eaaad.webm', 1, '3352171', 177, now() - interval '236593 seconds'),
  ('f83fcc4a-8d8c-416f-8ae1-4f00cc5c5fd8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd6905399-9fe9-470f-bfed-222ade0f4e81', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d6905399-9fe9-470f-bfed-222ade0f4e81/f83fcc4a-8d8c-416f-8ae1-4f00cc5c5fd8.webm', 1, '2746425', 125, now() - interval '400051 seconds'),
  ('b8319d6e-8db3-484f-9b31-363b5aa73013', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd6f47594-b2b0-4b68-a843-62513470f14b', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d6f47594-b2b0-4b68-a843-62513470f14b/b8319d6e-8db3-484f-9b31-363b5aa73013.webm', 1, '2483942', 50, now() - interval '221564 seconds'),
  ('bd850665-c909-4ece-9efe-21c99b54db75', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd6f47594-b2b0-4b68-a843-62513470f14b', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d6f47594-b2b0-4b68-a843-62513470f14b/bd850665-c909-4ece-9efe-21c99b54db75.webm', 2, '3187483', 167, now() - interval '407931 seconds'),
  ('a1ddf192-ae61-4422-96b4-0573a863cd35', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd7118e12-2b60-4a4a-ae28-91d4ad664da2', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d7118e12-2b60-4a4a-ae28-91d4ad664da2/a1ddf192-ae61-4422-96b4-0573a863cd35.webm', 1, '947237', 33, now() - interval '561024 seconds'),
  ('ab4a7efc-63b2-4d86-b9af-95796b3c5521', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd7118e12-2b60-4a4a-ae28-91d4ad664da2', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d7118e12-2b60-4a4a-ae28-91d4ad664da2/ab4a7efc-63b2-4d86-b9af-95796b3c5521.webm', 2, '3572377', 67, now() - interval '382656 seconds'),
  ('051d9ea0-3991-40cd-aec5-310057349b88', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd7118e12-2b60-4a4a-ae28-91d4ad664da2', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d7118e12-2b60-4a4a-ae28-91d4ad664da2/051d9ea0-3991-40cd-aec5-310057349b88.webm', 3, '347786', 173, now() - interval '234199 seconds'),
  ('fd9ded94-2a87-4e0b-b191-09db7875df29', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd7118e12-2b60-4a4a-ae28-91d4ad664da2', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d7118e12-2b60-4a4a-ae28-91d4ad664da2/fd9ded94-2a87-4e0b-b191-09db7875df29.webm', 4, '2954284', 189, now() - interval '338375 seconds'),
  ('7f39ed6a-b8fd-4462-a655-e2b34199acf9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd728a8a0-1a68-4d10-8db7-b12c97e8df4c', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d728a8a0-1a68-4d10-8db7-b12c97e8df4c/7f39ed6a-b8fd-4462-a655-e2b34199acf9.webm', 1, '3838441', 44, now() - interval '181193 seconds'),
  ('6c7a6f79-8be7-40e7-9889-d9a160ca512c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd728a8a0-1a68-4d10-8db7-b12c97e8df4c', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d728a8a0-1a68-4d10-8db7-b12c97e8df4c/6c7a6f79-8be7-40e7-9889-d9a160ca512c.webm', 2, '3182232', 112, now() - interval '483595 seconds'),
  ('a6825402-1e82-43b3-9dae-5d059adc4c32', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd728a8a0-1a68-4d10-8db7-b12c97e8df4c', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d728a8a0-1a68-4d10-8db7-b12c97e8df4c/a6825402-1e82-43b3-9dae-5d059adc4c32.webm', 3, '3419347', 153, now() - interval '517628 seconds'),
  ('1e18879f-50e3-4973-a668-c36dc893cb08', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'd728a8a0-1a68-4d10-8db7-b12c97e8df4c', 'Acoustic draft (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/d728a8a0-1a68-4d10-8db7-b12c97e8df4c/1e18879f-50e3-4973-a668-c36dc893cb08.webm', 4, '2284739', 27, now() - interval '28172 seconds'),
  ('d0255e43-e02b-4c04-8f49-bd179a148d4e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd8308d34-9fdf-4ee8-be27-8cc882d4be8b', 'Tempo check (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/d8308d34-9fdf-4ee8-be27-8cc882d4be8b/d0255e43-e02b-4c04-8f49-bd179a148d4e.webm', 1, '376228', 30, now() - interval '238696 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('cee71aee-dd0b-4c28-80f1-f3cb3801ec88', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd8308d34-9fdf-4ee8-be27-8cc882d4be8b', 'Tempo check (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/d8308d34-9fdf-4ee8-be27-8cc882d4be8b/cee71aee-dd0b-4c28-80f1-f3cb3801ec88.webm', 2, '3647547', 113, now() - interval '379404 seconds'),
  ('2b3e2799-72f5-4c27-b594-3284a187ec25', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd8308d34-9fdf-4ee8-be27-8cc882d4be8b', 'Tempo check (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/d8308d34-9fdf-4ee8-be27-8cc882d4be8b/2b3e2799-72f5-4c27-b594-3284a187ec25.webm', 3, '376672', 133, now() - interval '101511 seconds'),
  ('9fbe3bae-ac6a-4149-aa8b-b048aaaf8bd2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd8308d34-9fdf-4ee8-be27-8cc882d4be8b', 'Tempo check (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/d8308d34-9fdf-4ee8-be27-8cc882d4be8b/9fbe3bae-ac6a-4149-aa8b-b048aaaf8bd2.webm', 4, '1997174', 124, now() - interval '86854 seconds'),
  ('272afba8-8305-443d-915b-0d57a0dca8cc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd94b9eb3-fee4-4ec8-82c3-d9d637d2e20e', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d94b9eb3-fee4-4ec8-82c3-d9d637d2e20e/272afba8-8305-443d-915b-0d57a0dca8cc.webm', 1, '2850626', 158, now() - interval '228510 seconds'),
  ('e48f02c6-d663-4a58-a35c-25e821e3f355', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd94b9eb3-fee4-4ec8-82c3-d9d637d2e20e', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d94b9eb3-fee4-4ec8-82c3-d9d637d2e20e/e48f02c6-d663-4a58-a35c-25e821e3f355.webm', 2, '2604887', 69, now() - interval '587454 seconds'),
  ('2b92bdf4-52bd-4382-b8cd-433ee09f5469', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'd94b9eb3-fee4-4ec8-82c3-d9d637d2e20e', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/d94b9eb3-fee4-4ec8-82c3-d9d637d2e20e/2b92bdf4-52bd-4382-b8cd-433ee09f5469.webm', 3, '601594', 73, now() - interval '308486 seconds'),
  ('cd05daec-b236-4063-8cc4-41fb42110266', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'dd16a0d8-ead0-4d95-a047-1d437d4f4070', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/dd16a0d8-ead0-4d95-a047-1d437d4f4070/cd05daec-b236-4063-8cc4-41fb42110266.wav', 1, '3729694', 120, now() - interval '400810 seconds'),
  ('3bae4bac-f9c7-4eca-8ddd-f2647087cd7a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'dd16a0d8-ead0-4d95-a047-1d437d4f4070', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/dd16a0d8-ead0-4d95-a047-1d437d4f4070/3bae4bac-f9c7-4eca-8ddd-f2647087cd7a.wav', 2, '3593503', 106, now() - interval '131733 seconds'),
  ('2d34a345-d45b-4961-ac6d-46c1c8d2b308', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'dd16a0d8-ead0-4d95-a047-1d437d4f4070', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/dd16a0d8-ead0-4d95-a047-1d437d4f4070/2d34a345-d45b-4961-ac6d-46c1c8d2b308.wav', 3, '2444602', 101, now() - interval '114403 seconds'),
  ('5f64b68a-7630-49de-8c79-c4534c69ced1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'dd16a0d8-ead0-4d95-a047-1d437d4f4070', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/dd16a0d8-ead0-4d95-a047-1d437d4f4070/5f64b68a-7630-49de-8c79-c4534c69ced1.wav', 4, '553960', 82, now() - interval '434051 seconds'),
  ('8d220f2f-1c66-4642-befa-3527ea0e1bf9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'df2c6f8f-72f8-4fe7-96cd-b31020cb0946', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/df2c6f8f-72f8-4fe7-96cd-b31020cb0946/8d220f2f-1c66-4642-befa-3527ea0e1bf9.webm', 1, '3371729', 53, now() - interval '20374 seconds'),
  ('059bed7d-3708-41ac-8298-4aa80490a211', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'df2c6f8f-72f8-4fe7-96cd-b31020cb0946', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/df2c6f8f-72f8-4fe7-96cd-b31020cb0946/059bed7d-3708-41ac-8298-4aa80490a211.webm', 2, '3942763', 56, now() - interval '276773 seconds'),
  ('776b7be6-b527-4aac-b9c5-2965d421278d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'df2c6f8f-72f8-4fe7-96cd-b31020cb0946', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/df2c6f8f-72f8-4fe7-96cd-b31020cb0946/776b7be6-b527-4aac-b9c5-2965d421278d.webm', 3, '3436082', 62, now() - interval '114211 seconds'),
  ('5406a4e5-af50-41cd-958e-d3b795a43fa7', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e267d3bb-6a35-43d6-bc1d-9a67f553f904', 'Full run-through', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e267d3bb-6a35-43d6-bc1d-9a67f553f904/5406a4e5-af50-41cd-958e-d3b795a43fa7.webm', 1, '2660400', 72, now() - interval '575067 seconds'),
  ('a1456fc6-fa27-4333-8e68-8805ca06277f', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e29c5bc2-0673-4440-a554-978ec5d23052', 'Vocal guide (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e29c5bc2-0673-4440-a554-978ec5d23052/a1456fc6-fa27-4333-8e68-8805ca06277f.webm', 1, '1083987', 52, now() - interval '445346 seconds'),
  ('38de7aa7-471a-4e56-9afe-727f955cbd02', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e29c5bc2-0673-4440-a554-978ec5d23052', 'Vocal guide (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e29c5bc2-0673-4440-a554-978ec5d23052/38de7aa7-471a-4e56-9afe-727f955cbd02.webm', 2, '2113187', 50, now() - interval '377407 seconds'),
  ('c9e445f0-af60-4df1-a618-267005bbd900', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e4379aa2-e878-445c-8bce-83d89fe784dc', 'First Take', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e4379aa2-e878-445c-8bce-83d89fe784dc/c9e445f0-af60-4df1-a618-267005bbd900.webm', 1, '3536057', 106, now() - interval '516964 seconds'),
  ('3dfa72a7-dcff-43fd-872b-6ad8cc65434a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e54b0960-b372-4c9b-89a5-c988b631b446', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e54b0960-b372-4c9b-89a5-c988b631b446/3dfa72a7-dcff-43fd-872b-6ad8cc65434a.webm', 1, '1328243', 156, now() - interval '477459 seconds'),
  ('56fa3107-ad7e-4fc0-8644-4994ba004e1e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e54b0960-b372-4c9b-89a5-c988b631b446', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e54b0960-b372-4c9b-89a5-c988b631b446/56fa3107-ad7e-4fc0-8644-4994ba004e1e.webm', 2, '1055317', 39, now() - interval '492154 seconds'),
  ('5b578154-aee4-448e-b7ae-8d36914e6c72', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'e6b92368-b3fd-49fe-b9fd-d35e343237b3', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/e6b92368-b3fd-49fe-b9fd-d35e343237b3/5b578154-aee4-448e-b7ae-8d36914e6c72.webm', 1, '1667012', 131, now() - interval '388314 seconds'),
  ('363c820a-887b-4e48-b5d8-f1ca4792e9dd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e94fb3af-6161-44e7-a423-5e43f5da063f', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e94fb3af-6161-44e7-a423-5e43f5da063f/363c820a-887b-4e48-b5d8-f1ca4792e9dd.wav', 1, '2983631', 38, now() - interval '566794 seconds'),
  ('e9a1b1d7-aff2-45eb-a2f7-df0856de0092', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e94fb3af-6161-44e7-a423-5e43f5da063f', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e94fb3af-6161-44e7-a423-5e43f5da063f/e9a1b1d7-aff2-45eb-a2f7-df0856de0092.wav', 2, '2836201', 110, now() - interval '250791 seconds'),
  ('8cf6f9bb-4e14-4f50-8564-93d788ce2feb', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e94fb3af-6161-44e7-a423-5e43f5da063f', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/e94fb3af-6161-44e7-a423-5e43f5da063f/8cf6f9bb-4e14-4f50-8564-93d788ce2feb.wav', 3, '419966', 51, now() - interval '550026 seconds'),
  ('a1ad2800-5941-44a9-a1d6-8e1e9e754f1a', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ea370d3a-385d-412c-8bcf-ecbcc33394a4', 'Slow practice', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ea370d3a-385d-412c-8bcf-ecbcc33394a4/a1ad2800-5941-44a9-a1d6-8e1e9e754f1a.wav', 1, '3605113', 133, now() - interval '477076 seconds'),
  ('653589db-8629-4790-b4b5-4dd770d81086', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ea57a0df-aee7-4c89-a949-eaaa934fd472', 'Acoustic draft (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/ea57a0df-aee7-4c89-a949-eaaa934fd472/653589db-8629-4790-b4b5-4dd770d81086.webm', 1, '2111000', 112, now() - interval '314823 seconds'),
  ('6526e105-87c1-4dfb-ae34-6000b42393a4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ea57a0df-aee7-4c89-a949-eaaa934fd472', 'Acoustic draft (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/ea57a0df-aee7-4c89-a949-eaaa934fd472/6526e105-87c1-4dfb-ae34-6000b42393a4.webm', 2, '1609986', 93, now() - interval '214117 seconds'),
  ('b71f64a4-2c51-4094-aac2-ed18c268fb86', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'ea57a0df-aee7-4c89-a949-eaaa934fd472', 'Acoustic draft (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/ea57a0df-aee7-4c89-a949-eaaa934fd472/b71f64a4-2c51-4094-aac2-ed18c268fb86.webm', 3, '914324', 99, now() - interval '546668 seconds'),
  ('5ebdae78-4e2c-4eda-a618-18c6d785ea86', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ebfd91ea-86df-47ca-8a8b-768bb49801ec', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ebfd91ea-86df-47ca-8a8b-768bb49801ec/5ebdae78-4e2c-4eda-a618-18c6d785ea86.webm', 1, '1862112', 172, now() - interval '98713 seconds'),
  ('1056cae8-a9b0-46cb-beeb-59db3cd2c844', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ebfd91ea-86df-47ca-8a8b-768bb49801ec', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ebfd91ea-86df-47ca-8a8b-768bb49801ec/1056cae8-a9b0-46cb-beeb-59db3cd2c844.webm', 2, '3114732', 92, now() - interval '595470 seconds'),
  ('6e2c88e6-809b-4cce-8d57-0fe413b30378', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ebfd91ea-86df-47ca-8a8b-768bb49801ec', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ebfd91ea-86df-47ca-8a8b-768bb49801ec/6e2c88e6-809b-4cce-8d57-0fe413b30378.webm', 3, '2243949', 126, now() - interval '519279 seconds'),
  ('63b982b3-289b-4ebc-bee7-94c6ffa40935', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ede70618-6ae2-4cb9-a037-d18a055f377a', 'First Take (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ede70618-6ae2-4cb9-a037-d18a055f377a/63b982b3-289b-4ebc-bee7-94c6ffa40935.webm', 1, '2542972', 180, now() - interval '394690 seconds'),
  ('b9291dba-215f-4b3f-9062-3f68045aaee3', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ede70618-6ae2-4cb9-a037-d18a055f377a', 'First Take (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ede70618-6ae2-4cb9-a037-d18a055f377a/b9291dba-215f-4b3f-9062-3f68045aaee3.webm', 2, '1624926', 82, now() - interval '346315 seconds'),
  ('ff7556ea-1c04-4f9e-bec2-7c1470e81bcc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ede70618-6ae2-4cb9-a037-d18a055f377a', 'First Take (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ede70618-6ae2-4cb9-a037-d18a055f377a/ff7556ea-1c04-4f9e-bec2-7c1470e81bcc.webm', 3, '2904008', 186, now() - interval '589025 seconds'),
  ('3cfc3ae3-869b-4c0b-be69-2da3d67f967d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ede70618-6ae2-4cb9-a037-d18a055f377a', 'First Take (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/ede70618-6ae2-4cb9-a037-d18a055f377a/3cfc3ae3-869b-4c0b-be69-2da3d67f967d.webm', 4, '3583466', 35, now() - interval '314028 seconds'),
  ('619508ff-3aed-4581-a8a0-83db78ddb5c9', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'edf22099-c355-49a9-b138-88f0ec66c6d6', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/edf22099-c355-49a9-b138-88f0ec66c6d6/619508ff-3aed-4581-a8a0-83db78ddb5c9.webm', 1, '1481816', 127, now() - interval '24776 seconds'),
  ('cb4b4574-5045-42d2-8c91-f2aa4577672e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'edf22099-c355-49a9-b138-88f0ec66c6d6', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/edf22099-c355-49a9-b138-88f0ec66c6d6/cb4b4574-5045-42d2-8c91-f2aa4577672e.webm', 2, '2741618', 69, now() - interval '470110 seconds'),
  ('af443bc4-5b1c-4b2f-b11b-744ab4bd93a2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'edf22099-c355-49a9-b138-88f0ec66c6d6', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/edf22099-c355-49a9-b138-88f0ec66c6d6/af443bc4-5b1c-4b2f-b11b-744ab4bd93a2.webm', 3, '2777649', 193, now() - interval '307202 seconds'),
  ('6a28b6da-a45a-4012-bce3-f60143b47722', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'ef1b8e69-407d-425e-a981-8e22915852bf', 'Acoustic draft', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11/ef1b8e69-407d-425e-a981-8e22915852bf/6a28b6da-a45a-4012-bce3-f60143b47722.webm', 1, '2573419', 76, now() - interval '163882 seconds'),
  ('cfa4fec4-e9b3-444e-ac98-d3494d133b29', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'effeacf5-e580-49c4-9dcf-a591ac9cba11', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/effeacf5-e580-49c4-9dcf-a591ac9cba11/cfa4fec4-e9b3-444e-ac98-d3494d133b29.webm', 1, '3803670', 92, now() - interval '516744 seconds'),
  ('76899083-2adc-4adc-8c38-53621a98a5bf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'effeacf5-e580-49c4-9dcf-a591ac9cba11', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/effeacf5-e580-49c4-9dcf-a591ac9cba11/76899083-2adc-4adc-8c38-53621a98a5bf.webm', 2, '748043', 100, now() - interval '605013 seconds'),
  ('57884003-340f-48b0-a570-78148793115e', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'effeacf5-e580-49c4-9dcf-a591ac9cba11', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/effeacf5-e580-49c4-9dcf-a591ac9cba11/57884003-340f-48b0-a570-78148793115e.webm', 3, '2399814', 181, now() - interval '89399 seconds'),
  ('b08b8c52-d5c9-45f1-9a0f-733436f88f46', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'effeacf5-e580-49c4-9dcf-a591ac9cba11', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/effeacf5-e580-49c4-9dcf-a591ac9cba11/b08b8c52-d5c9-45f1-9a0f-733436f88f46.webm', 4, '1529450', 64, now() - interval '360421 seconds'),
  ('bf885313-9a39-4b93-a5d5-4d9867da3a7c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'effeacf5-e580-49c4-9dcf-a591ac9cba11', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/effeacf5-e580-49c4-9dcf-a591ac9cba11/bf885313-9a39-4b93-a5d5-4d9867da3a7c.webm', 5, '1005744', 147, now() - interval '95711 seconds'),
  ('c2bdbefa-a2cc-44f2-af54-6e454f9ff1db', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'f6f42ddc-4b47-40b0-af61-1fdef38aff25', 'Practice Session (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/f6f42ddc-4b47-40b0-af61-1fdef38aff25/c2bdbefa-a2cc-44f2-af54-6e454f9ff1db.webm', 1, '710629', 171, now() - interval '547938 seconds'),
  ('248c2bea-e8ee-47c6-a9e4-64dbe36998d2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'f6f42ddc-4b47-40b0-af61-1fdef38aff25', 'Practice Session (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/f6f42ddc-4b47-40b0-af61-1fdef38aff25/248c2bea-e8ee-47c6-a9e4-64dbe36998d2.webm', 2, '3889405', 83, now() - interval '379969 seconds'),
  ('213f3036-819e-470a-b2eb-1ac66d448e24', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'f6f42ddc-4b47-40b0-af61-1fdef38aff25', 'Practice Session (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/f6f42ddc-4b47-40b0-af61-1fdef38aff25/213f3036-819e-470a-b2eb-1ac66d448e24.webm', 3, '901879', 32, now() - interval '394348 seconds'),
  ('477600e3-6ccf-455a-9ac5-7b2115b28de4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'f6f42ddc-4b47-40b0-af61-1fdef38aff25', 'Practice Session (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/f6f42ddc-4b47-40b0-af61-1fdef38aff25/477600e3-6ccf-455a-9ac5-7b2115b28de4.webm', 4, '785764', 161, now() - interval '608181 seconds'),
  ('2f37f079-c243-42b3-bca7-3350740bf09d', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0/2f37f079-c243-42b3-bca7-3350740bf09d.webm', 1, '2010896', 176, now() - interval '452975 seconds'),
  ('12ce305e-a2f4-4d82-82fe-678e1a54bcc4', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0/12ce305e-a2f4-4d82-82fe-678e1a54bcc4.webm', 2, '3222107', 189, now() - interval '233102 seconds'),
  ('33ebd561-53cc-4dc1-9e7d-d43371e25ea8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0/33ebd561-53cc-4dc1-9e7d-d43371e25ea8.webm', 3, '3256776', 118, now() - interval '597303 seconds');
INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, position, file_size_bytes, duration_seconds, created_at) VALUES
  ('7c47b799-265b-4f1f-81a4-cc609e3bfa6b', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0/7c47b799-265b-4f1f-81a4-cc609e3bfa6b.webm', 4, '2519402', 31, now() - interval '168986 seconds'),
  ('0700bc3f-88ee-44c1-a896-29ee887b3557', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12/f6f4f8f4-04ea-4f0a-9d19-e22db2ab44e0/0700bc3f-88ee-44c1-a896-29ee887b3557.webm', 5, '2775557', 80, now() - interval '211799 seconds'),
  ('934ca63a-af81-4e6b-ac5d-0bbcf3a19436', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f6f888d6-4293-4e7c-b6f1-e72e4113db30', 'Full run-through 1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f6f888d6-4293-4e7c-b6f1-e72e4113db30/934ca63a-af81-4e6b-ac5d-0bbcf3a19436.webm', 1, '3425549', 65, now() - interval '98196 seconds'),
  ('a2c47ba3-ac3b-47a1-a322-54a19ac5ff79', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f6f888d6-4293-4e7c-b6f1-e72e4113db30', 'Full run-through 2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f6f888d6-4293-4e7c-b6f1-e72e4113db30/a2c47ba3-ac3b-47a1-a322-54a19ac5ff79.webm', 2, '1918077', 63, now() - interval '261702 seconds'),
  ('bdfd0b2a-7a10-4bb8-8d61-e34979b75eb1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f7be370c-7598-42d9-8c12-a9388c9518e4', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f7be370c-7598-42d9-8c12-a9388c9518e4/bdfd0b2a-7a10-4bb8-8d61-e34979b75eb1.webm', 1, '2152507', 165, now() - interval '438723 seconds'),
  ('2f8a0fef-9966-4e61-87d4-d5b3658e61c2', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f7be370c-7598-42d9-8c12-a9388c9518e4', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f7be370c-7598-42d9-8c12-a9388c9518e4/2f8a0fef-9966-4e61-87d4-d5b3658e61c2.webm', 2, '1475371', 30, now() - interval '538210 seconds'),
  ('368853e5-48ef-4b95-a1f3-4c45e551f355', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f7be370c-7598-42d9-8c12-a9388c9518e4', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f7be370c-7598-42d9-8c12-a9388c9518e4/368853e5-48ef-4b95-a1f3-4c45e551f355.webm', 3, '2021449', 181, now() - interval '399746 seconds'),
  ('7b58bac0-60af-4674-a84d-ebd164879b5c', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f7be370c-7598-42d9-8c12-a9388c9518e4', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f7be370c-7598-42d9-8c12-a9388c9518e4/7b58bac0-60af-4674-a84d-ebd164879b5c.webm', 4, '3775041', 63, now() - interval '446745 seconds'),
  ('917a4d42-23cd-4326-9bc2-993e03cb1645', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f7be370c-7598-42d9-8c12-a9388c9518e4', 'Full run-through (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f7be370c-7598-42d9-8c12-a9388c9518e4/917a4d42-23cd-4326-9bc2-993e03cb1645.webm', 5, '541443', 107, now() - interval '430036 seconds'),
  ('f6015258-98a4-4537-a3a7-1f7e4f21c5f1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f876a867-4477-4131-91a2-ee90cbd036db', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f876a867-4477-4131-91a2-ee90cbd036db/f6015258-98a4-4537-a3a7-1f7e4f21c5f1.webm', 1, '3450873', 95, now() - interval '221501 seconds'),
  ('c6c3f903-b065-4ef0-a6b9-ce0df61c0d40', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f876a867-4477-4131-91a2-ee90cbd036db', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f876a867-4477-4131-91a2-ee90cbd036db/c6c3f903-b065-4ef0-a6b9-ce0df61c0d40.webm', 2, '3836162', 159, now() - interval '601235 seconds'),
  ('a3446ee8-94e3-4b29-88a0-d225f815f2cf', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f876a867-4477-4131-91a2-ee90cbd036db', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f876a867-4477-4131-91a2-ee90cbd036db/a3446ee8-94e3-4b29-88a0-d225f815f2cf.webm', 3, '2262615', 97, now() - interval '434278 seconds'),
  ('e6195063-79fa-4b82-aeb6-9e2c1b1fbad1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f876a867-4477-4131-91a2-ee90cbd036db', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f876a867-4477-4131-91a2-ee90cbd036db/e6195063-79fa-4b82-aeb6-9e2c1b1fbad1.webm', 4, '1807398', 149, now() - interval '133118 seconds'),
  ('a482a67d-ebb7-4a2a-9497-cb759e6c6dd8', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f9db87a1-1763-4786-ac62-e05632507a9a', 'Full run-through (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f9db87a1-1763-4786-ac62-e05632507a9a/a482a67d-ebb7-4a2a-9497-cb759e6c6dd8.webm', 1, '2332511', 98, now() - interval '236804 seconds'),
  ('760a8c1e-24f8-4924-944e-005f6f337768', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f9db87a1-1763-4786-ac62-e05632507a9a', 'Full run-through (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f9db87a1-1763-4786-ac62-e05632507a9a/760a8c1e-24f8-4924-944e-005f6f337768.webm', 2, '3769470', 162, now() - interval '403548 seconds'),
  ('7bc183f4-d9de-4664-b6d4-1f3ef7ddf2ae', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f9db87a1-1763-4786-ac62-e05632507a9a', 'Full run-through (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f9db87a1-1763-4786-ac62-e05632507a9a/7bc183f4-d9de-4664-b6d4-1f3ef7ddf2ae.webm', 3, '3372381', 166, now() - interval '102837 seconds'),
  ('b62c3b53-b0ff-4af8-92ea-470977d1b2fd', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f9db87a1-1763-4786-ac62-e05632507a9a', 'Full run-through (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13/f9db87a1-1763-4786-ac62-e05632507a9a/b62c3b53-b0ff-4af8-92ea-470977d1b2fd.webm', 4, '910081', 159, now() - interval '118616 seconds'),
  ('f16f9315-ea7a-4b5b-9f26-d8fd9adb0464', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'fa62ad60-1726-42ba-8d4a-7f324e6d07c1', 'Late Night run (Take 1)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/fa62ad60-1726-42ba-8d4a-7f324e6d07c1/f16f9315-ea7a-4b5b-9f26-d8fd9adb0464.webm', 1, '2566027', 57, now() - interval '309184 seconds'),
  ('bb7da7d1-623e-4666-a809-b6ee6f320077', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'fa62ad60-1726-42ba-8d4a-7f324e6d07c1', 'Late Night run (Take 2)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/fa62ad60-1726-42ba-8d4a-7f324e6d07c1/bb7da7d1-623e-4666-a809-b6ee6f320077.webm', 2, '1026116', 71, now() - interval '339617 seconds'),
  ('8737fa4c-624b-4c7d-be81-e8ab1a0314fc', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'fa62ad60-1726-42ba-8d4a-7f324e6d07c1', 'Late Night run (Take 3)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/fa62ad60-1726-42ba-8d4a-7f324e6d07c1/8737fa4c-624b-4c7d-be81-e8ab1a0314fc.webm', 3, '1880508', 88, now() - interval '610217 seconds'),
  ('ab6cbfc4-407b-4afc-b4f1-c0f22e6fda74', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'fa62ad60-1726-42ba-8d4a-7f324e6d07c1', 'Late Night run (Take 4)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/fa62ad60-1726-42ba-8d4a-7f324e6d07c1/ab6cbfc4-407b-4afc-b4f1-c0f22e6fda74.webm', 4, '2276398', 27, now() - interval '437387 seconds'),
  ('1b4046a0-6131-4554-876a-a5e960fd65a6', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'fa62ad60-1726-42ba-8d4a-7f324e6d07c1', 'Late Night run (Take 5)', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14/fa62ad60-1726-42ba-8d4a-7f324e6d07c1/1b4046a0-6131-4554-876a-a5e960fd65a6.webm', 5, '3750912', 112, now() - interval '35046 seconds');

-- Recently viewed (24)
INSERT INTO public.song_views (user_id, song_id, viewed_at) VALUES
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '11b4a8a8-640a-4227-ba30-a126526784de', now() - interval '458207 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '49ac0253-13b4-480d-b76c-c46c4fd9dd06', now() - interval '535283 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '6cfcd020-de73-4957-9306-bc58d291b48a', now() - interval '77034 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'cd527dee-54d7-44bc-a5a4-6073b784a9f0', now() - interval '221247 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'd11719c3-bcec-4937-9687-beed71bc7360', now() - interval '526332 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'f28a79a0-024d-4b3b-97d5-ceda0ff755fa', now() - interval '755717 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'fd0ef106-068b-4d00-8f25-4b36d138b00b', now() - interval '861464 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '11b4a8a8-640a-4227-ba30-a126526784de', now() - interval '855619 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '1e120ee0-bd36-44fe-abdd-7a22f1debb3e', now() - interval '475068 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '26115010-d4d4-4398-8477-d04f43f7a29a', now() - interval '793314 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '30af1384-ed47-4372-9717-a9797a104d52', now() - interval '425636 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '4d1b4e81-7837-494f-849f-dc0cae51c8f9', now() - interval '377638 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '50ae6402-88c7-4214-a0d6-c4c0896b3e42', now() - interval '568274 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '5d9969b9-beb9-4f84-a73c-9f396c342ead', now() - interval '728801 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6b388904-d7ae-47e2-abf8-20d4b0e0f668', now() - interval '91449 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '6dfb4524-b7d1-46a2-a826-ae2805b661be', now() - interval '124780 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '961b015b-a2cc-4f16-bbd9-4c60bc31b5e5', now() - interval '255319 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a7d23501-363b-4d87-8a46-cef2353c1cc0', now() - interval '375586 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'befe5b19-b7e2-4f29-ba0e-2841084b85b1', now() - interval '620776 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ddfc5a12-f96f-4b50-99d0-026b98d36458', now() - interval '443501 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'e0a735ad-18da-4b74-857d-63a8b4dc3a4e', now() - interval '123877 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'ec4bfebd-89f3-49a6-a4a0-402d5458a1a8', now() - interval '519723 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'f234653d-22e8-46c4-a3b7-4d27e02be996', now() - interval '297467 seconds'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'fd0ef106-068b-4d00-8f25-4b36d138b00b', now() - interval '553789 seconds')
ON CONFLICT (user_id, song_id) DO NOTHING;

