const { processChallengeRewards } = require('../services/rewardService');
const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');
const { executeOnJudge0 } = require('../services/judge0Service');

// @desc    Run user code against sample test cases only
// @route   POST /api/submissions/run
// @access  Private
const runCode = async (req, res, next) => {
  try {
    const { challengeId, code, languageId } = req.body;

    if (!challengeId || !code || !languageId) {
      res.status(400);
      throw new Error('challengeId, code, and languageId are required');
    }

    const challenge = await Challenge.findById(challengeId);
    if (!challenge) {
      res.status(404);
      throw new Error('Challenge not found');
    }

    const sampleTests = challenge.sampleTestCases || [];
    if (sampleTests.length === 0) {
      res.status(400);
      throw new Error('No sample test cases available for this challenge');
    }

    const results = [];
    let allPassed = true;

    for (let i = 0; i < sampleTests.length; i++) {
      const tc = sampleTests[i];
      const execResult = await executeOnJudge0({
        code,
        languageId,
        stdin: tc.input,
      });

      const expected = tc.expectedOutput.trim();
      const actual = execResult.stdout;

      let status = execResult.statusDescription;
      let passed = false;

      if (execResult.statusId === 3) {
        if (actual === expected) {
          status = 'Accepted';
          passed = true;
        } else {
          status = 'Wrong Answer';
          allPassed = false;
        }
      } else {
        allPassed = false;
      }

      results.push({
        testCase: i + 1,
        input: tc.input,
        expectedOutput: expected,
        actualOutput: actual,
        stderr: execResult.stderr,
        compileOutput: execResult.compileOutput,
        status,
        passed,
        time: execResult.time,
        memory: execResult.memory,
      });
    }

    res.status(200).json({
      success: true,
      allPassed,
      results,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit user code against ALL test cases (sample + hidden)
// @route   POST /api/submissions/submit
// @access  Private
const submitCode = async (req, res, next) => {
  try {
    const { challengeId, code, language, languageId } = req.body;

    if (!challengeId || !code || !language || !languageId) {
      res.status(400);
      throw new Error('challengeId, code, language, and languageId are required');
    }

    // Explicitly include hiddenTestCases ONLY on the backend
    const challenge = await Challenge.findById(challengeId).select('+hiddenTestCases');
    if (!challenge) {
      res.status(404);
      throw new Error('Challenge not found');
    }

    const sampleTests = challenge.sampleTestCases || [];
    const hiddenTests = challenge.hiddenTestCases || [];
    const allTests = [
      ...sampleTests.map((tc) => ({ ...tc.toObject(), isHidden: false })),
      ...hiddenTests.map((tc) => ({ ...tc.toObject(), isHidden: true })),
    ];

    if (allTests.length === 0) {
      res.status(400);
      throw new Error('No test cases configured for this challenge');
    }

    let passedCount = 0;
    let finalStatus = 'Accepted';
    let maxTime = 0;
    let maxMemory = 0;
    let errorDetail = '';
    const testCaseSummary = [];

    for (let i = 0; i < allTests.length; i++) {
      const tc = allTests[i];
      const execResult = await executeOnJudge0({
        code,
        languageId,
        stdin: tc.input,
      });

      const execTime = parseFloat(execResult.time) || 0;
      if (execTime > maxTime) maxTime = execTime;
      if (execResult.memory > maxMemory) maxMemory = execResult.memory;

      let caseStatus = execResult.statusDescription;
      let passed = false;

      if (execResult.statusId === 3) {
        if (execResult.stdout === tc.expectedOutput.trim()) {
          caseStatus = 'Accepted';
          passed = true;
          passedCount += 1;
        } else {
          caseStatus = 'Wrong Answer';
        }
      }

      // Record the first failing status as the overall verdict
      if (!passed && finalStatus === 'Accepted') {
        if (execResult.statusId === 6) {
          finalStatus = 'Compilation Error';
          errorDetail = execResult.compileOutput;
        } else if (execResult.statusId === 5) {
          finalStatus = 'Time Limit Exceeded';
        } else if (execResult.statusId !== 3) {
          finalStatus = 'Runtime Error';
          errorDetail = execResult.stderr;
        } else {
          finalStatus = 'Wrong Answer';
        }
      }

      // Security: Never send hidden test inputs or expected outputs to the frontend
      testCaseSummary.push({
        testCase: i + 1,
        isHidden: tc.isHidden,
        status: caseStatus,
        passed,
        time: execResult.time,
      });

      // Stop early on Compilation Error so we don't waste API calls
      if (finalStatus === 'Compilation Error') {
        break;
      }
    }

    const score = Math.round((passedCount / allTests.length) * 100);

    const submission = await Submission.create({
      user: req.user._id,
      challenge: challenge._id,
      language,
      languageId,
      code,
      status: finalStatus,
      passedTestCases: passedCount,
      totalTestCases: allTests.length,
      executionTime: maxTime.toFixed(3),
      memory: maxMemory,
      score,
    });

    let rewards = null;
    if (finalStatus === 'Accepted') {
    rewards = await processChallengeRewards(req.user._id, challenge);
    }

    res.status(200).json({
    success: true,
    rewards,
    submission: {
        id: submission._id,
        status: submission.status,
        passedTestCases: submission.passedTestCases,
        totalTestCases: submission.totalTestCases,
        score: submission.score,
        executionTime: submission.executionTime,
        memory: submission.memory,
        errorDetail,
        testCaseSummary,
    },
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's recent submissions for a challenge
// @route   GET /api/submissions/challenge/:challengeId
// @access  Private
const getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({
      user: req.user._id,
      challenge: req.params.challengeId,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('language status passedTestCases totalTestCases score executionTime createdAt');

    res.status(200).json({
      success: true,
      submissions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { runCode, submitCode, getMySubmissions };