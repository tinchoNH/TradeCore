import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Trade, TradingRule, TradingSessionRecord } from '../lib/types';
import { toast } from '../components/shared/Toast';

export function useTrades(filters?: { from?: string; to?: string }) {
  const { user } = useAuth();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    let q = supabase
      .from('trades')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false })
      .order('hora_entrada', { ascending: false });

    if (filters?.from) q = q.gte('fecha', filters.from);
    if (filters?.to) q = q.lte('fecha', filters.to);

    const { data, error } = await q;
    if (!error && data) setTrades(data as Trade[]);
    setLoading(false);
  }, [user, filters?.from, filters?.to]);

  useEffect(() => { fetch(); }, [fetch]);

  const add = async (trade: Omit<Trade, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return null;
    const { data, error } = await supabase
      .from('trades')
      .insert({ ...trade, user_id: user.id })
      .select()
      .single();
    if (error) { toast.error('Error al guardar el trade'); return null; }
    toast.success('Trade registrado correctamente');
    await fetch();
    return data as Trade;
  };

  const update = async (id: string, changes: Partial<Trade>) => {
    const { error } = await supabase
      .from('trades')
      .update({ ...changes, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) { toast.error('Error al actualizar'); return; }
    toast.success('Trade actualizado');
    await fetch();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from('trades').delete().eq('id', id);
    if (error) { toast.error('Error al eliminar'); return; }
    toast.success('Trade eliminado');
    await fetch();
  };

  return { trades, loading, refetch: fetch, add, update, remove };
}

export function useTradingRules() {
  const { user } = useAuth();
  const [rules, setRules] = useState<TradingRule[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('trading_rules')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at');
    if (data) setRules(data as TradingRule[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const upsert = async (rule: Partial<TradingRule>) => {
    if (!user) return;
    const payload = { ...rule, user_id: user.id };
    if (rule.id) {
      await supabase.from('trading_rules').update(payload).eq('id', rule.id);
    } else {
      await supabase.from('trading_rules').insert(payload);
    }
    toast.success('Regla guardada');
    await fetch();
  };

  const toggle = async (id: string, activa: boolean) => {
    await supabase.from('trading_rules').update({ activa }).eq('id', id);
    setRules((prev) => prev.map((r) => r.id === id ? { ...r, activa } : r));
  };

  const remove = async (id: string) => {
    await supabase.from('trading_rules').delete().eq('id', id);
    toast.success('Regla eliminada');
    await fetch();
  };

  const incrementBroken = async (id: string) => {
    const rule = rules.find((r) => r.id === id);
    if (!rule) return;
    await supabase.from('trading_rules').update({ veces_rota: rule.veces_rota + 1 }).eq('id', id);
    await fetch();
  };

  return { rules, loading, refetch: fetch, upsert, toggle, remove, incrementBroken };
}

export function useTradingSessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<TradingSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('trading_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false })
      .limit(60);
    if (data) setSessions(data as TradingSessionRecord[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const upsert = async (session: Omit<TradingSessionRecord, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    const { error } = await supabase.from('trading_sessions').upsert(
      { ...session, user_id: user.id },
      { onConflict: 'user_id,fecha' }
    );
    if (error) { toast.error('Error al guardar sesión'); return; }
    toast.success('Sesión guardada');
    await fetch();
  };

  return { sessions, loading, refetch: fetch, upsert };
}
