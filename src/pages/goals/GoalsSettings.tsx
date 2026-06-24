import { useState } from 'react';
import { Plus, GripVertical, Edit2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { useDailyGoals } from '../../hooks/useGoals';
import { Button, Card, Modal, FormField, Input, Select, SectionTitle, Badge } from '../../components/shared/UI';
import type { DailyGoal, GoalCategory, GoalFrequency } from '../../lib/types';

const DAYS_ES = ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const CATEGORY_BADGE: Record<GoalCategory, 'indigo' | 'amber' | 'purple' | 'green' | 'gray'> = {
  'Desarrollo personal': 'indigo',
  'Operativa': 'amber',
  'Aprendizaje': 'purple',
  'Salud': 'green',
  'Otro': 'gray',
};

const COMMON_ICONS = ['BookOpen', 'Dumbbell', 'TrendingUp', 'Target', 'GraduationCap', 'PieChart', 'Brain', 'Heart', 'Coffee', 'Pencil', 'Music', 'Code', 'Bike', 'Sunset', 'Star'];

const EMPTY: Partial<DailyGoal> = {
  nombre: '', descripcion: '', categoria: 'Desarrollo personal', duracion_minutos: 30,
  frecuencia: 'Diaria', dias_semana: [1, 2, 3, 4, 5, 6, 7], activa: true, icono: 'Target', color: '#6366f1',
};

export function GoalsSettings() {
  const { goals, upsert, remove, reorder } = useDailyGoals();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Partial<DailyGoal>>(EMPTY);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const ordered = Array.from(goals);
    const [moved] = ordered.splice(result.source.index, 1);
    ordered.splice(result.destination.index, 0, moved);
    reorder(ordered);
  };

  const openNew = () => { setEditing({ ...EMPTY, orden: goals.length + 1 }); setShowModal(true); };
  const openEdit = (g: DailyGoal) => { setEditing(g); setShowModal(true); };

  const handleSave = async () => {
    await upsert(editing);
    setShowModal(false);
  };

  const toggleDay = (day: number) => {
    const days = editing.dias_semana || [];
    setEditing({
      ...editing,
      dias_semana: days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort(),
    });
  };

  const setFreq = (freq: GoalFrequency) => {
    const diasMap: Record<GoalFrequency, number[]> = {
      'Diaria': [1, 2, 3, 4, 5, 6, 7],
      'Dias habiles': [1, 2, 3, 4, 5],
      'Personalizada': editing.dias_semana || [1],
    };
    setEditing({ ...editing, frecuencia: freq, dias_semana: diasMap[freq] });
  };

  const GoalIcon = ({ name, color }: { name: string; color?: string }) => {
    const Icon = (LucideIcons as Record<string, unknown>)[name] as React.ComponentType<{ size?: number; color?: string }>;
    if (!Icon) return null;
    return <Icon size={16} color={color} />;
  };

  return (
    <div>
      <SectionTitle action={<Button onClick={openNew} size="sm"><Plus size={14} />Nueva meta</Button>}>
        Configurar Metas
      </SectionTitle>

      <p className="text-sm text-gray-500 mb-4">Arrastrá las metas para reordenarlas.</p>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="goals">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
              {goals.map((goal, index) => (
                <Draggable key={goal.id} draggableId={goal.id} index={index}>
                  {(drag, snapshot) => (
                    <div
                      ref={drag.innerRef}
                      {...drag.draggableProps}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        snapshot.isDragging
                          ? 'bg-gray-700 border-indigo-500 shadow-xl'
                          : `bg-gray-800 border-gray-700 ${!goal.activa ? 'opacity-50' : ''}`
                      }`}
                    >
                      <div {...drag.dragHandleProps} className="text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing">
                        <GripVertical size={16} />
                      </div>

                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${goal.color || '#6366f1'}20` }}>
                        <GoalIcon name={goal.icono || 'Target'} color={goal.color || '#6366f1'} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white truncate">{goal.nombre}</span>
                          <Badge variant={CATEGORY_BADGE[goal.categoria as GoalCategory] || 'gray'} className="text-[10px] flex-shrink-0">{goal.categoria}</Badge>
                          {!goal.activa && <Badge variant="gray" className="text-[10px]">Inactiva</Badge>}
                        </div>
                        <p className="text-xs text-gray-500">
                          {goal.frecuencia === 'Diaria' ? 'Todos los días' :
                           goal.frecuencia === 'Dias habiles' ? 'Días hábiles' :
                           goal.dias_semana.map((d) => DAYS_ES[d]).join(', ')}
                          {goal.duracion_minutos > 0 && ` · ${goal.duracion_minutos} min`}
                        </p>
                      </div>

                      <button onClick={() => openEdit(goal)} className="p-1.5 rounded hover:bg-gray-700 text-gray-600 hover:text-white transition-colors">
                        <Edit2 size={13} />
                      </button>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {goals.length === 0 && (
        <Card className="text-center py-10">
          <p className="text-gray-500 mb-4">No tenés metas configuradas.</p>
          <Button onClick={openNew}><Plus size={14} />Agregar primera meta</Button>
        </Card>
      )}

      {showModal && (
        <Modal title={editing.id ? 'Editar meta' : 'Nueva meta'} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Nombre">
              <Input value={editing.nombre || ''} onChange={(e) => setEditing({ ...editing, nombre: e.target.value })} placeholder="Ej: Lectura" />
            </FormField>
            <FormField label="Categoría">
              <Select value={editing.categoria} onChange={(e) => setEditing({ ...editing, categoria: e.target.value as GoalCategory })}>
                {(['Desarrollo personal', 'Operativa', 'Aprendizaje', 'Salud', 'Otro'] as GoalCategory[]).map((c) => <option key={c}>{c}</option>)}
              </Select>
            </FormField>
            <FormField label="Duración esperada (minutos, 0 = sin límite)">
              <Input type="number" min="0" value={editing.duracion_minutos ?? 30} onChange={(e) => setEditing({ ...editing, duracion_minutos: parseInt(e.target.value) || 0 })} />
            </FormField>
            <FormField label="Frecuencia">
              <div className="flex gap-2">
                {(['Diaria', 'Dias habiles', 'Personalizada'] as GoalFrequency[]).map((f) => (
                  <button key={f} type="button" onClick={() => setFreq(f)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      editing.frecuencia === f ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-400'
                    }`}
                  >{f}</button>
                ))}
              </div>
            </FormField>
            {editing.frecuencia === 'Personalizada' && (
              <FormField label="Días de la semana">
                <div className="flex gap-2 flex-wrap">
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <button key={d} type="button" onClick={() => toggleDay(d)}
                      className={`w-10 h-10 rounded-lg text-xs font-medium border transition-colors ${
                        (editing.dias_semana || []).includes(d)
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-gray-700 border-gray-600 text-gray-400'
                      }`}
                    >{DAYS_ES[d]}</button>
                  ))}
                </div>
              </FormField>
            )}
            <FormField label="Ícono">
              <div className="flex flex-wrap gap-2">
                {COMMON_ICONS.map((name) => {
                  const Icon = (LucideIcons as Record<string, unknown>)[name] as React.ComponentType<{ size?: number }>;
                  if (!Icon) return null;
                  return (
                    <button key={name} type="button" onClick={() => setEditing({ ...editing, icono: name })}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
                        editing.icono === name ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-400 hover:border-gray-500'
                      }`}
                      title={name}
                    >
                      <Icon size={16} />
                    </button>
                  );
                })}
              </div>
            </FormField>
            <FormField label="Color">
              <div className="flex gap-2 flex-wrap">
                {['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#f97316'].map((c) => (
                  <button key={c} type="button" onClick={() => setEditing({ ...editing, color: c })}
                    className={`w-8 h-8 rounded-full border-2 transition-transform ${editing.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            </FormField>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="activa" checked={editing.activa ?? true} onChange={(e) => setEditing({ ...editing, activa: e.target.checked })}
                className="w-4 h-4 accent-indigo-600" />
              <label htmlFor="activa" className="text-sm text-gray-300">Meta activa</label>
            </div>
          </div>
          <div className="flex justify-between mt-6">
            {editing.id && (
              <Button variant="danger" onClick={async () => { await remove(editing.id!); setShowModal(false); }}>Desactivar</Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
              <Button onClick={handleSave}>Guardar</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
