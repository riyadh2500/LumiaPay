-- Storage policies for P2P merchant documents
-- This ensures secure access control for uploaded verification documents

-- Create storage bucket for merchant documents (if not exists via API)
-- Note: Bucket creation is handled in the API route, but we define policies here

-- Allow authenticated users to upload their own documents
CREATE POLICY "Users can upload their own merchant documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'p2p-merchant-docs' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to view their own documents
CREATE POLICY "Users can view their own merchant documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'p2p-merchant-docs'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow admins to view all merchant documents (for verification)
-- Note: Admin role check would need to be implemented in your auth system
-- For now, we'll keep it simple and only allow owners to access

-- Allow users to delete their own documents if needed
CREATE POLICY "Users can delete their own merchant documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'p2p-merchant-docs'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Add helpful comment
COMMENT ON POLICY "Users can upload their own merchant documents" ON storage.objects IS 
'Allows authenticated users to upload verification documents (National ID, Selfie) to their own folder in p2p-merchant-docs bucket';
