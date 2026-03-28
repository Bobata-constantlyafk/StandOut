import { useState } from 'react';
import { useTypewriter } from '../hooks/useTypewriter';
import './Home.css';

type Status = 'idle' | 'loading' | 'done' | 'error';

export default function Home() {
  const [url, setUrl] = useState('');
  const [resultText, setResultText] = useState('Give us a link for your job position.');
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);

  const displayed = useTypewriter(resultText);

  const handleGenerate = async () => {
    if (!url.trim()) return;

    setResultText('Working on it…');
    setStatus('loading');

    try {
      const res = await fetch('http://localhost:3000/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong');

      setResultText(data.result);
      setStatus('done');
    } catch (err: any) {
      setResultText(err.message);
      setStatus('error');
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleGenerate();
  };

  return (
    <div className="home">
      <div className="home-header">
        <h1 className="home-title">Generate Cover Letter</h1>
        <p className="home-subtitle">Paste a job posting link and we'll tailor your letter.</p>
      </div>

      <div className="home-input-row">
        <input
          className="home-input"
          type="url"
          placeholder="https://company.com/jobs/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={status === 'loading'}
        />
        <button
          className="home-button"
          onClick={handleGenerate}
          disabled={status === 'loading' || !url.trim()}
        >
          {status === 'loading' ? 'Generating…' : 'Generate'}
        </button>
      </div>

      <div className={`home-result${status === 'done' ? ' has-result' : ''}`}>
        {status === 'done' && (
          <div className="home-result-header">
            <span className="home-result-label">Cover Letter</span>
            <button className="home-copy-button" onClick={handleCopy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
        <div className={`home-result-text${status === 'idle' ? ' placeholder' : ''}${status === 'error' ? ' error' : ''}`}>
          {displayed}
        </div>
      </div>
    </div>
  );
}