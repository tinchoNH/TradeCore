import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input, Label } from '../shared/UI';

export function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) setError('Email o contraseña incorrectos. Intentá de nuevo.');
    } else {
      const { error } = await signUp(email, password);
      if (error) {
        setError(error.message);
      } else {
        setRegistered(true);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-900/50">
            <TrendingUp size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">TradeCore</h1>
          <p className="text-gray-500 text-sm mt-1">Tu núcleo de operativa, portafolio y hábitos.</p>
        </div>

        {registered ? (
          <div className="bg-emerald-900/40 border border-emerald-700 rounded-xl p-6 text-center">
            <p className="text-emerald-300 font-medium mb-2">¡Cuenta creada!</p>
            <p className="text-sm text-emerald-400/80">Revisá tu email para confirmar la cuenta y luego iniciá sesión.</p>
            <button onClick={() => { setMode('login'); setRegistered(false); }} className="mt-4 text-sm text-indigo-400 hover:text-indigo-300 underline">
              Ir al login
            </button>
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-white mb-5">
              {mode === 'login' ? 'Iniciá sesión' : 'Crear cuenta'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <Label>Contraseña</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>

              {error && (
                <p className="text-sm text-red-400 bg-red-900/30 border border-red-800 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <Button type="submit" loading={loading} className="w-full mt-2" size="lg">
                {mode === 'login' ? 'Entrar' : 'Crear cuenta'}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm">
              {mode === 'login' ? (
                <span className="text-gray-500">
                  ¿No tenés cuenta?{' '}
                  <button onClick={() => { setMode('register'); setError(''); }} className="text-indigo-400 hover:text-indigo-300">
                    Registrate
                  </button>
                </span>
              ) : (
                <span className="text-gray-500">
                  ¿Ya tenés cuenta?{' '}
                  <button onClick={() => { setMode('login'); setError(''); }} className="text-indigo-400 hover:text-indigo-300">
                    Iniciá sesión
                  </button>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
