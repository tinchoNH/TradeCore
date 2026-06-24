import { useState } from 'react';
import { CheckCircle, Circle, Clock, MessageSquare } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useDailyGoals, useGoalRecords } from '../../hooks/useGoals';
import { Card, Button, Modal, Textarea, FormField, SectionTitle, Badge } from '../../components/shared/UI';
import { formatDate } from '../../lib/utils';
import type { DailyGoal } from '../../lib/types';

const today = new Date().toISOString().split('T')[0];

const categoryColor: Record<string, string> = {
  'Desarrollo personal': '#6366f1',
  'Operativa': '#f59e0b',
  'Aprendizaje': '#8b5cf6',
  'Salud': '#10b981',
  'Otro': '#6b7280',
};

function GoalIcon({ name, size = 18, color }: { name: string; size?: number; color?: string }) {
  const Icon = (LucideIcons as Record<string, unknown>)[name] as React.ComponentType<{ size?: number; color?: string }>;
  if (!Icon) return <Circle size={size} color={color} />;
  return <Icon size={size} color={color} />;
}

function GoalCard({ goal, record, onToggle, onObserve }: {
  goal: DailyGoal;
  record?: { completada: boolean; hora_completado?: string | null };
  onToggle: () => void;
  onObserve: () => void;
}) {
  const done = record?.completada ?? false;
  const color = goal.color || categoryColor[goal.categoria] || '#6366f1';

  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200 ${
      done
        ? 'bg-emerald-900/20 border-emerald-700/50'
        : 'bg-gray-800 border-gray-700 hover:border-gray-600'
    }`}>
      {/* Icono */}
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
        <GoalIcon name={goal.icono || 'Target'} size={18} color={color} />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`font-medium ${done ? 'text-emerald-300 line-through decoration-emerald-600' : 'text-white'}`}>
            {goal.nombre}
          </span>
          <Badge variant="gray" className="text-[10px]">{goal.categoria}</Badge>
        </div>
        {goal.duracion_minutos > 0 && (
          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
            <Clock size={10} />{goal.duracion_minutos} min
          </p>
        )}
        {done && record?.hora_completado && (
          <p className="text-xs text-emerald-500 mt-0.5">Completada a las {record.hora_completado.slice(0, 5)}</p>
        )}
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={onObserve}
          className="p-1.5 rounded-lg hover:bg-gray-700 text-gray-500 hover:text-gray-300 transition-colors"
          title="Agregar observación"
        >
          <MessageSquare size={14} />
        </button>
        <button
          onClick={onToggle}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            done ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-gray-700 hover:bg-gray-600 border-2 border-gray-600'
          }`}
          title={done ? 'Desmarcar' : 'Marcar como completa'}
        >
          {done ? <CheckCircle size={16} className="text-white" /> : <Circle size={16} className="text-gray-400" />}
        </button>
      </div>
    </div>
  );
}

export function GoalsToday() {
  const { goals } = useDailyGoals();
  const { records, toggle, addObservation } = useGoalRecords(today);
  const [observing, setObserving] = useState<string | null>(null);
  const [obsText, setObsText] = useState('');

  // Filtrar metas activas que aplican hoy
  const dayOfWeek = new Date().getDay() || 7; // 1=Lunes … 7=Domingo
  const todayGoals = goals.filter((g) => g.activa && (g.dias_semana.length === 0 || g.dias_semana.includes(dayOfWeek)));

  const completed = todayGoals.filter((g) => records.find((r) => r.goal_id === g.id)?.completada);
  const pct = todayGoals.length > 0 ? (completed.length / todayGoals.length) * 100 : 0;

  const handleObserveSave = async () => {
    if (!observing) return;
    await addObservation(observing, obsText);
    setObserving(null);
    setObsText('');
  };

  return (
    <div>
      <SectionTitle>Metas de hoy — {formatDate(today)}</SectionTitle>

      {/* Progreso */}
      <Card className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">{completed.length} de {todayGoals.length} metas completadas</span>
          <span className={`font-bold text-lg ${pct === 100 ? 'text-emerald-400' : pct >= 75 ? 'text-emerald-300' : pct >= 50 ? 'text-amber-300' : 'text-red-400'}`}>
            {Math.round(pct)}%
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full transition-all duration-500 ${
              pct === 100 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {pct === 100 && (
          <p className="text-emerald-400 text-sm font-medium text-center mt-3">
            🎯 ¡Completaste todas las metas del día! Excelente disciplina.
          </p>
        )}
      </Card>

      {/* Lista de metas */}
      <div className="space-y-2">
        {todayGoals.map((goal) => {
          const record = records.find((r) => r.goal_id === goal.id);
          return (
            <GoalCard
              key={goal.id}
              goal={goal}
              record={record}
              onToggle={() => toggle(goal.id, !(record?.completada ?? false))}
              onObserve={() => { setObserving(goal.id); setObsText(record?.observacion || ''); }}
            />
          );
        })}
        {todayGoals.length === 0 && (
          <Card className="text-center py-10">
            <p className="text-gray-500">No hay metas configuradas para hoy.</p>
            <p className="text-sm text-gray-600 mt-1">Configurá tus metas en la sección de Configuración.</p>
          </Card>
        )}
      </div>

      {/* Modal observación */}
      {observing && (
        <Modal title="Agregar observación" onClose={() => setObserving(null)}>
          <p className="text-sm text-gray-400 mb-4">
            Anotá por qué no pudiste completarla o cualquier aclaración sobre esta meta.
          </p>
          <FormField label="Observación">
            <Textarea
              rows={4}
              value={obsText}
              onChange={(e) => setObsText(e.target.value)}
              placeholder="¿Qué pasó hoy con esta meta?"
              autoFocus
            />
          </FormField>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="secondary" onClick={() => setObserving(null)}>Cancelar</Button>
            <Button onClick={handleObserveSave}>Guardar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
