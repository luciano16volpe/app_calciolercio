-- Il Wrap (personale e LEGA WRAPPED) diventa una funzione Premium, configurabile dal SUPERADMIN come le altre.
insert into public.feature_modes(feature, mode) values ('wrap', 'premium')
on conflict (feature) do update set mode = excluded.mode;
