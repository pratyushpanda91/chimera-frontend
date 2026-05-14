import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const QuizPage = () => {
  const location            = useLocation();
  const navigate            = useNavigate();
  const { updateUser }      = useAuth();
  const sessionData         = location.state?.session;

  const [currentQuestion, setCurrentQuestion] = useState(sessionData?.firstQuestion);
  const [sessionId]         = useState(sessionData?.sessionId);
  const [modelState, setModelState] = useState({
    theta:   sessionData?.currentTheta   || 0,
    mastery: sessionData?.currentMastery || 0.3
  });
  const [progress, setProgress]   = useState({ answered: 0, total: sessionData?.totalQuestions || 10, score: 0 });
  const [feedback, setFeedback]   = useState(null);
  const [loading, setLoading]     = useState(false);
  const [timer, setTimer]         = useState(0);
  const [attemptCount, setAttemptCount] = useState(1);
  const timerRef  = useRef(null);
  const startTime = useRef(Date.now());
  const [showTryAgain, setShowTryAgain] = useState(false);

  // Redirect if no session
  useEffect(() => {
    if (!sessionData) navigate('/dashboard');
  }, []);

  // Timer
  useEffect(() => {
    startTime.current = Date.now();
    setTimer(0);
    timerRef.current = setInterval(() => {
      setTimer(t => t + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [currentQuestion]);

  const submitAnswer = async (isCorrect) => {
    clearInterval(timerRef.current);
    const responseTimeMs = Date.now() - startTime.current;
    setLoading(true);

    try {
      const res = await api.post(`/sessions/${sessionId}/answer`, {
        questionId: currentQuestion._id,
        isCorrect:  isCorrect ? 1 : 0,
        responseTimeMs,
        attemptCount
      });

      const { feedback, nextQuestion, modelUpdate, sessionComplete, progress: prog } = res.data;

      setFeedback({ text: feedback, correct: isCorrect });
      setModelState({ theta: modelUpdate.thetaAfter, mastery: modelUpdate.masteryAfter });
      setProgress(prog);
      updateUser({ currentTheta: modelUpdate.thetaAfter });

      if (sessionComplete) {
        setTimeout(() => navigate('/history'), 2500);
      } else {
        setTimeout(() => {
          setCurrentQuestion(nextQuestion);
          setFeedback(null);
          setAttemptCount(1);
          setLoading(false);
        }, 2200);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Error submitting answer');
      setLoading(false);
    }
  };

  if (!currentQuestion) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  const progressPct = (progress.answered / progress.total) * 100;
  const thetaColor  = modelState.theta > 0 ? 'var(--success)' : modelState.theta < 0 ? 'var(--danger)' : 'var(--warning)';

  return (
    <div className="container fade-in" style={{ maxWidth: '800px', padding: '32px 24px' }}>

      {/* Progress bar */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
          <span>Question {progress.answered + 1} of {progress.total}</span>
          <span>Score: {progress.score}/{progress.answered}</span>
        </div>
        <div className="progress-bar" style={{ height: '8px' }}>
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Live model state */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Ability θ',  value: modelState.theta.toFixed(3),              color: thetaColor },
          { label: 'Mastery',    value: `${(modelState.mastery * 100).toFixed(0)}%`, color: 'var(--accent)' },
          { label: 'Difficulty', value: currentQuestion.difficulty_level.toUpperCase(),
            color: currentQuestion.difficulty_level === 'easy' ? 'var(--success)' :
                   currentQuestion.difficulty_level === 'hard' ? 'var(--danger)'  : 'var(--warning)' },
          { label: 'Timer',      value: `${timer}s`,                               color: timer > 30 ? 'var(--danger)' : 'var(--text-secondary)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--bg-card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '12px', textAlign: 'center'
          }}>
            <div className="mono" style={{ fontSize: '18px', fontWeight: 700, color, marginBottom: '2px' }}>{value}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Question card */}
      <div className="card" style={{ marginBottom: '24px', minHeight: '200px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <span style={{
            background: 'var(--accent-glow)', color: 'var(--accent)',
            padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600
          }}>
            {currentQuestion.skill_name}
          </span>
          <span className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            β = {currentQuestion.difficulty.toFixed(4)}
          </span>
        </div>

<div style={{ marginBottom: '20px' }}>
  <div style={{
    background: 'var(--bg-secondary)', borderRadius: 'var(--radius)',
    padding: '16px 20px', marginBottom: '12px',
    border: '1px solid var(--border-light)'
  }}>
    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
      📚 Study Task
    </div>
    <div style={{ fontSize: '17px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>
      Solve a <span style={{ color: 'var(--accent)' }}>{currentQuestion.difficulty_level}</span> problem on:
    </div>
    <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--accent)' }}>
      {currentQuestion.skill_name}
    </div>
  </div>

  <div style={{
    background: 'rgba(108,99,255,0.08)', borderRadius: 'var(--radius)',
    padding: '14px 18px', border: '1px dashed var(--accent)',
    fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7
  }}>
    💡 <strong style={{ color: 'var(--text-primary)' }}>Instructions:</strong> Attempt this problem mentally or on paper.
    This is ASSISTments Problem <span className="mono" style={{ color: 'var(--accent)' }}>#{currentQuestion.problem_id}</span> —
    historically answered correctly by <span style={{ color: 'var(--success)' }}>
      {((currentQuestion.p_correct || 0) * 100).toFixed(1)}%
    </span> of {currentQuestion.total_attempts?.toLocaleString()} students.
    Mark yourself honestly.
  </div>
</div>

        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Problem ID: <span className="mono">{currentQuestion.problem_id}</span> ·
          Based on {currentQuestion.total_attempts?.toLocaleString()} historical attempts ·
          Historical accuracy: <span style={{ color: 'var(--success)' }}>
            {((currentQuestion.p_correct || 0) * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className="fade-in" style={{
          padding:      '16px 20px',
          borderRadius: 'var(--radius)',
          marginBottom: '20px',
          background:   feedback.correct ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
          border:       `1px solid ${feedback.correct ? 'var(--success)' : 'var(--danger)'}`,
          color:        feedback.correct ? 'var(--success)' : 'var(--danger)',
          fontSize:     '15px',
          fontWeight:   500
        }}>
          {feedback.text}
        </div>
      )}

      {/* Answer buttons */}
{!feedback && !showTryAgain && (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      <button className="btn btn-success" disabled={loading}
        onClick={() => submitAnswer(true)}
        style={{ padding: '18px', fontSize: '16px', justifyContent: 'center' }}>
        ✅ I got it correct
      </button>
      <button className="btn btn-danger" disabled={loading}
        onClick={() => setShowTryAgain(true)}
        style={{ padding: '18px', fontSize: '16px', justifyContent: 'center' }}>
        ❌ I got it wrong
      </button>
    </div>
  </div>
)}

{showTryAgain && !feedback && (
  <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <div style={{
      background: 'rgba(239,68,68,0.08)', border: '1px solid var(--danger)',
      borderRadius: 'var(--radius)', padding: '16px', fontSize: '14px',
      color: 'var(--text-secondary)'
    }}>
      ❌ You got it wrong on attempt <span className="mono" style={{ color: 'var(--danger)' }}>{attemptCount}</span>.
      Do you want to try again?
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
      <button className="btn btn-ghost" disabled={loading}
        onClick={() => {
          setAttemptCount(a => a + 1);
          setShowTryAgain(false);
        }}
        style={{ padding: '14px', justifyContent: 'center' }}>
        🔄 Try Again (Attempt {attemptCount + 1})
      </button>
      <button className="btn btn-danger" disabled={loading}
        onClick={() => { submitAnswer(false); setShowTryAgain(false); }}
        style={{ padding: '14px', justifyContent: 'center' }}>
        ✗ Submit as Incorrect
      </button>
    </div>
  </div>
)}

      {feedback && progress.answered >= progress.total && (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', marginTop: '16px' }}>
          Session complete! Redirecting to history...
        </div>
      )}
    </div>
  );
};

export default QuizPage;