import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://wobnwchodzgsofpybztg.supabase.co";
const supabaseKey = "sb_publishable_JgD3W7_LA5OLvE_j2GzgSw_4vBaKN7N";

export const supabase = createClient(supabaseUrl, supabaseKey);
