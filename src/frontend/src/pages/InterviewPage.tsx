import { useState } from 'react';
import {
  completeInterview,
  createInterview,
  submitAndEvaluateAnswer,
} from '../api/mockApi';
import type {
  Difficulty,
  ExperienceLevel,
  InterviewMode,
  InterviewQuestion,
  Report,
  UserProfile,
} from '../types/database';
import { InterviewScreen } from '../components/InterviewScreen';
import { ReportScreen } from '../components/ReportScreen';
import { SetupScreen } from '../components/SetupScreen';

interface Props {
  user: UserProfile;
  onComplete: (pointsAwarded: number, score: number) => void;
}

export function InterviewPage({ user, onComplete }: Props) {
  const [step, setStep] = useState<'SETUP' | 'ACTIVE' | 'REPORT'>('SETUP');
  const [sourceType, setSourceType] = useState<'PROFESSION' | 'VACANCY'>('PROFESSION');
  const [professionId, setProfessionId] = useState<number>(user.target_profession_id || 1);
  const [vacancyId, setVacancyId] = useState<number>(1);
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(user.experience_level);
  const [mode, setMode] = useState<InterviewMode>('MIXED');
  const [questionCount, setQuestionCount] = useState<number>(3);

  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answerDraft, setAnswerDraft] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<Report | null>(null);

  const handleStart = async () => {
    setLoading(true);
    const res = await createInterview({
      profession_id: sourceType === 'PROFESSION' ? professionId : null,
      vacancy_id: sourceType === 'VACANCY' ? vacancyId : null,
      difficulty,
      experience_level: experienceLevel,
      interview_mode: mode,
      question_count: questionCount,
    });
    setQuestions(res);
    setCurrentIdx(0);
    setAnswerDraft('');
    setLoading(false);
    setStep('ACTIVE');
  };

  const handleSubmitAnswer = async () => {
    if (!answerDraft.trim()) return;
    setLoading(true);
    const q = questions[currentIdx];
    const evaluation = await submitAndEvaluateAnswer(q.id, answerDraft);
    const updated = [...questions];
    updated[currentIdx] = { ...q, answer_text: answerDraft, evaluation };
    setQuestions(updated);
    setLoading(false);
  };

  const handleFinish = async () => {
    setLoading(true);
    const res = await completeInterview(questions);
    setReport(res);
    onComplete(res.points_awarded, res.overall_score);
    setLoading(false);
    setStep('REPORT');
  };

  const allAnswered = questions.length > 0 && questions.every((q) => Boolean(q.evaluation));

  return (
    <div className="max-w-3xl mx-auto">
      {step === 'SETUP' && (
        <SetupScreen
          sourceType={sourceType}
          setSourceType={setSourceType}
          professionId={professionId}
          setProfessionId={setProfessionId}
          vacancyId={vacancyId}
          setVacancyId={setVacancyId}
          difficulty={difficulty}
          setDifficulty={setDifficulty}
          experienceLevel={experienceLevel}
          setExperienceLevel={setExperienceLevel}
          mode={mode}
          setMode={setMode}
          questionCount={questionCount}
          setQuestionCount={setQuestionCount}
          loading={loading}
          onStart={handleStart}
        />
      )}
      {step === 'ACTIVE' && (
        <InterviewScreen
          questions={questions}
          currentIdx={currentIdx}
          answerDraft={answerDraft}
          setAnswerDraft={setAnswerDraft}
          loading={loading}
          allAnswered={allAnswered}
          onSubmitAnswer={handleSubmitAnswer}
          onNext={() => {
            setCurrentIdx((i) => i + 1);
            setAnswerDraft('');
          }}
          onFinish={handleFinish}
        />
      )}
      {step === 'REPORT' && report && (
        <ReportScreen report={report} onRestart={() => setStep('SETUP')} />
      )}
    </div>
  );
}
