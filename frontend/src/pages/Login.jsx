import React, { useState } from 'react';
import axios from 'axios';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('login'); // login or register

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = {
        email,
        password,
        ...(mode === 'register' && { firstName, lastName }),
      };

      const response = await axios.post(endpoint, payload);

      // Store token
      localStorage.setItem('token', response.data.token);

      // Redirect to dashboard
      window.location.href = '/';
    } catch (err) {
      console.error('[v0] Auth error:', err);
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="glass-effect rounded-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/20 rounded-lg mb-4">
              <Lock size={24} className="text-primary" />
            </div>
            <h1 className="text-3xl font-bold gradient-text">AWS Billing</h1>
            <p className="text-muted text-sm mt-2">Cost Analytics Dashboard</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 bg-secondary rounded-lg p-1">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded transition ${
                mode === 'login'
                  ? 'bg-primary text-background'
                  : 'text-foreground hover:bg-primary/10'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded transition ${
                mode === 'register'
                  ? 'bg-primary text-background'
                  : 'text-foreground hover:bg-primary/10'
              }`}
            >
              Register
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-danger/10 border border-danger/50 rounded-lg p-3 text-danger text-sm mb-4">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-4 py-2 bg-secondary border border-muted/20 rounded-lg text-foreground placeholder-muted focus:outline-none focus:border-primary"
                    placeholder="John"
                    required={mode === 'register'}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-4 py-2 bg-secondary border border-muted/20 rounded-lg text-foreground placeholder-muted focus:outline-none focus:border-primary"
                    placeholder="Doe"
                    required={mode === 'register'}
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-secondary border border-muted/20 rounded-lg text-foreground placeholder-muted focus:outline-none focus:border-primary"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 bg-secondary border border-muted/20 rounded-lg text-foreground placeholder-muted focus:outline-none focus:border-primary"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary transition"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-primary text-background rounded-lg font-medium hover:bg-primary/90 transition disabled:opacity-50"
            >
              {loading ? 'Loading...' : mode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-6 pt-6 border-t border-muted/20">
            <p className="text-xs text-muted/70 text-center mb-2">Demo Credentials</p>
            <div className="bg-secondary rounded p-3 text-xs text-foreground/70 space-y-1">
              <p>Email: <span className="font-mono text-foreground">demo@example.com</span></p>
              <p>Password: <span className="font-mono text-foreground">demo123</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
