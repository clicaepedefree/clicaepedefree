DROP POLICY IF EXISTS "Public can view restaurant image files" ON storage.objects;

CREATE POLICY "Restaurant owners and admins can view image files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'restaurant-images'
  AND (
    (select auth.uid())::text = (storage.foldername(name))[1]
    OR public.is_super_admin()
  )
);