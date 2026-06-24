import { useState } from 'react';
import { Plus, Edit2, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useThesisNotes } from '../../hooks/usePortfolio';
import { Button, Card, Modal, FormField, Input, Select, Textarea, Badge, SectionTitle } from '../../components/shared/UI';
import { formatDate, daysSince } from '../../lib/utils';
import type { ThesisNote, ConvictionLevel, TimeHorizon, ThesisStatus } from '../../lib/types';

const EMPTY: Partial<ThesisNote> = {
  ticker: '', titulo: '', razon_entrada: '', condicion_salida: '',
  conviction: 'Media', horizonte: 'Mediano', contenido: '',
  ultima_revision: new Date().toISOString().split('T')[0], estado: 'Vigente',
};

const estadoConfig: Record<ThesisStatus, { color: 'green' | 'amber' | 'gray'; icon: typeof CheckCircle }> = {
  Vigente: { color: 'green', icon: CheckCircle },
  Revisar: { color: 'amber', icon: AlertCircle },
  Cerrada: { color: 'gray', icon: Clock },
};

const conviccionColor: Record<ConvictionLevel, 'green' | 'amber' | 'red'> = {
  Alta: 'green', Media: 'amber', Baja: 'red',
};

export function Thesis() {
  const { notes, loading, upsert, remove } = useThesisNotes();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Partial<ThesisNote>>(EMPTY);
  const [filter, setFilter] = useState<'Todas' | ThesisStatus>('Todas');

  // Ordenar: Revisar primero, luego por ultima_revision ascendente
  const sorted = [...notes]
    .filter((n) => filter === 'Todas' || n.estado === filter)
    .sort((a, b) => {
      if (a.estado === 'Revisar' && b.estado !== 'Revisar') return -1;
      if (b.estado === 'Revisar' && a.estado !== 'Revisar') return 1;
      return a.ultima_revision.localeCompare(b.ultima_revision);
    });

  const openNew = () => { setEditing(EMPTY); setShowModal(true); };
  const openEdit = (n: ThesisNote) => { setEditing(n); setShowModal(true); };

  const handleSave = async () => {
    await upsert({ ...editing, ultima_revision: new Date().toISOString().split('T')[0] } as ThesisNote);
    setShowModal(false);
  };

  const markReviewed = async (n: ThesisNote) => {
    await upsert({ ...n, ultima_revision: new Date().toISOString().split('T')[0], estado: 'Vigente' });
  };

  return (
    <div>
      <SectionTitle action={<Button onClick={openNew} size="sm"><Plus size={14} />Nueva tesis</Button>}>
        Notas de Tesis
      </SectionTitle>

      {/* Filtros */}
      <div className="flex gap-2 mb-4">
        {(['Todas', 'Revisar', 'Vigente', 'Cerrada'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {sorted.map((note) => {
          const cfg = estadoConfig[note.estado];
          const StatusIcon = cfg.icon;
          const dias = daysSince(note.ultima_revision);

          return (
            <Card key={note.id} className={`border-l-4 ${
              note.estado === 'Revisar' ? 'border-l-amber-500' :
              note.estado === 'Vigente' ? 'border-l-emerald-600' : 'border-l-gray-600'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-white text-lg">{note.ticker}</span>
                    <Badge variant={cfg.color}>
                      <StatusIcon size={11} />
                      {note.estado}
                    </Badge>
                    <Badge variant={conviccionColor[note.conviction]}>
                      {note.conviction}
                    </Badge>
                    <Badge variant="gray">{note.horizonte} plazo</Badge>
                  </div>
                  <p className="text-sm font-medium text-gray-300">{note.titulo}</p>
                </div>
                <button onClick={() => openEdit(note)} className="p-1.5 rounded hover:bg-gray-700 text-gray-500 hover:text-white transition-colors">
                  <Edit2 size={14} />
                </button>
              </div>

              <div className="space-y-2 mb-3">
                {note.razon_entrada && (
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Razón de entrada</p>
                    <p className="text-sm text-gray-300">{note.razon_entrada}</p>
                  </div>
                )}
                {note.condicion_salida && (
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Condición de salida</p>
                    <p className="text-sm text-gray-400">{note.condicion_salida}</p>
                  </div>
                )}
                {note.contenido && (
                  <p className="text-sm text-gray-400 border-t border-gray-700 pt-2 mt-2">{note.contenido}</p>
                )}
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock size={11} />
                  Revisada hace {dias} días ({formatDate(note.ultima_revision)})
                  {dias > 30 && <span className="text-amber-400 ml-1">— ¡revisar!</span>}
                </div>
                {note.estado === 'Revisar' && (
                  <Button size="sm" variant="secondary" onClick={() => markReviewed(note)}>
                    Marcar revisada
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
        {sorted.length === 0 && !loading && (
          <div className="col-span-2 text-center py-16 text-gray-600">
            Sin notas de tesis{filter !== 'Todas' ? ` en estado "${filter}"` : ''}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editing.id ? `Editar tesis — ${editing.ticker}` : 'Nueva nota de tesis'} onClose={() => setShowModal(false)} className="max-w-2xl">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Ticker">
                <Input value={editing.ticker || ''} onChange={(e) => setEditing({ ...editing, ticker: e.target.value.toUpperCase() })} />
              </FormField>
              <FormField label="Estado">
                <Select value={editing.estado} onChange={(e) => setEditing({ ...editing, estado: e.target.value as ThesisStatus })}>
                  <option>Vigente</option>
                  <option>Revisar</option>
                  <option>Cerrada</option>
                </Select>
              </FormField>
              <FormField label="Convicción">
                <Select value={editing.conviction} onChange={(e) => setEditing({ ...editing, conviction: e.target.value as ConvictionLevel })}>
                  <option>Alta</option>
                  <option>Media</option>
                  <option>Baja</option>
                </Select>
              </FormField>
              <FormField label="Horizonte">
                <Select value={editing.horizonte} onChange={(e) => setEditing({ ...editing, horizonte: e.target.value as TimeHorizon })}>
                  <option>Corto</option>
                  <option>Mediano</option>
                  <option>Largo</option>
                </Select>
              </FormField>
            </div>
            <FormField label="Título">
              <Input value={editing.titulo || ''} onChange={(e) => setEditing({ ...editing, titulo: e.target.value })} />
            </FormField>
            <FormField label="Razón de entrada">
              <Textarea rows={2} value={editing.razon_entrada || ''} onChange={(e) => setEditing({ ...editing, razon_entrada: e.target.value })} />
            </FormField>
            <FormField label="Condición de salida">
              <Textarea rows={2} value={editing.condicion_salida || ''} onChange={(e) => setEditing({ ...editing, condicion_salida: e.target.value })} />
            </FormField>
            <FormField label="Contenido / Análisis">
              <Textarea rows={4} value={editing.contenido || ''} onChange={(e) => setEditing({ ...editing, contenido: e.target.value })} />
            </FormField>
          </div>
          <div className="flex justify-between mt-6">
            {editing.id && (
              <Button variant="danger" onClick={async () => { await remove(editing.id!); setShowModal(false); }}>Eliminar</Button>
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
