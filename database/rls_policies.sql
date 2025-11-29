-- Users: Read own, Admin read all
CREATE POLICY "Users can view own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- Channels: Read all (Staff/Admin), Write (Admin only)
CREATE POLICY "Everyone can view channels" ON public.channels
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage channels" ON public.channels
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- Products: Read/Write (Staff/Admin), Delete (Admin only)
CREATE POLICY "Staff and Admin view products" ON public.products
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Staff and Admin insert/update products" ON public.products
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Staff and Admin update products" ON public.products
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can delete products" ON public.products
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- Orders: Read/Write (Staff/Admin), Delete (Admin only)
CREATE POLICY "Staff and Admin view orders" ON public.orders
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Staff and Admin create orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can delete orders" ON public.orders
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- Audit Logs: Insert (All), Read (Admin only)
CREATE POLICY "System can insert logs" ON public.audit_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can view logs" ON public.audit_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN')
  );
