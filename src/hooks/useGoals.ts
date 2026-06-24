import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { DailyGoal, DailyGoalRecord } from '../lib/types';
import { toast } from '../components/shared/Toast';

export function useDailyGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<DailyGoal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('daily_goals')
      .select('*')
      .eq('user_id', user.id)
      .order('orden');
    if (data) setGoals(data as DailyGoal[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const upsert = async (goal: Partial<DailyGoal>) => {
    if (!user) return;
    const payload = { ...goal, user_id: user.id };
    if (goal.id) {
      await supabase.from('daily_goals').update(payload).eq('id', goal.id);
    } else {
      await supabase.from('daily_goals').insert(payload);
    }
    toast.success('Meta guardada');
    await fetch();
  };

  const remove = async (id: string) => {
    await supabase.from('daily_goals').update({ activa: false }).eq('id', id);
    toast.success('Meta desactivada');
    await fetch();
  };

  const reorder = async (ordered: DailyGoal[]) => {
    setGoals(ordered);
    const updates = ordered.map((g, i) =>
      supabase.from('daily_goals').update({ orden: i + 1 }).eq('id', g.id)
    );
    await Promise.all(updates);
  };

  return { goals, loading, refetch: fetch, upsert, remove, reorder };
}

export function useGoalRecords(fecha: string) {
  const { user } = useAuth();
  const [records, setRecords] = useState<DailyGoalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user || !fecha) return;
    setLoading(true);
    const { data } = await supabase
      .from('daily_goal_records')
      .select('*')
      .eq('user_id', user.id)
      .eq('fecha', fecha);
    if (data) setRecords(data as DailyGoalRecord[]);
    setLoading(false);
  }, [user, fecha]);

  useEffect(() => { fetch(); }, [fetch]);

  const toggle = async (goal_id: string, completada: boolean) => {
    if (!user) return;
    const existing = records.find((r) => r.goal_id === goal_id);
    const hora_completado = completada ? new Date().toTimeString().slice(0, 8) : null;

    if (existing) {
      const { data } = await supabase
        .from('daily_goal_records')
        .update({ completada, hora_completado })
        .eq('id', existing.id)
        .select()
        .single();
      if (data) setRecords((prev) => prev.map((r) => r.id === existing.id ? data as DailyGoalRecord : r));
    } else {
      const { data } = await supabase
        .from('daily_goal_records')
        .insert({ user_id: user.id, goal_id, fecha, completada, hora_completado })
        .select()
        .single();
      if (data) setRecords((prev) => [...prev, data as DailyGoalRecord]);
    }
  };

  const addObservation = async (goal_id: string, observacion: string) => {
    if (!user) return;
    const existing = records.find((r) => r.goal_id === goal_id);
    if (existing) {
      await supabase.from('daily_goal_records').update({ observacion }).eq('id', existing.id);
    } else {
      await supabase.from('daily_goal_records').insert({ user_id: user.id, goal_id, fecha, completada: false, observacion });
    }
    await fetch();
  };

  return { records, loading, refetch: fetch, toggle, addObservation };
}

// Records de un rango de fechas para estadísticas/calendario
export function useGoalRecordsRange(from: string, to: string) {
  const { user } = useAuth();
  const [records, setRecords] = useState<DailyGoalRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('daily_goal_records')
      .select('*')
      .eq('user_id', user.id)
      .gte('fecha', from)
      .lte('fecha', to);
    if (data) setRecords(data as DailyGoalRecord[]);
    setLoading(false);
  }, [user, from, to]);

  useEffect(() => { fetch(); }, [fetch]);

  return { records, loading };
}
