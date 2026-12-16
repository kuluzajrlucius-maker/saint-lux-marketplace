
import { supabase } from './supabase';

export async function getProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('name');

  if (error) throw error;

  return data ?? [];
}

export async function addProduct(product: {
  name: string;
  category: string;
  description: string;
  price_zmw: number | null;
  city: string;
  supplier_id: string;
}) {
  const { data, error } = await supabase
    .from('products')
    .insert(product)
    .select()
    .single();

  if (error) throw error;

  return data;
}
