import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  Play,
  Send,
  RotateCcw,
  Terminal,
  Zap,
  CheckCircle2,
  XCircle,
  Code2,
  Loader2,
  Clock,
  Cpu,
  Lock,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRankTheme } from '../context/ThemeContext';

const LANGUAGES = [
  { key: 'javascript', label: 'JavaScript (Node.js)', monacoLang: 'javascript', judge0Id: 63 },
  { key: 'python', label: 'Python 3', monacoLang: 'python', judge0Id: 71 },
  { key: 'cpp', label: 'C++ (GCC)', monacoLang: 'cpp', judge0Id: 54 },
  { key: 'c', label: 'C (GCC)', monacoLang: 'c', judge0Id: 50 },
  { key: 'java', label: 'Java (OpenJDK)', monacoLang: 'java', judge0Id: 62 },
];

const ChallengePage = () => {
  const { id } = useParams();
  const { fetchUser } = useAuth();
  const { theme } = useRankTheme();

  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedLang, setSelectedLang] = useState(LANGUAGES[1]); // Default: Python 3
  const [code, setCode] = useState('');

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResults, setRunResults] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [rewardResult, setRewardResult] = useState(null);
  const [consoleMessage, setConsoleMessage] = useState(
    'Ready. Write your solution and click "Run Code" or "Submit".'
  );

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        const { data } = await api.get(`/challenges/${id}`);
        setChallenge(data.challenge);
        setCode(data.challenge.starterCode?.python || '# Write your code here\n');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load challenge');
      } finally {
        setLoading(false);
      }
    };
    fetchChallenge();
  }, [id]);

  const handleLanguageChange = (e) => {
    const langObj = LANGUAGES.find((l) => l.key === e.target.value);
    if (!langObj) return;
    setSelectedLang(langObj);
    if (challenge?.starterCode?.[langObj.key]) {
      setCode(challenge.starterCode[langObj.key]);
    }
  };

  const handleResetCode = () => {
    if (challenge?.starterCode?.[selectedLang.key]) {
      setCode(challenge.starterCode[selectedLang.key]);
    }
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setRunResults(null);
    setSubmitResult(null);
    setRewardResult(null);
    setConsoleMessage('Running sample test cases...');

    try {
      const { data } = await api.post('/submissions/run', {
        challengeId: challenge._id,
        code,
        languageId: selectedLang.judge0Id,
      });
      setRunResults(data);
      setConsoleMessage('');
    } catch (err) {
      setConsoleMessage(
        `Execution Error: ${err.response?.data?.message || err.message}`
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    setIsSubmitting(true);
    setRunResults(null);
    setSubmitResult(null);
    setRewardResult(null);
    setConsoleMessage('Evaluating against all sample & hidden test cases...');

    try {
      const { data } = await api.post('/submissions/submit', {
        challengeId: challenge._id,
        code,
        language: selectedLang.key,
        languageId: selectedLang.judge0Id,
      });
      setSubmitResult(data.submission);
      if (data.rewards) {
        setRewardResult(data.rewards);
        await fetchUser(); // Immediately updates Navbar XP, Rank Stars & Theme!
      }
      setConsoleMessage('');
    } catch (err) {
      setConsoleMessage(
        `Submission Error: ${err.response?.data?.message || err.message}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBusy = isRunning || isSubmitting;

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-sm tracking-widest text-slate-400 animate-pulse">
        INITIALIZING CODING ARENA...
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-4">
        <p className="text-red-400">{error || 'Challenge not found'}</p>
        <Link to="/missions" className="text-sm text-cyan-400 hover:underline">
          ← Back to Missions
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={challenge.mission ? `/missions/${challenge.mission.slug}` : '/missions'}
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <span className="text-slate-700">|</span>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-100">{challenge.title}</h1>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
            {challenge.difficulty}
          </span>
        </div>

        <div className={`flex items-center gap-1.5 text-sm font-mono font-bold ${theme.accentText}`}>
          <Zap className="w-4 h-4" />
          +{challenge.xpReward} XP
        </div>
      </div>

      {/* Split-Screen Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Panel: Problem Description */}
        <div
          className={`lg:col-span-5 rounded-2xl bg-slate-900/90 border ${theme.cardBorder} p-6 space-y-6 lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto`}
        >
          {challenge.realWorldContext && (
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 leading-relaxed">
              <span className={`font-bold uppercase tracking-wider block mb-1 ${theme.accentText}`}>
                Mission Context
              </span>
              {challenge.realWorldContext}
            </div>
          )}

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-2">
              Problem Statement
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {challenge.problemStatement}
            </p>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Input Format
              </h3>
              <p className="text-slate-300">{challenge.inputFormat}</p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Output Format
              </h3>
              <p className="text-slate-300">{challenge.outputFormat}</p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Constraints
              </h3>
              <code className="block p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-amber-300 font-mono">
                {challenge.constraints}
              </code>
            </div>
          </div>

          {/* Sample Test Cases */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Sample Test Cases
            </h3>
            {challenge.sampleTestCases?.map((tc, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5 text-xs font-mono"
              >
                <div>
                  <span className="text-slate-500 block mb-1">Input:</span>
                  <pre className="text-slate-200 whitespace-pre-wrap">{tc.input}</pre>
                </div>
                <div>
                  <span className="text-slate-500 block mb-1">Expected Output:</span>
                  <pre className="text-emerald-400 whitespace-pre-wrap">{tc.expectedOutput}</pre>
                </div>
                {tc.explanation && (
                  <p className="text-slate-400 font-sans pt-1 border-t border-slate-800/80">
                    <span className="font-semibold text-slate-300">Explanation:</span> {tc.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel: Monaco Editor + Console */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className={`rounded-2xl bg-slate-900/90 border ${theme.cardBorder} overflow-hidden`}>
            {/* Editor Toolbar */}
            <div className="px-4 py-3 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Code2 className={`w-4 h-4 ${theme.accentText}`} />
                <select
                  value={selectedLang.key}
                  onChange={handleLanguageChange}
                  disabled={isBusy}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-400"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.key} value={lang.key}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleResetCode}
                  disabled={isBusy}
                  title="Reset to starter code"
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>

                <button
                  onClick={handleRunCode}
                  disabled={isBusy}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {isRunning ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  {isRunning ? 'Running...' : 'Run Code'}
                </button>

                <button
                  onClick={handleSubmitCode}
                  disabled={isBusy}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 ${theme.buttonBg}`}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  {isSubmitting ? 'Judging...' : 'Submit'}
                </button>
              </div>
            </div>

            {/* Monaco Editor */}
            <div className="h-[400px] w-full">
              <Editor
                height="100%"
                language={selectedLang.monacoLang}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val || '')}
                options={{
                  fontSize: 14,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 14 },
                }}
              />
            </div>
          </div>

          {/* Execution Console Panel */}
          <div className={`rounded-2xl bg-slate-900/90 border ${theme.cardBorder} p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <Terminal className={`w-4 h-4 ${theme.accentText}`} />
                Execution Console
              </div>
              {runResults && (
                <span
                  className={`text-xs font-bold flex items-center gap-1 ${
                    runResults.allPassed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {runResults.allPassed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Sample Tests Passed
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" /> Some Tests Failed
                    </>
                  )}
                </span>
              )}
            </div>

            {consoleMessage && (
              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 whitespace-pre-wrap">
                {consoleMessage}
              </pre>
            )}

            {/* Official Submission Verdict (Sample + Hidden Tests) */}
            {submitResult && (
              <div
                className={`p-4 rounded-xl bg-slate-950 border space-y-3 ${
                  submitResult.status === 'Accepted'
                    ? 'border-emerald-500/50'
                    : 'border-rose-500/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {submitResult.status === 'Accepted' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400" />
                    )}
                    <span
                      className={`text-base font-extrabold ${
                        submitResult.status === 'Accepted'
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {submitResult.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                    <span>
                      Passed: {submitResult.passedTestCases} / {submitResult.totalTestCases}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {submitResult.executionTime}s
                    </span>
                  </div>
                </div>

                {submitResult.errorDetail && (
                  <pre className="p-3 rounded-lg bg-slate-900 text-xs font-mono text-rose-400 whitespace-pre-wrap">
                    {submitResult.errorDetail}
                  </pre>
                )}

                {/* Rewards Banner */}
                {rewardResult && !rewardResult.alreadySolved && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs space-y-1">
                    <div className="font-bold text-amber-400 text-sm">
                      Rewards Unlocked: +{rewardResult.xpEarned} XP
                      {rewardResult.rankStarEarned ? ' • +1 Rank Star' : ''}
                    </div>
                    {rewardResult.missionCompleted && (
                      <div className="text-emerald-300 font-semibold">
                        Mission Cleared! Earned 3 Mission Stars!
                      </div>
                    )}
                    {rewardResult.promotedTo && (
                      <div className="text-cyan-300 font-extrabold text-sm">
                        PROMOTED TO {rewardResult.promotedTo.toUpperCase()} RANK!
                      </div>
                    )}
                  </div>
                )}
                {rewardResult?.alreadySolved && (
                  <div className="text-xs text-slate-400">
                    Challenge already solved previously (no duplicate XP/stars awarded).
                  </div>
                )}

                {/* Per-Test-Case Pills (Hidden tests show lock icon only) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                  {submitResult.testCaseSummary?.map((tc) => (
                    <div
                      key={tc.testCase}
                      className={`px-3 py-2 rounded-lg border text-xs font-mono flex items-center justify-between ${
                        tc.passed
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {tc.isHidden && <Lock className="w-3 h-3 opacity-75" />}
                        {tc.isHidden ? `Hidden #${tc.testCase}` : `Sample #${tc.testCase}`}
                      </span>
                      <span>{tc.passed ? 'PASS' : 'FAIL'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sample Run Results */}
            {runResults?.results && (
              <div className="space-y-3">
                {runResults.results.map((res) => (
                  <div
                    key={res.testCase}
                    className={`p-3.5 rounded-xl bg-slate-950 border text-xs font-mono space-y-2 ${
                      res.passed ? 'border-emerald-500/40' : 'border-rose-500/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`font-bold ${
                          res.passed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        Sample Case #{res.testCase}: {res.status}
                      </span>
                      <div className="flex items-center gap-3 text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {res.time}s
                        </span>
                        <span className="flex items-center gap-1">
                          <Cpu className="w-3 h-3" /> {res.memory} KB
                        </span>
                      </div>
                    </div>

                    {res.compileOutput && (
                      <div className="text-amber-400 whitespace-pre-wrap">
                        Compile Output: {res.compileOutput}
                      </div>
                    )}
                    {res.stderr && (
                      <div className="text-rose-400 whitespace-pre-wrap">
                        Runtime Error: {res.stderr}
                      </div>
                    )}
                    {!res.compileOutput && !res.stderr && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <div>
                          <span className="text-slate-500 block">Your Output:</span>
                          <pre className="text-slate-200">{res.actualOutput || '(empty)'}</pre>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Expected Output:</span>
                          <pre className="text-emerald-400">{res.expectedOutput}</pre>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChallengePage;