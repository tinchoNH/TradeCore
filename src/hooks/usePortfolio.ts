import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Position, Movement, ThesisNote, DividendRecord, PriceSnapshot } from '../lib/types';
import { toast } from '../components/shared/Toast';

export function usePositions() {
  const { user } = useAuth();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('positions')
      .select('*')
      .eq('user_id', user.id)
      .order('ticker');
    if (!error && data) setPositions(data as Position[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const upsert = async (pos: Partial<Position> & { ticker: string }) => {
    if (!user) return;
    const payload = { ...pos, user_id: user.id };
    if (pos.id) {
      const { error } = await supabase.from('positions').update(payload).eq('id', pos.id);
      if (error) { toast.error('Error al guardar posición'); return; }
    } else {
      const { error } = await supabase.from('positions').insert(payload);
      if (error) { toast.error('Error al guardar posición'); return; }
    }
    toast.success('Posición guardada');
    await fetch();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from('positions').delete().eq('id', id);
    if (error) { toast.error('Error al eliminar'); return; }
    toast.success('Posición eliminada');
    await fetch();
  };

  const updatePrice = async (id: string, precio_actual: number) => {
    await supabase.from('positions').update({ precio_actual, updated_at: new Date().toISOString() }).eq('id', id);
    setPositions((prev) => prev.map((p) => p.id === id ? { ...p, precio_actual } : p));
  };

  return { positions, loading, refetch: fetch, upsert, remove, updatePrice };
}

export function useMovements() {
  const { user } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('movements')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false });
    if (!error && data) setMovements(data as Movement[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const add = async (mov: Omit<Movement, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    const { error } = await supabase.from('movements').insert({ ...mov, user_id: user.id });
    if (error) { toast.error('Error al registrar movimiento'); return; }
    toast.success('Movimiento registrado');
    await fetch();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from('movements').delete().eq('id', id);
    if (error) { toast.error('Error al eliminar'); return; }
    toast.success('Movimiento eliminado');
    await fetch();
  };

  return { movements, loading, refetch: fetch, add, remove };
}

export function useThesisNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<ThesisNote[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('thesis_notes')
      .select('*')
      .eq('user_id', user.id)
      .order('ultima_revision', { ascending: true });
    if (!error && data) setNotes(data as ThesisNote[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const upsert = async (note: Partial<ThesisNote> & { ticker: string }) => {
    if (!user) return;
    const payload = { ...note, user_id: user.id };
    if (note.id) {
      await supabase.from('thesis_notes').update(payload).eq('id', note.id);
    } else {
      await supabase.from('thesis_notes').insert(payload);
    }
    toast.success('Nota guardada');
    await fetch();
  };

  const remove = async (id: string) => {
    await supabase.from('thesis_notes').delete().eq('id', id);
    toast.success('Nota eliminada');
    await fetch();
  };

  return { notes, loading, refetch: fetch, upsert, remove };
}

export function useDividends() {
  const { user } = useAuth();
  const [records, setRecords] = useState<DividendRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('dividend_records')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false });
    if (!error && data) setRecords(data as DividendRecord[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const add = async (record: Omit<DividendRecord, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    const { error } = await supabase.from('dividend_records').insert({ ...record, user_id: user.id });
    if (error) { toast.error('Error al guardar'); return; }
    toast.success('Dividendo registrado');
    await fetch();
  };

  return { records, loading, refetch: fetch, add };
}

export function usePriceSnapshots() {
  const { user } = useAuth();
  const [snapshots, setSnapshots] = useState<PriceSnapshot[]>([]);

  const fetch = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('price_snapshots')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: true })
      .limit(90);
    if (data) setSnapshots(data as PriceSnapshot[]);
  }, [user]);

  useEffect(() => { fetch(); }, [fetch]);

  const addSnapshot = async (valor_total_ars: number, tipo_cambio: number) => {
    if (!user) return;
    const fecha = new Date().toISOString().split('T')[0];
    await supabase.from('price_snapshots').upsert({
      user_id: user.id,
      fecha,
      valor_total_ars,
      tipo_cambio,
    }, { onConflict: 'user_id,fecha' });
    await fetch();
    toast.success('Snapshot registrado');
  };

  return { snapshots, refetch: fetch, addSnapshot };
}
