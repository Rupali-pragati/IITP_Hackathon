import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { answerAPI, evaluateAPI, interviewAPI } from '../api';

export default function InterviewScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    interviewAPI.getQuestions(id)
      .then((res) => {
        setQuestions(res.data);
        if (res.data.length === 0) {
          setError('No questions found. Please create a new interview.');
        }
      })
      .catch(() => setError('Failed to load interview'))
      .finally(() => setLoading(false));
  }, [id]);

  const currentQuestion = questions[currentIndex];
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

  const handleSaveAnswer = async () => {
    if (!answer.trim() || !currentQuestion) return;

    setSubmitting(true);
    try {
      await answerAPI.submit({
        question_id: currentQuestion.id,
        answer_text: answer,
      });
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: answer }));
      return true;
    } catch {
      setError('Failed to save answer');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    const saved = await handleSaveAnswer();
    if (!saved) return;

    if (currentIndex < questions.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setAnswer(answers[questions[nextIndex].id] || '');
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      setCurrentIndex(prevIndex);
      setAnswer(answers[questions[prevIndex].id] || '');
    }
  };

  const handleFinish = async () => {
    const saved = await handleSaveAnswer();
    if (!saved) return;

    setEvaluating(true);
    try {
      await evaluateAPI.evaluate(parseInt(id, 10));
      navigate(`/feedback/${id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Evaluation failed');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
        </div>
      </Layout>
    );
  }

  if (error && !questions.length) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-red-500">{error}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="rounded-full bg-primary-500/10 px-3 py-0.5 text-xs font-medium text-primary-600 dark:text-primary-400">
              {currentQuestion?.category}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">{error}</div>
        )}

        <div className="card animate-slide-up">
          <h2 className="text-lg font-semibold leading-relaxed sm:text-xl">
            {currentQuestion?.question_text}
          </h2>

          <div className="mt-6">
            <label className="mb-2 block text-sm font-medium">Your Answer</label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={8}
              className="input-field resize-none"
              placeholder="Type your answer here... Be detailed and use specific examples."
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="btn-secondary disabled:opacity-50"
            >
              Previous
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={submitting || !answer.trim()}
                className="btn-primary ml-auto"
              >
                {submitting ? 'Saving...' : 'Save & Next'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={evaluating || !answer.trim()}
                className="btn-primary ml-auto"
              >
                {evaluating ? 'Evaluating...' : 'Finish & Get Feedback'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
