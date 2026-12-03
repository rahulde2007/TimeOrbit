import { databaseError } from '../middleware/database-error.js';

const defaultPreferences = {
  timezone: 'UTC',
  clock_format: '12h',
  theme: 'system',
};

export async function getPreferences(request, response) {
  const { data, error } = await request.supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', request.user.id)
    .maybeSingle();

  if (error) {
    throw databaseError(error);
  }

  response.json({ data: data ?? defaultPreferences });
}

export async function putPreferences(request, response) {
  const { data, error } = await request.supabase
    .from('user_preferences')
    .upsert({
      ...request.body,
      user_id: request.user.id,
    })
    .select()
    .single();

  if (error) {
    throw databaseError(error);
  }

  response.json({ data });
}
