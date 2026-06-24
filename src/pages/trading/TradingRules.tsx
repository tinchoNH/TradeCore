import { useState } from 'react';
import { Plus, Edit2, ToggleLeft, ToggleRight, AlertTriangle } from 'lucide-react';
import { useTradingRules } from '../../hooks/useTrading';
import { useTrades } from '../../hooks/useTrading';
import { Button, Card, Modal, FormField, Input, Textarea, SectionTitle, Badge } from '../../components/shared/UI';
import type { TradingRule } from '../../lib/types';

const EMPTY: Partial<TradingRule> = { titulo: '', descripcion: '', activa: true, veces_rota: 0 };

export function TradingRules() {
  const { rules, loading, upsert, toggle, remove } = useTradingRules();
  const { trades } = useTrades();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Partial<TradingRule>>(EMPTY);

  // Regla más rota del último mes
  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);
  const lastMonthStr = lastMonth.toISOString().split('T')[0];

  const recentRevenge = trades.filter((t) => t.fecha >= lastMonthStr && t.revenge_trade).length;
  const recentSobre = trades.filter((t) => t.fecha >= lastMonthStr && t.sobreopero).length;

  const openNew = () => { setEditing(EMPTY); setShowModal(true); };
  const openEdit = (r: TradingRule) => { setEditing(r); setShowModal(true); };

  const handleSave = async () => {
    await upsert(editing);
    setShowModal(false);
  };

  return (
    <div>
      <SectionTitle action={<Button onClick={openNew} size="sm"><Plus size={14} />Nueva regla</Button>}>
        Mis Reglas
      </SectionTitle>

      {/* Alertas de comportamiento del mes */}
      {(recentRevenge > 0 || recentSobre > 0) && (
        <div className="mb-4 space-y-2">
          {recentRevenge > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-900/30 border border-red-800 text-red-300 text-sm">
              <AlertTriangle size={14} />
              <span>Regla rota este mes: <strong>Stop perdido = sesión terminada</strong> — {recentRevenge} revenge trade(s)</span>
            </div>
          )}
          {recentSobre > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-900/30 border border-amber-800 text-amber-300 text-sm">
              <AlertTriangle size={14} />
              <span>Regla rota este mes: <strong>Máximo 1 entrada por día</strong> — sobreoperaste {recentSobre} vez/veces</span>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        {rules.map((rule) => (
          <Card key={rule.id} className={`flex items-start gap-4 transition-opacity ${!rule.activa ? 'opacity-50' : ''}`}>
            <button
              onClick={() => toggle(rule.id, !rule.activa)}
              className="flex-shrink-0 mt-0.5 text-gray-400 hover:text-indigo-400 transition-colors"
              title={rule.activa ? 'Desactivar' : 'Activar'}
            >
              {rule.activa
                ? <ToggleRight size={22} className="text-indigo-400" />
                : <ToggleLeft size={22} />}
            </button>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={`font-medium ${rule.activa ? 'text-white' : 'text-gray-500'}`}>{rule.titulo}</span>
                {rule.veces_rota > 0 && (
                  <Badge variant="red" className="text-xs">
                    Rota {rule.veces_rota}x
                  </Badge>
                )}
                {!rule.activa && <Badge variant="gray">Inactiva</Badge>}
              </div>
              {rule.descripcion && (
                <p className="text-sm text-gray-500">{rule.descripcion}</p>
              )}
            </div>

            <button
              onClick={() => openEdit(rule)}
              className="p-1.5 rounded hover:bg-gray-700 text-gray-600 hover:text-white transition-colors flex-shrink-0"
            >
              <Edit2 size={13} />
            </button>
          </Card>
        ))}

        {rules.length === 0 && !loading && (
          <Card className="text-center py-10">
            <p className="text-gray-500 mb-4">No tenés reglas definidas todavía.</p>
            <Button onClick={openNew}><Plus size={14} />Agregar mi primera regla</Button>
          </Card>
        )}
      </div>

      {showModal && (
        <Modal title={editing.id ? 'Editar regla' : 'Nueva regla'} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <FormField label="Título de la regla">
              <Input
                value={editing.titulo || ''}
                onChange={(e) => setEditing({ ...editing, titulo: e.target.value })}
                placeholder="Ej: Máximo 1 entrada por día"
              />
            </FormField>
            <FormField label="Descripción (opcional)">
              <Textarea
                rows={3}
                value={editing.descripcion || ''}
                onChange={(e) => setEditing({ ...editing, descripcion: e.target.value })}
                placeholder="Detallá por qué es importante esta regla..."
              />
            </FormField>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditing({ ...editing, activa: !editing.activa })}
                className="flex-shrink-0 text-gray-400 hover:text-indigo-400 transition-colors"
              >
                {editing.activa
                  ? <ToggleRight size={22} className="text-indigo-400" />
                  : <ToggleLeft size={22} />}
              </button>
              <span className="text-sm text-gray-400">{editing.activa ? 'Regla activa' : 'Regla inactiva'}</span>
            </div>
          </div>
          <div className="flex justify-between mt-6">
            {editing.id && (
              <Button variant="danger" onClick={async () => { await remove(editing.id!); setShowModal(false); }}>
                Eliminar
              </Button>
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
