import { databaseError } from '../middleware/database-error.js';
import { HttpError } from '../middleware/http-error.js';

export async function listAlarms(request, response) {
  const { data, error } = await request.supabase
    .from('alarms')
    .select('*')
    .eq('user_id', request.user.id)
    .order('time_of_day', { ascending: true });

  if (error) {
    throw databaseError(error);
  }

  response.json({ data });
}

export async function createAlarm(request, response) {
  const { data, error } = await request.supabase
    .from('alarms')
    .insert({
      ...request.body,
      user_id: request.user.id,
    })
    .select()
    .single();

  if (error) {
    throw databaseError(error);
  }

  response.status(201).json({ data });
}

export async function getAlarm(request, response) {
  const { data, error } = await request.supabase
    .from('alarms')
    .select('*')
    .eq('id', request.params.id)
    .eq('user_id', request.user.id)
    .maybeSingle();

  if (error) {
    throw databaseError(error);
  }

  if (!data) {
    throw new HttpError(404, 'Alarm not found.', 'NOT_FOUND');
  }

  response.json({ data });
}

export async function updateAlarm(request, response) {
  const { data, error } = await request.supabase
    .from('alarms')
    .update(request.body)
    .eq('id', request.params.id)
    .eq('user_id', request.user.id)
    .select()
    .maybeSingle();

  if (error) {
    throw databaseError(error);
  }

  if (!data) {
    throw new HttpError(404, 'Alarm not found.', 'NOT_FOUND');
  }

  response.json({ data });
}

export async function deleteAlarm(request, response) {
  const { data, error } = await request.supabase
    .from('alarms')
    .delete()
    .eq('id', request.params.id)
    .eq('user_id', request.user.id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw databaseError(error);
  }

  if (!data) {
    throw new HttpError(404, 'Alarm not found.', 'NOT_FOUND');
  }

  response.status(204).end();
}
