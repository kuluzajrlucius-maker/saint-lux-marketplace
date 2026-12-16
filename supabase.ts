
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rarftwkqyghhikuxfaeu.supabase.co';

const supabasePublishableKey = 'sb_publishable_IeR-UghvfXECAHrluvAfFw_UPS00bi2';

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
