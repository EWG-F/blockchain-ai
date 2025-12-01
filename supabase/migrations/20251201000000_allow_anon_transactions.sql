-- Allow anonymous users to create transactions
DROP POLICY IF EXISTS "Authenticated users can create transactions" ON public.transactions;

CREATE POLICY "Everyone can create transactions" 
ON public.transactions 
FOR INSERT 
WITH CHECK (true);
