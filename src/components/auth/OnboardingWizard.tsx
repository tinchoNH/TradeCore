import { useState } from 'react';
import { TrendingUp, Briefcase, Target, CheckCircle, ArrowRight } from 'lucide-react';
import { useOnboarding } from '../../hooks/useOnboarding';
import { Button, Input, Label } from '../shared/UI';

interface Props {
  onDone: () => void;
}

export function OnboardingWizard({ onDone }: Props) {
  const { seedPortfolio, seedTrading, seedGoals, markDone } = useOnboarding();
  const [step, setStep] = useState(0);
  const [tipoCambio, setTipoCambio] = useState('1200');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const options = [
    {
      id: 'portfolio',
      icon: Briefcase,
      label: 'Portfolio de inversión',
      desc: 'CEDEARs, ETFs, acciones ARG y FCIs con datos de ejemplo precargados',
      color: 'indigo',
    },
    {
      id: 'trading',
      icon: TrendingUp,
      label: 'Trading Journal',
      desc: 'Reglas predefinidas para scalping en futuros (MES/MNQ)',
      color: 'emerald',
    },
    {
      id: 'goals',
      icon: Target,
      label: 'Metas Diarias',
      desc: 'Hábitos de lectura, ejercicio, revisión de mercado y más',
      color: 'amber',
    },
  ];

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleFinish = async () => {
    setLoading(true);
    const tc = parseFloat(tipoCambio) || 1200;

    if (selected.has('portfolio')) await seedPortfolio(tc);
    if (selected.has('trading')) await seedTrading();
    if (selected.has('goals')) await seedGoals();

    markDone();
    setDone(true);
    setLoading(false);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">¡Listo, empezamos!</h2>
          <p className="text-gray-400 mb-8">Tu TradeCore está configurado y listo para usar.</p>
          <Button onClick={onDone} size="lg" className="w-full">
            Ir al Dashboard <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <TrendingUp size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Bienvenido a TradeCore</h1>
            <p className="text-sm text-gray-500">Configuremos tu espacio de trabajo</p>
          </div>
        </div>

        {step === 0 && (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-2">¿Qué querés cargar?</h2>
            <p className="text-sm text-gray-400 mb-6">
              Podés precargar datos de ejemplo para empezar rápido. Siempre podés editar o agregar tus datos reales después.
            </p>

            <div className="space-y-3 mb-6">
              {options.map(({ id, icon: Icon, label, desc }) => (
                <button
                  key={id}
                  onClick={() => toggle(id)}
                  className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    selected.has(id)
                      ? 'border-indigo-500 bg-indigo-900/20'
                      : 'border-gray-700 bg-gray-700/30 hover:border-gray-600'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    selected.has(id) ? 'bg-indigo-600' : 'bg-gray-700'
                  }`}>
                    <Icon size={18} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-white">{label}</p>
                      {selected.has(id) && <CheckCircle size={16} className="text-indigo-400" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => { markDone(); onDone(); }} className="flex-1">
                Empezar desde cero
              </Button>
              <Button onClick={() => setStep(1)} className="flex-1" disabled={selected.size === 0}>
                Siguiente <ArrowRight size={14} />
              </Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-2">Configuración inicial</h2>
            <p className="text-sm text-gray-400 mb-6">
              Necesitamos el tipo de cambio ARS/USD para calcular el valor del portafolio. Podés actualizarlo cuando quieras.
            </p>

            <div className="mb-6">
              <Label>Tipo de cambio ARS/USD actual</Label>
              <Input
                type="number"
                value={tipoCambio}
                onChange={(e) => setTipoCambio(e.target.value)}
                placeholder="1200"
                min="1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Este valor se usa para convertir posiciones en USD a ARS en el dashboard
              </p>
            </div>

            <div className="bg-gray-700/50 rounded-lg p-4 mb-6">
              <p className="text-sm font-medium text-white mb-2">Vas a cargar:</p>
              <ul className="space-y-1">
                {options.filter((o) => selected.has(o.id)).map((o) => (
                  <li key={o.id} className="flex items-center gap-2 text-sm text-gray-300">
                    <CheckCircle size={14} className="text-emerald-400" />
                    {o.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setStep(0)} className="flex-1">
                Atrás
              </Button>
              <Button onClick={handleFinish} loading={loading} className="flex-1">
                {loading ? 'Cargando...' : 'Configurar TradeCore'}
              </Button>
            </div>
          </div>
        )}

        {/* Step dots */}
        <div className="flex justify-center gap-2 mt-6">
          {[0, 1].map((i) => (
            <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === step ? 'bg-indigo-500' : 'bg-gray-700'}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
