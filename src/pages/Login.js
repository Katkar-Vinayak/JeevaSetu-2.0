import { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';

const BLOOD_GROUPS = [
  'O Positive', 'O Negative', 'A Positive', 'A Negative',
  'B Positive', 'B Negative', 'AB Positive', 'AB Negative',
];

const roles = [
  { id: 'donor', label: 'Donor', icon: '🩸', desc: 'Register as a blood donor' },
  { id: 'patient', label: 'Patient', icon: '🏥', desc: 'Register as a patient in need' },
  { id: 'admin', label: 'Admin', icon: '⚙️', desc: 'Blood Warriors Foundation admin' },
];

const INPUT_STYLE = (theme) => ({
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  border: `1px solid ${theme.border}`,
  fontSize: 14,
  background: theme.inputBg,
  color: theme.text,
  outline: 'none',
  transition: 'border-color 0.2s',
  boxSizing: 'border-box',
});

export default function Login() {
  const { signup, login } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', password: '', confirmPassword: '', city: '', age: '', avgGap: '', bloodGroup: '', secretKey: '' });
  const [govtDoc, setGovtDoc] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const fileRef = useRef(null);

  const t = dark ? {
    bg: '#0F172A', card: '#1E293B', cardBorder: '#334155',
    text: '#F1F5F9', muted: '#94A3B8', inputBg: '#1E293B', border: '#334155',
    accent: '#EF4444', accentHover: '#DC2626', accentBg: '#1E1B1B',
  } : {
    bg: '#F9FAFB', card: '#fff', cardBorder: '#E5E7EB',
    text: '#111827', muted: '#6B7280', inputBg: '#F9FAFB', border: '#E5E7EB',
    accent: '#B91C1C', accentHover: '#991B1B', accentBg: '#FEF2F2',
  };

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!selectedRole) throw new Error('Please select a role');
        if (selectedRole === 'admin' && form.secretKey !== '123') {
          throw new Error('Invalid Admin Secret Key');
        }
        if (form.password !== form.confirmPassword) {
          throw new Error('Passwords do not match');
        }
        if ((selectedRole === 'donor' || selectedRole === 'patient') && !form.bloodGroup) {
          throw new Error('Please select your blood group');
        }
        const userData = {
          name: form.name,
          phone: form.phone,
          password: form.password,
          city: form.city,
          role: selectedRole,
          age: form.age || null,
          bloodGroup: form.bloodGroup || null,
          avgGapBetweenTransfusions: form.avgGap || null,
          secretKey: form.secretKey,
          govtDoc: govtDoc ? govtDoc.name : null,
        };
        const signedUpUser = await signup(userData);
        if (signedUpUser.role === 'donor') navigate('/donor');
        else if (signedUpUser.role === 'patient') navigate('/patient');
        else if (signedUpUser.role === 'admin') navigate('/admin');
      } else {
        const loggedInUser = await login(form.phone, form.password);
        if (loggedInUser.role === 'donor') navigate('/donor');
        else if (loggedInUser.role === 'patient') navigate('/patient');
        else if (loggedInUser.role === 'admin') navigate('/admin');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsSignUp(!isSignUp);
    setError('');
    setSelectedRole(null);
    setForm({ name: '', phone: '', password: '', confirmPassword: '', city: '', age: '', avgGap: '', bloodGroup: '', secretKey: '' });
    setGovtDoc(null);
  };

  return (
    <div style={{
      minHeight: '100vh', background: t.bg, display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 20,
      transition: 'background 0.3s',
    }}>
      <div style={{
        background: t.card, border: `1px solid ${t.cardBorder}`,
        borderRadius: 20, padding: '36px 32px', maxWidth: 480, width: '100%',
        boxShadow: dark ? '0 25px 50px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.08)',
        transition: 'all 0.3s',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🩸</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: t.text, margin: 0 }}>
            {isSignUp ? 'Join BloodBridge Sentinel' : 'Welcome Back'}
          </h1>
          <p style={{ fontSize: 13, color: t.muted, marginTop: 6 }}>
            {isSignUp
              ? 'Create your account to start saving lives'
              : 'Sign in to your account'
            }
          </p>
        </div>

        {/* Role Selection (Sign Up only) */}
        {isSignUp && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 20 }}>
            {roles.map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => { setSelectedRole(r.id); setForm(prev => ({ ...prev, secretKey: '' })); }}
                style={{
                  padding: '14px 8px', borderRadius: 12, cursor: 'pointer',
                  border: selectedRole === r.id
                    ? `2px solid ${t.accent}`
                    : `1px solid ${t.border}`,
                  background: selectedRole === r.id ? t.accentBg : 'transparent',
                  color: selectedRole === r.id ? t.accent : t.text,
                  transition: 'all 0.2s', textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 22 }}>{r.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>{r.label}</div>
              </button>
            ))}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {isSignUp && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Full Name</label>
                <input
                  required value={form.name} onChange={e => update('name', e.target.value)}
                  placeholder="Enter your full name"
                  style={INPUT_STYLE(t)}
                />
              </div>
            )}

            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Phone Number</label>
              <input
                required value={form.phone} onChange={e => update('phone', e.target.value)}
                placeholder="+91 98765 43210"
                style={INPUT_STYLE(t)}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Password</label>
              <input
                required type={showPassword ? 'text' : 'password'} value={form.password}
                onChange={e => update('password', e.target.value)}
                placeholder="Enter password" style={{ ...INPUT_STYLE(t), paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute', right: 10, top: 35,
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 16, color: t.muted, padding: 0,
                }}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {isSignUp && (
              <div style={{ position: 'relative' }}>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Confirm Password</label>
                <input
                  required type={showConfirmPassword ? 'text' : 'password'} value={form.confirmPassword}
                  onChange={e => update('confirmPassword', e.target.value)}
                  placeholder="Confirm your password" style={{ ...INPUT_STYLE(t), paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute', right: 10, top: 35,
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 16, color: t.muted, padding: 0,
                  }}
                >
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
            )}

            {isSignUp && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>City</label>
                <input
                  required value={form.city} onChange={e => update('city', e.target.value)}
                  placeholder="Enter your city" style={INPUT_STYLE(t)}
                />
              </div>
            )}

            {isSignUp && selectedRole === 'donor' && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Age</label>
                <input
                  type="number" min={18} max={65}
                  value={form.age} onChange={e => update('age', e.target.value)}
                  placeholder="18-65 years" style={INPUT_STYLE(t)}
                />
              </div>
            )}

            {isSignUp && (selectedRole === 'donor' || selectedRole === 'patient') && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Blood Group</label>
                <select
                  required value={form.bloodGroup}
                  onChange={e => update('bloodGroup', e.target.value)}
                  style={INPUT_STYLE(t)}
                >
                  <option value="" disabled>Select your blood group</option>
                  {BLOOD_GROUPS.map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
            )}

            {isSignUp && selectedRole === 'patient' && (
              <>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Age</label>
                  <input
                    type="number" min={1} max={120}
                    value={form.age} onChange={e => update('age', e.target.value)}
                    placeholder="Your age" style={INPUT_STYLE(t)}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>Average Gap Between Transfusions (days)</label>
                  <input
                    type="number" min={1}
                    value={form.avgGap} onChange={e => update('avgGap', e.target.value)}
                    placeholder="e.g. 30" style={INPUT_STYLE(t)}
                  />
                </div>
              </>
            )}

            {/* Govt Document Upload */}
            {isSignUp && selectedRole && selectedRole !== 'admin' && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>
                  Upload Govt. ID (Aadhaar, PAN, etc.)
                </label>
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    border: `2px dashed ${t.border}`, borderRadius: 10,
                    padding: 20, textAlign: 'center', cursor: 'pointer',
                    background: t.inputBg, color: t.muted, fontSize: 13,
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ fontSize: 28, marginBottom: 6 }}>📄</div>
                  {govtDoc ? (
                    <span style={{ color: t.accent, fontWeight: 600 }}>{govtDoc.name}</span>
                  ) : (
                    <span>Click to upload your document</span>
                  )}
                  <input
                    ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    onChange={e => setGovtDoc(e.target.files[0] || null)}
                  />
                </div>
              </div>
            )}

            {/* Admin Secret Key */}
            {isSignUp && selectedRole === 'admin' && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: t.muted, marginBottom: 6, display: 'block' }}>
                  Admin Secret Key
                </label>
                <input
                  required type="password"
                  value={form.secretKey}
                  onChange={e => update('secretKey', e.target.value)}
                  placeholder="Enter admin secret key"
                  style={INPUT_STYLE(t)}
                />
                <div style={{ fontSize: 11, color: t.muted, marginTop: 4 }}>
                  Ask the foundation admin for the secret key
                </div>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: dark ? '#3B1A1A' : '#FEF2F2',
              border: `1px solid ${dark ? '#7F1D1D' : '#FECACA'}`,
              color: dark ? '#FCA5A5' : '#991B1B',
              borderRadius: 8, padding: '10px 14px', fontSize: 13,
              marginTop: 14,
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: '12px 0', marginTop: 18,
              borderRadius: 10, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: loading ? t.muted : t.accent, color: '#fff',
              fontSize: 15, fontWeight: 600,
              transition: 'background 0.2s',
            }}
          >
            {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {/* Toggle */}
        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <button
            type="button"
            onClick={switchMode}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: t.accent, fontSize: 13, fontWeight: 500,
            }}
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>

        {/* Theme Toggle */}
        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <button
            onClick={toggleTheme}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: t.muted, fontSize: 20,
            }}
            title={`Switch to ${dark ? 'light' : 'dark'} mode`}
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </div>
  );
}
