import { supabase } from '@/lib/supabase';

export const fetchInquiries = async () => {
  const { data, error } = await supabase.from('contact_inquiries').select('*');
  if (error) {
    throw new Error(error.message);
  }
  return data;
};