import { useState } from 'react';

export default function LoginCard({ onLogin, error, inline = false }) {
  const [email, setEmail] = useState('refat@local.test');
  const [password, setPassword] = useState('refatos123');

  const card = (
    <div className={`card login-card ${inline ? 'login-card-inline' : ''}`}>
      <p className="eyebrow">RefatOS v1.4</p>
      <h1>Teacher command center</h1>
      <p className="muted">Starter demo login is still filled in, but the session flow is finally acting like it read a security checklist.</p>
      <form
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault();
          onLogin(email, password);
        }}
      >
        <label className="full-span">
          <span>Email</span>
          <input value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="full-span">
          <span>Password</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <div className="full-span form-actions">
          <button className="primary-button" type="submit">Login</button>
        </div>
      </form>
      {error && <div className="error-card card">{error}</div>}
    </div>
  );

  if (inline) {
    return card;
  }

  return (
    <div className="login-shell">
      {card}
    </div>
  );
}
