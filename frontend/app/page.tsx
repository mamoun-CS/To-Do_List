'use client';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="animated-bg min-h-screen flex flex-col items-center justify-center text-center px-6 relative z-10">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <span className="text-6xl">✅</span>
        </div>
        <h1 className="text-5xl font-bold mb-4 gradient-text">TaskFlow</h1>
        <p className="text-xl text-slate-400 mb-10 leading-relaxed">
          A beautiful, enterprise-grade task management app.<br />
          Organize your work. Boost your productivity.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/login" className="btn-primary text-lg px-8 py-4">
            Get Started →
          </Link>
          <Link href="/register" className="btn-secondary text-lg px-8 py-4">
            Create Account
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-3 gap-6 text-left">
          {[
            { icon: '🎯', title: 'Smart Priorities', desc: 'Categorize tasks by urgency and importance' },
            { icon: '📊', title: 'Analytics Dashboard', desc: 'Visual insights into your productivity' },
            { icon: '🔒', title: 'Secure & Private', desc: 'JWT auth, encrypted, yours alone' },
          ].map((f) => (
            <div key={f.title} className="glass-card p-6">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-white mb-1">{f.title}</h3>
              <p className="text-slate-400 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
