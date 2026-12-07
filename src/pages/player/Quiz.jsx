import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, RotateCcw, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { QUIZZES, NEXT_STEPS, MAX_SCORE } from '../../data/quizzes.js';
import SportIcon from '../../components/SportIcon.jsx';
import Button from '../../components/Button.jsx';

export default function Quiz() {
  const { sport } = useParams();
  const navigate = useNavigate();
  const { t, tx, lang, saveQuizResult } = useApp();
  const questions = QUIZZES[sport];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [locked, setLocked] = useState(false);

  if (!questions) return <Navigate to="/player/skills" replace />;

  const total = questions.length;
  const q = questions[index];

  const choose = (answerIdx) => {
    if (locked) return;
    const next = [...answers];
    next[index] = answerIdx;
    setAnswers(next);
    setLocked(true);
    // Short delay so the selection is visible, then auto-advance.
    setTimeout(() => {
      setLocked(false);
      if (index < total - 1) setIndex(index + 1);
      else {
        const score = next.reduce((sum, a, i) => sum + questions[i].a[a].p, 0);
        const level = saveQuizResult(sport, score);
        setResult({ score, level });
      }
    }, 320);
  };

  const restart = () => { setAnswers([]); setIndex(0); setResult(null); };

  if (result) {
    const steps = NEXT_STEPS[sport][result.level][lang] || NEXT_STEPS[sport][result.level].en;
    const pct = Math.round((result.score / MAX_SCORE) * 100);
    return (
      <div className="page quiz-result">
        <div className="result-hero">
          <span className="result-sport"><SportIcon sport={sport} size={16} />{t(`sports.${sport}`)}</span>
          <div className="score-ring" style={{ '--pct': pct }}>
            <div className="score-inner">
              <span className="score-num num">{result.score}</span>
              <span className="score-of num">/ {MAX_SCORE}</span>
            </div>
          </div>
          <p className="muted small">{t('quiz.resultTitle', { sport: t(`sports.${sport}`) })}</p>
          <h1 className={`result-level level-${result.level}`}>{t(`levels.${result.level}`)}</h1>
          <p className="saved-note"><CheckCircle2 size={15} aria-hidden="true" />{t('quiz.savedNote')}</p>
        </div>
        <div className="card pad">
          <p className="result-explain">{t(`quiz.explanations.${result.level}`)}</p>
        </div>
        <div className="card pad">
          <h3 className="card-title">{t('quiz.nextSteps')}</h3>
          <ol className="next-steps">
            {steps.map((s, i) => <li key={s}><span className="ns-num num">{i + 1}</span><span>{s}</span></li>)}
          </ol>
        </div>
        <div className="stack">
          <Button full icon={Search} onClick={() => navigate(`/player/discover?sport=${sport}&level=${result.level}`)}>
            {t('quiz.findEvents', { level: t(`levels.${result.level}`) })}
          </Button>
          <div className="row">
            <Button variant="secondary" className="grow" icon={RotateCcw} onClick={restart}>{t('quiz.retake')}</Button>
            <Button variant="ghost" className="grow" onClick={() => navigate('/player/skills')}>{t('quiz.backToSkills')}</Button>
          </div>
        </div>
      </div>
    );
  }

  const progress = ((index + (answers[index] != null ? 1 : 0)) / total) * 100;

  return (
    <div className="page quiz-page">
      <div className="quiz-top">
        <button className="icon-btn" onClick={() => navigate('/player/skills')} aria-label={t('common.close')}><X size={20} /></button>
        <span className="quiz-sport"><SportIcon sport={sport} size={16} />{t(`sports.${sport}`)}</span>
        <span className="topbar-spacer" />
      </div>

      <div className="quiz-progress">
        <div className="row between">
          <span className="strong">{t('quiz.question', { n: index + 1, total })}</span>
          <span className="muted num">{Math.round(progress)}%</span>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + 1}>
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="quiz-card" key={`${sport}-${index}`}>
        <h2 className="quiz-question">{tx(q.q)}</h2>
        <div className="answers" role="radiogroup" aria-label={tx(q.q)}>
          {q.a.map((a, i) => {
            const selected = answers[index] === i;
            return (
              <button key={i} role="radio" aria-checked={selected} className={`answer ${selected ? 'selected' : ''}`} onClick={() => choose(i)}>
                <span className="answer-letter num">{String.fromCharCode(65 + i)}</span>
                <span className="grow">{tx(a)}</span>
                <span className="answer-check" aria-hidden="true">{selected && <Check size={16} strokeWidth={3} />}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="quiz-footer">
        {index > 0 && (
          <Button variant="ghost" icon={ArrowLeft} onClick={() => setIndex(index - 1)} disabled={locked} className="prev-btn">
            {t('quiz.previous')}
          </Button>
        )}
      </div>
    </div>
  );
}

