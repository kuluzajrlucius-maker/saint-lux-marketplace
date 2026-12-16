
import { useState } from 'react';
import { supabase } from './supabase';
import {
  Store,
  ShoppingBag,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState('register');
  const [role, setRole] = useState('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (mode === 'register') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: name,
              role
            }
          }
        });

        if (error) throw error;

        setMessage(
          'Registration submitted. Check your email if confirmation is required.'
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        setMessage('Login successful!');
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: '100vh',
      background: '#090909',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      padding: 24,
      fontFamily: 'Arial'
    }}>
      <section style={{
        width: '100%',
        maxWidth: 430,
        background: '#151515',
        border: '1px solid #383024',
        borderRadius: 18,
        padding: 28
      }}>
        <h1 style={{color:'#d4af37',letterSpacing:3}}>
          SAINT LUX
        </h1>

        <p style={{color:'#aaa'}}>MARKETPLACE</p>

        <h2>
          {mode === 'register' ? 'Create your account' : 'Welcome back'}
        </h2>

        <p style={{color:'#aaa'}}>
          Connect with businesses and discover opportunities.
        </p>

        <form onSubmit={submit}>
          {mode === 'register' && <>
            <label>Full name</label>
            <input
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name"
            />

            <p>Choose account type</p>

            <button type="button"
              onClick={() => setRole('buyer')}>
              <ShoppingBag size={16}/> Buyer
            </button>

            <button type="button"
              onClick={() => setRole('supplier')}>
              <Store size={16}/> Supplier
            </button>
          </>}

          <p>Email address</p>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
          />

          <p>Password</p>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' :
              mode === 'register' ? 'Create account' : 'Login'}
            <ArrowRight size={16}/>
          </button>
        </form>

        {message && <p role="status">{message}</p>}

        <button onClick={() =>
          setMode(mode === 'register' ? 'login' : 'register')
        }>
          {mode === 'register'
            ? 'Already registered? Login'
            : 'New here? Create an account'}
        </button>

        <p style={{color:'#888',fontSize:12}}>
          <ShieldCheck size={13}/> Secure authentication powered by Supabase.
        </p>
      </section>
    </main>
  );
}
