import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { SEED_POSITIONS, SEED_THESIS, SEED_TRADING_RULES, SEED_DAILY_GOALS } from '../lib/seedData';
import { toast } from '../components/shared/Toast';

export function useOnboarding() {
  const { user } = useAuth();
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) {
      setNeedsOnboarding(false);
      return;
    }
    const key = `tradecore_onboarded_${user.id}`;
    const done = localStorage.getItem(key);
    setNeedsOnboarding(!done);
  }, [user]);

  const markDone = () => {
    if (!user) return;
    localStorage.setItem(`tradecore_onboarded_${user.id}`, '1');
    setNeedsOnboarding(false);
  };

  const seedPortfolio = async (tipoCambio: number) => {
    if (!user) return;
    const positions = SEED_POSITIONS.map((p) => ({ ...p, user_id: user.id }));
    const thesis = SEED_THESIS.map((t) => ({ ...t, user_id: user.id }));

    await supabase.from('positions').insert(positions);
    await supabase.from('thesis_notes').insert(thesis);

    // Snapshot inicial
    const totalArs = SEED_POSITIONS.reduce((sum, p) => sum + p.cantidad * p.precio_actual, 0);
    await supabase.from('price_snapshots').insert({
      user_id: user.id,
      fecha: new Date().toISOString().split('T')[0],
      valor_total_ars: totalArs,
      tipo_cambio: tipoCambio,
    });

    toast.success('Portafolio de ejemplo cargado');
  };

  const seedTrading = async () => {
    if (!user) return;
    const rules = SEED_TRADING_RULES.map((r) => ({ ...r, user_id: user.id }));
    await supabase.from('trading_rules').insert(rules);
    toast.success('Reglas de trading cargadas');
  };

  const seedGoals = async () => {
    if (!user) return;
    const goals = SEED_DAILY_GOALS.map((g) => ({ ...g, user_id: user.id }));
    await supabase.from('daily_goals').insert(goals);
    toast.success('Metas diarias cargadas');
  };

  return { needsOnboarding, markDone, seedPortfolio, seedTrading, seedGoals };
}
