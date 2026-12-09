drop policy if exists "Admin delete booking designs" on storage.objects;
create policy "Admin delete booking designs"
  on storage.objects for delete to authenticated
  using (bucket_id = 'booking-designs');
