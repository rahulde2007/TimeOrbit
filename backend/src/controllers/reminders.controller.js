import { databaseError } from '../middleware/database-error.js';
import { HttpError } from '../middleware/http-error.js';

export async function listReminders(request, response) {
  const { data, error } = await request.supabase
    .from('reminders')
    .select('*')
    .eq('user_id', request.user.id)
    .order('remind_at', { ascending: true });

  if (error) {
    throw databaseError(error);
  }

  response.json({ data });
}

export async function createReminder(request, response) {
  const { data, error } = await request.supabase
    .from('reminders')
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

export async function getReminder(request, response) {
  const { data, error } = await request.supabase
    .from('reminders')
    .select('*')
    .eq('id', request.params.id)
    .eq('user_id', request.user.id)
    .maybeSingle();

  if (error) {
    throw databaseError(error);
  }

  if (!data) {
    throw new HttpError(404, 'Reminder not found.', 'NOT_FOUND');
  }

  response.json({ data });
}

export async function updateReminder(request, response) {
  const { data, error } = await request.supabase
    .from('reminders')
    .update(request.body)
    .eq('id', request.params.id)
    .eq('user_id', request.user.id)
    .select()
    .maybeSingle();

  if (error) {
    throw databaseError(error);
  }

  if (!data) {
    throw new HttpError(404, 'Reminder not found.', 'NOT_FOUND');
  }

  response.json({ data });
}

export async function deleteReminder(request, response) {
  const { data, error } = await request.supabase
    .from('reminders')
    .delete()
    .eq('id', request.params.id)
    .eq('user_id', request.user.id)
    .select('id')
    .maybeSingle();

  if (error) {
    throw databaseError(error);
  }

  if (!data) {
    throw new HttpError(404, 'Reminder not found.', 'NOT_FOUND');
  }

  response.status(204).end();
}
