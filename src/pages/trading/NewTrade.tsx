import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Star, Upload, X } from 'lucide-react';
import { useTrades } from '../../hooks/useTrading';
import { Button, Card, FormField, Input, Select, Textarea, SectionTitle } from '../../components/shared/UI';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type {
  TradeDirection, AccountType, TradeResult, EmotionPre, EmotionPost,
  EmotionalBalance, ExitReason, Timeframe
} from '../../lib/types';

const EMOTIONS_PRE: EmotionPre[] = ['Sereno', 'Ansioso', 'Confiado', 'Dudando', 'Sobreexcitado', 'Cansado', 'Enfocado', 'Frustrado'];
const EMOTIONS_POST: EmotionPost[] = [...EMOTIONS_PRE, 'Aliviado', 'Arrepentido', 'Satisfecho', 'Neutral', 'Enojado'];

const EMOTION_EMOJI: Record<string, string> = {
  Sereno: '😌', Ansioso: '😰', Confiado: '😎', Dudando: '🤔',
  Sobreexcitado: '🤩', Cansado: '😴', Enfocado: '🎯', Frustrado: '😤',
  Aliviado: '😮‍💨', Arrepentido: '😔', Satisfecho: '😊', Neutral: '😐', Enojado: '😡',
};

const INITIAL = {
  fecha: new Date().toISOString().split('T')[0],
  hora_entrada: '',
  hora_salida: '',
  instrumento: 'MES',
  tipo_cuenta: 'Demo' as AccountType,
  nombre_cuenta: '',
  direccion: 'Long' as TradeDirection,
  cantidad: 1,
  precio_entrada: 0,
  precio_salida: 0,
  stop_loss: 0,
  take_profit: 0,
  resultado_puntos: 0,
  resultado_usd: 0,
  comision: 0.62,
  resultado_neto_usd: 0,
  resultado_tipo: 'Profit' as TradeResult,
  setup: '',
  razon_entrada: '',
  timeframe: '5m' as Timeframe,
  sesion: 'New York Open',
  contexto_macro: '',
  sentimiento_pre: 'Sereno' as EmotionPre,
  sentimiento_pre_intensidad: 3,
  sentimiento_pre_notas: '',
  sentimiento_durante: 'Sereno' as EmotionPre,
  sentimiento_durante_intensidad: 3,
  sentimiento_durante_notas: '',
  sentimiento_post: 'Neutral' as EmotionPost,
  sentimiento_post_intensidad: 3,
  sentimiento_post_notas: '',
  balance_emocional: 'Neutro' as EmotionalBalance,
  siguio_el_plan: true,
  razon_salida: 'Stop loss' as ExitReason,
  sobreopero: false,
  revenge_trade: false,
  calidad_entrada: 3,
  calidad_salida: 3,
  aprendizaje: '',
  errores: '',
  que_haria_diferente: '',
  imagenes: [] as string[],
};

function EmotionPicker({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((e) => (
        <button
          key={e}
          type="button"
          onClick={() => onChange(e)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-all ${
            value === e
              ? 'bg-purple-700/40 border-purple-500 text-purple-200'
              : 'bg-gray-700 border-gray-600 text-gray-400 hover:border-gray-500 hover:text-gray-200'
          }`}
        >
          <span>{EMOTION_EMOJI[e] || ''}</span>
          {e}
        </button>
      ))}
    </div>
  );
}

function IntensitySlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range" min={1} max={5} value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="flex-1 accent-purple-500"
      />
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`w-2 h-2 rounded-full ${i <= value ? 'bg-purple-500' : 'bg-gray-700'}`} />
        ))}
      </div>
      <span className="text-sm text-purple-300 font-medium w-4">{value}</span>
    </div>
  );
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" onClick={() => onChange(i)}>
          <Star size={20} className={i <= value ? 'text-amber-400 fill-amber-400' : 'text-gray-600'} />
        </button>
      ))}
    </div>
  );
}

function ConfirmBehavior({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const [pendingTrue, setPendingTrue] = useState(false);

  return (
    <div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => { if (!value) setPendingTrue(true); else onChange(false); }}
          className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
            value ? 'bg-red-700 border-red-600 text-white' : 'bg-gray-700 border-gray-600 text-gray-400 hover:text-white'
          }`}
        >
          Sí
        </button>
        <button
          type="button"
          onClick={() => { onChange(false); setPendingTrue(false); }}
          className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
            !value ? 'bg-gray-600 border-gray-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-400 hover:text-white'
          }`}
        >
          No
        </button>
      </div>
      {pendingTrue && !value && (
        <div className="mt-3 p-3 bg-red-900/40 border border-red-700 rounded-lg">
          <div className="flex items-start gap-2 mb-2">
            <AlertTriangle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-300"><strong>Atención:</strong> {label}</p>
          </div>
          <div className="flex gap-2 mt-2">
            <Button variant="secondary" size="sm" onClick={() => setPendingTrue(false)}>Cancelar</Button>
            <Button variant="danger" size="sm" onClick={() => { onChange(true); setPendingTrue(false); }}>Confirmar</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function NewTrade() {
  const { add } = useTrades();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (k: string, v: unknown) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      // Auto-calcular resultado
      if (['precio_entrada', 'precio_salida', 'cantidad', 'comision', 'direccion'].includes(k)) {
        const entrada = k === 'precio_entrada' ? (v as number) : next.precio_entrada;
        const salida = k === 'precio_salida' ? (v as number) : next.precio_salida;
        const cant = k === 'cantidad' ? (v as number) : next.cantidad;
        const dir = k === 'direccion' ? (v as string) : next.direccion;
        const com = k === 'comision' ? (v as number) : next.comision;

        const puntos = dir === 'Long' ? salida - entrada : entrada - salida;
        // MES: $5/punto, MNQ: $2/punto, ES: $50/punto, NQ: $20/punto
        const multiplier = next.instrumento === 'MNQ' ? 2 : next.instrumento === 'ES' ? 50 : next.instrumento === 'NQ' ? 20 : 5;
        const bruto = puntos * cant * multiplier;
        next.resultado_puntos = puntos;
        next.resultado_usd = bruto;
        next.resultado_neto_usd = bruto - com;
        next.resultado_tipo = bruto > 0 ? 'Profit' : bruto < 0 ? 'Stop' : 'Breakeven';
      }
      return next;
    });
  };

  const handleImageUpload = async (files: FileList) => {
    if (!user) return;
    setUploading(true);
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, 3 - form.imagenes.length)) {
      const path = `${user.id}/${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage.from('trade-screenshots').upload(path, file);
      if (!error && data) {
        const { data: urlData } = supabase.storage.from('trade-screenshots').getPublicUrl(path);
        urls.push(urlData.publicUrl);
      }
    }
    setForm((prev) => ({ ...prev, imagenes: [...prev.imagenes, ...urls].slice(0, 3) }));
    setUploading(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    await add(form);
    setLoading(false);
    navigate('/trading/history');
  };

  const steps = ['Operación', 'Contexto', 'Sentimientos', 'Evaluación'];

  return (
    <div className="max-w-2xl mx-auto">
      <SectionTitle>Registrar Trade</SectionTitle>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-6">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${
              i < step ? 'bg-emerald-600 text-white' : i === step ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-500'
            }`}>{i + 1}</div>
            <span className={`text-xs hidden sm:inline ${i === step ? 'text-white' : 'text-gray-500'}`}>{s}</span>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-emerald-600' : 'bg-gray-700'}`} />}
          </div>
        ))}
      </div>

      {/* Paso 1: La operación */}
      {step === 0 && (
        <Card>
          <h3 className="font-semibold text-white mb-4">La operación</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Fecha">
              <Input type="date" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} />
            </FormField>
            <FormField label="Instrumento">
              <Select value={form.instrumento} onChange={(e) => set('instrumento', e.target.value)}>
                {['MES', 'MNQ', 'ES', 'NQ', 'otro'].map((i) => <option key={i}>{i}</option>)}
              </Select>
            </FormField>
            <FormField label="Hora entrada">
              <Input type="time" value={form.hora_entrada} onChange={(e) => set('hora_entrada', e.target.value)} />
            </FormField>
            <FormField label="Hora salida">
              <Input type="time" value={form.hora_salida} onChange={(e) => set('hora_salida', e.target.value)} />
            </FormField>
            <FormField label="Tipo de cuenta">
              <Select value={form.tipo_cuenta} onChange={(e) => set('tipo_cuenta', e.target.value)}>
                {['Real', 'Demo', 'Fondeo', 'Simulacion'].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </FormField>
            <FormField label="Nombre de cuenta">
              <Input value={form.nombre_cuenta} onChange={(e) => set('nombre_cuenta', e.target.value)} placeholder="Apex-123" />
            </FormField>
            <FormField label="Dirección">
              <div className="flex gap-2">
                {(['Long', 'Short'] as TradeDirection[]).map((d) => (
                  <button key={d} type="button" onClick={() => set('direccion', d)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.direccion === d
                        ? d === 'Long' ? 'bg-emerald-700 border-emerald-600 text-white' : 'bg-red-700 border-red-600 text-white'
                        : 'bg-gray-700 border-gray-600 text-gray-400'
                    }`}
                  >{d === 'Long' ? '↑ Long' : '↓ Short'}</button>
                ))}
              </div>
            </FormField>
            <FormField label="Contratos">
              <Input type="number" min="1" value={form.cantidad} onChange={(e) => set('cantidad', parseInt(e.target.value) || 1)} />
            </FormField>
            <FormField label="Precio entrada">
              <Input type="number" step="0.25" value={form.precio_entrada || ''} onChange={(e) => set('precio_entrada', parseFloat(e.target.value) || 0)} />
            </FormField>
            <FormField label="Precio salida">
              <Input type="number" step="0.25" value={form.precio_salida || ''} onChange={(e) => set('precio_salida', parseFloat(e.target.value) || 0)} />
            </FormField>
            <FormField label="Stop Loss">
              <Input type="number" step="0.25" value={form.stop_loss || ''} onChange={(e) => set('stop_loss', parseFloat(e.target.value) || 0)} />
            </FormField>
            <FormField label="Take Profit">
              <Input type="number" step="0.25" value={form.take_profit || ''} onChange={(e) => set('take_profit', parseFloat(e.target.value) || 0)} />
            </FormField>
            <FormField label="Comisión (USD)">
              <Input type="number" step="0.01" value={form.comision} onChange={(e) => set('comision', parseFloat(e.target.value) || 0)} />
            </FormField>
          </div>

          {/* Resultado calculado */}
          <div className="mt-4 p-4 bg-gray-700/50 rounded-xl flex gap-6 items-center">
            <div>
              <p className="text-xs text-gray-500">Puntos</p>
              <p className={`font-mono font-bold text-xl ${form.resultado_puntos >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {form.resultado_puntos >= 0 ? '+' : ''}{form.resultado_puntos.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Bruto</p>
              <p className={`font-mono font-bold text-xl ${form.resultado_usd >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                ${form.resultado_usd.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Neto</p>
              <p className={`font-mono font-bold text-xl ${form.resultado_neto_usd >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                ${form.resultado_neto_usd.toFixed(2)}
              </p>
            </div>
            <div className="ml-auto">
              <p className="text-xs text-gray-500 mb-1">Resultado</p>
              <div className="flex gap-2">
                {(['Profit', 'Stop', 'Breakeven'] as TradeResult[]).map((r) => (
                  <button key={r} type="button" onClick={() => set('resultado_tipo', r)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                      form.resultado_tipo === r
                        ? r === 'Profit' ? 'bg-emerald-700 border-emerald-500 text-white' :
                          r === 'Stop' ? 'bg-red-700 border-red-500 text-white' : 'bg-gray-600 border-gray-500 text-white'
                        : 'bg-gray-700 border-gray-600 text-gray-400'
                    }`}
                  >{r}</button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Paso 2: Contexto */}
      {step === 1 && (
        <Card>
          <h3 className="font-semibold text-white mb-4">El contexto</h3>
          <div className="space-y-4">
            <FormField label="Setup utilizado">
              <Input value={form.setup} onChange={(e) => set('setup', e.target.value)} placeholder="Ej: Breakout apertura, Reversal VWAP, Opening Range..." />
            </FormField>
            <FormField label="Razón de entrada">
              <Textarea rows={3} value={form.razon_entrada} onChange={(e) => set('razon_entrada', e.target.value)} placeholder="¿Por qué entraste en este preciso momento?" />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Timeframe">
                <Select value={form.timeframe} onChange={(e) => set('timeframe', e.target.value)}>
                  {['1m', '3m', '5m', '15m', 'otro'].map((t) => <option key={t}>{t}</option>)}
                </Select>
              </FormField>
              <FormField label="Sesión">
                <Select value={form.sesion} onChange={(e) => set('sesion', e.target.value)}>
                  {['Pre-market', 'New York Open', 'Londres', 'Asia', 'Otra'].map((s) => <option key={s}>{s}</option>)}
                </Select>
              </FormField>
            </div>
            <FormField label="Contexto macro del momento">
              <Textarea rows={2} value={form.contexto_macro} onChange={(e) => set('contexto_macro', e.target.value)} placeholder="¿Había algún evento macro, dato económico, o nivel técnico importante?" />
            </FormField>
          </div>
        </Card>
      )}

      {/* Paso 3: Sentimientos */}
      {step === 2 && (
        <div className="space-y-4">
          {/* Antes */}
          <Card className="border-l-4 border-l-purple-600">
            <h3 className="font-semibold text-purple-300 mb-4">😶 Antes de entrar</h3>
            <FormField label="¿Cómo te sentías antes de apretar el botón?">
              <EmotionPicker value={form.sentimiento_pre} options={EMOTIONS_PRE} onChange={(v) => set('sentimiento_pre', v)} />
            </FormField>
            <FormField label="Intensidad" className="mt-3">
              <IntensitySlider value={form.sentimiento_pre_intensidad} onChange={(v) => set('sentimiento_pre_intensidad', v)} />
            </FormField>
            <FormField label="Describilo con tus palabras" className="mt-3">
              <Textarea rows={2} value={form.sentimiento_pre_notas} onChange={(e) => set('sentimiento_pre_notas', e.target.value)} placeholder="Describí cómo te sentías antes de entrar..." />
            </FormField>
          </Card>

          {/* Durante */}
          <Card className="border-l-4 border-l-blue-600">
            <h3 className="font-semibold text-blue-300 mb-4">⚡ Durante la operación</h3>
            <FormField label="¿Qué emociones aparecieron mientras el trade estaba abierto?">
              <EmotionPicker value={form.sentimiento_durante} options={EMOTIONS_PRE} onChange={(v) => set('sentimiento_durante', v)} />
            </FormField>
            <FormField label="Intensidad" className="mt-3">
              <IntensitySlider value={form.sentimiento_durante_intensidad} onChange={(v) => set('sentimiento_durante_intensidad', v)} />
            </FormField>
            <FormField label="¿Hubo tentación de mover el stop? ¿De cerrar antes?" className="mt-3">
              <Textarea rows={2} value={form.sentimiento_durante_notas} onChange={(e) => set('sentimiento_durante_notas', e.target.value)} placeholder="Describí qué pasó emocionalmente mientras el trade estaba abierto..." />
            </FormField>
          </Card>

          {/* Después */}
          <Card className="border-l-4 border-l-indigo-600">
            <h3 className="font-semibold text-indigo-300 mb-4">🏁 Después de cerrar</h3>
            <FormField label="¿Cómo te sentís ahora que cerró?">
              <EmotionPicker value={form.sentimiento_post} options={EMOTIONS_POST} onChange={(v) => set('sentimiento_post', v)} />
            </FormField>
            <FormField label="Intensidad" className="mt-3">
              <IntensitySlider value={form.sentimiento_post_intensidad} onChange={(v) => set('sentimiento_post_intensidad', v)} />
            </FormField>
            <FormField label="¿El resultado cambió tu estado de ánimo para las próximas operaciones?" className="mt-3">
              <Textarea rows={2} value={form.sentimiento_post_notas} onChange={(e) => set('sentimiento_post_notas', e.target.value)} placeholder="¿Cómo te sentís ahora que cerró el trade?" />
            </FormField>
          </Card>

          {/* Balance emocional */}
          <Card>
            <h3 className="font-semibold text-white mb-2">Balance emocional general</h3>
            <p className="text-xs text-gray-500 mb-4">
              Este campo es <strong className="text-gray-300">independiente del resultado financiero</strong>.
              Un stop respetado con plan es balance emocional POSITIVO. Un profit por sobreoperar es balance emocional NEGATIVO.
            </p>
            <div className="flex gap-3">
              {(['Positivo', 'Neutro', 'Negativo'] as EmotionalBalance[]).map((b) => (
                <button key={b} type="button" onClick={() => set('balance_emocional', b)}
                  className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                    form.balance_emocional === b
                      ? b === 'Positivo' ? 'bg-emerald-800/50 border-emerald-500 text-emerald-300'
                        : b === 'Negativo' ? 'bg-red-800/50 border-red-500 text-red-300'
                        : 'bg-gray-600 border-gray-500 text-gray-200'
                      : 'bg-gray-700 border-gray-600 text-gray-500 hover:border-gray-500'
                  }`}
                >
                  {b === 'Positivo' ? '✅' : b === 'Negativo' ? '❌' : '⚡'} {b}
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Paso 4: Evaluación */}
      {step === 3 && (
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-white mb-4">Evaluación y aprendizaje</h3>
            <div className="space-y-5">
              <FormField label="¿Siguió el plan?">
                <div className="flex gap-2">
                  <button type="button" onClick={() => set('siguio_el_plan', true)} className={`px-6 py-2 rounded-lg text-sm font-medium border transition-colors ${form.siguio_el_plan ? 'bg-emerald-700 border-emerald-600 text-white' : 'bg-gray-700 border-gray-600 text-gray-400'}`}>✓ Sí</button>
                  <button type="button" onClick={() => set('siguio_el_plan', false)} className={`px-6 py-2 rounded-lg text-sm font-medium border transition-colors ${!form.siguio_el_plan ? 'bg-red-700 border-red-600 text-white' : 'bg-gray-700 border-gray-600 text-gray-400'}`}>✗ No</button>
                </div>
              </FormField>

              <FormField label="Razón de salida">
                <Select value={form.razon_salida} onChange={(e) => set('razon_salida', e.target.value)}>
                  {['Stop loss', 'Take profit', 'Manual - buena', 'Manual - miedo', 'Manual - codicia', 'Timeout'].map((r) => <option key={r}>{r}</option>)}
                </Select>
              </FormField>

              <FormField label="¿Fue revenge trade?">
                <ConfirmBehavior
                  label="Los revenge trades son la principal causa de pérdida de cuentas. ¿Confirmás que fue revenge trade?"
                  value={form.revenge_trade}
                  onChange={(v) => set('revenge_trade', v)}
                />
              </FormField>

              <FormField label="¿Sobreoperó?">
                <ConfirmBehavior
                  label="Operar más de lo planificado aumenta significativamente el riesgo de pérdidas acumuladas. ¿Confirmás que sobreoperaste?"
                  value={form.sobreopero}
                  onChange={(v) => set('sobreopero', v)}
                />
              </FormField>

              <FormField label="Calidad de entrada (1-5)">
                <StarRating value={form.calidad_entrada} onChange={(v) => set('calidad_entrada', v)} />
              </FormField>

              <FormField label="Calidad de salida (1-5)">
                <StarRating value={form.calidad_salida} onChange={(v) => set('calidad_salida', v)} />
              </FormField>

              <FormField label="¿Qué aprendiste de este trade?">
                <Textarea rows={2} value={form.aprendizaje} onChange={(e) => set('aprendizaje', e.target.value)} placeholder="Aprendizaje clave..." />
              </FormField>

              <FormField label="¿Qué hiciste mal?">
                <Textarea rows={2} value={form.errores} onChange={(e) => set('errores', e.target.value)} placeholder="Errores identificados..." />
              </FormField>

              <FormField label="¿Qué harías diferente?">
                <Textarea rows={2} value={form.que_haria_diferente} onChange={(e) => set('que_haria_diferente', e.target.value)} placeholder="Próxima vez..." />
              </FormField>

              {/* Imágenes */}
              <FormField label={`Capturas del gráfico (${form.imagenes.length}/3)`}>
                <div className="space-y-2">
                  {form.imagenes.length < 3 && (
                    <label className="flex items-center gap-2 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg cursor-pointer hover:border-gray-500 text-sm text-gray-400 w-fit">
                      <Upload size={14} />
                      {uploading ? 'Subiendo...' : 'Subir imagen'}
                      <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && handleImageUpload(e.target.files)} />
                    </label>
                  )}
                  <div className="flex gap-2 flex-wrap">
                    {form.imagenes.map((url, i) => (
                      <div key={i} className="relative">
                        <img src={url} alt={`Captura ${i + 1}`} className="w-24 h-16 object-cover rounded-lg border border-gray-700" />
                        <button onClick={() => setForm((p) => ({ ...p, imagenes: p.imagenes.filter((_, j) => j !== i) }))}
                          className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-white">
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </FormField>
            </div>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-4">
        {step > 0 ? (
          <Button variant="secondary" onClick={() => setStep(s => s - 1)}>Atrás</Button>
        ) : <div />}
        {step < 3 ? (
          <Button onClick={() => setStep(s => s + 1)}>Siguiente</Button>
        ) : (
          <Button loading={loading} onClick={handleSubmit}>Guardar trade</Button>
        )}
      </div>
    </div>
  );
}
