import LoginCard from '../../components/LoginCard.jsx';

const features = [
  {
    title: 'Lesson Planner',
    desc: 'Structure every class, save reusable steps, and attach supporting materials without the planning view collapsing into clutter.'
  },
  {
    title: 'Worksheet Designer',
    desc: 'Build MCQ, short, structured, and diagram papers with export-ready formatting instead of faking it at the last minute.'
  },
  {
    title: 'Smart Reminders',
    desc: 'Keep recurring tasks, lesson follow-ups, and missed work visible before they quietly mutate into problems.'
  },
  {
    title: 'Schedule Organizer',
    desc: 'See teaching load in week and month calendar views, with clash detection and quick slot editing.'
  },
  {
    title: 'Resource Vault',
    desc: 'Store files once, then link them directly to lesson steps and worksheet questions instead of hunting through folders.'
  },
  {
    title: 'In-App Notifications',
    desc: 'Surface reminder, lesson, and schedule signals inside the workspace so the system feels alive, not passive.'
  }
];

export default function LandingPage({ onLogin, error }) {
  function scrollToLogin() {
    document.getElementById('launch-refatos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <div>
          <p className="eyebrow">Teacher-first workspace</p>
          <h1>RefatOS</h1>
        </div>
        <div className="inline-actions">
          <button className="ghost-button" type="button" onClick={() => document.getElementById('feature-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            Features
          </button>
          <button className="primary-button" type="button" onClick={scrollToLogin}>
            Try Demo
          </button>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <p className="eyebrow">RefatOS v1.4</p>
          <h2>Your second brain for teaching, now with fewer trust issues.</h2>
          <p className="muted landing-lead">
            Plan lessons, design better worksheets, schedule classes, manage resources, and keep reminders visible in one focused workspace.
            The shiny part is the interface. The useful part is that it actually helps you run a school week without juggling five half-broken tools.
          </p>
          <div className="inline-actions">
            <button className="primary-button" type="button" onClick={scrollToLogin}>Launch Demo Login</button>
            <button className="ghost-button" type="button" onClick={() => document.getElementById('feature-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              View Features
            </button>
          </div>
        </div>

        <div className="landing-preview card">
          <p className="eyebrow">Live workspace snapshot</p>
          <h3>What changed in v1.4</h3>
          <div className="landing-preview-grid">
            <div className="landing-preview-tile">
              <strong>Hardened auth</strong>
              <p className="muted tiny-text">Access + refresh session flow with role-aware backend checks.</p>
            </div>
            <div className="landing-preview-tile">
              <strong>Calendar scheduler</strong>
              <p className="muted tiny-text">Week/month schedule views instead of a plain slot list.</p>
            </div>
            <div className="landing-preview-tile">
              <strong>Worksheet engine</strong>
              <p className="muted tiny-text">MCQ, short, structured, and diagram question support.</p>
            </div>
            <div className="landing-preview-tile">
              <strong>Notifications</strong>
              <p className="muted tiny-text">In-app signals for reminders, lessons, and schedule activity.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="feature-grid" className="landing-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Everything you need</p>
            <h3>One teacher workspace, not six disconnected tabs</h3>
          </div>
        </div>
        <div className="landing-feature-grid">
          {features.map((feature) => (
            <div key={feature.title} className="card landing-feature-card">
              <h4>{feature.title}</h4>
              <p className="muted">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-story-grid">
          <div className="card landing-story-card">
            <p className="eyebrow">Built for real use</p>
            <h3>Teacher workflow first</h3>
            <p className="muted">
              RefatOS leans into the reality that teaching work is linked. Lessons become reminders. Resources feed worksheets.
              Schedules affect prep. The app should understand that chain instead of making you manually bridge it every time.
            </p>
          </div>
          <div className="card landing-story-card">
            <p className="eyebrow">Still honest about limits</p>
            <h3>Hardened, not magical</h3>
            <p className="muted">
              v1.4 is significantly stronger than the earlier demo build, but it still runs as a practical local/demo system with SQLite and file uploads.
              Better architecture is here. Fake enterprise theater is not.
            </p>
          </div>
        </div>
      </section>

      <section id="launch-refatos" className="landing-section">
        <div className="landing-login-wrap">
          <div className="landing-login-copy">
            <p className="eyebrow">Try the workspace</p>
            <h3>Demo login is ready</h3>
            <p className="muted">
              Use the built-in demo credentials to explore the v1.4 branch directly. No placeholder button theater this time.
            </p>
          </div>
          <LoginCard onLogin={onLogin} error={error} inline />
        </div>
      </section>

      <footer className="landing-footer">
        RefatOS v1.4 • Actively developing • Teacher-first platform
      </footer>
    </div>
  );
}
