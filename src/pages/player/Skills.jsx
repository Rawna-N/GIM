import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { SPORTS } from '../../data/sports.js';
import { MAX_SCORE } from '../../data/quizzes.js';
import SportIcon from '../../components/SportIcon.jsx';
import { LevelBadge } from '../../components/Badges.jsx';

export default function Skills() {
  const { t, data } = useApp();
  return (
    <div className="page">
      <div className="page-head">
        <h1>{t('quiz.title')}</h1>
        <p>{t('quiz.subtitle')}</p>
      </div>
      <p className="list-label">{t('quiz.choose')}</p>
      <div className="stack">
        {SPORTS.map((s) => {
          const r = data.quizResults[s.id];
          return (
            <Link key={s.id} to={`/player/quiz/${s.id}`} className={`skill-card card tile-${s.id}`}>
              <span className="skill-icon"><SportIcon sport={s.id} size={26} /></span>
              <span className="grow">
                <span className="skill-name">{t(`sports.${s.id}`)}</span>
                <span className="row gap-xs wrap">
                  <LevelBadge level={r?.level} subtle />
                  {r && <span className="muted tiny num">{r.score}/{MAX_SCORE}</span>}
                </span>
                {r && (
                  <span className="skill-meter" aria-hidden="true"><span style={{ width: `${(r.score / MAX_SCORE) * 100}%` }} /></span>
                )}
              </span>
              <span className="skill-cta">{r ? t('profile.retake') : t('quiz.start')}<ChevronRight size={16} className="flip-rtl" /></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
