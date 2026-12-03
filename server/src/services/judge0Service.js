const axios = require('axios');

// Maps our Judge0 language IDs to OnlineCompiler.io / Piston runtimes
const LANGUAGE_MAP = {
  71: { language: 'python', version: '*', fileName: 'main.py' },
  63: { language: 'javascript', version: '*', fileName: 'main.js' },
  54: { language: 'cpp', version: '*', fileName: 'main.cpp' },
  50: { language: 'c', version: '*', fileName: 'main.c' },
  62: { language: 'java', version: '*', fileName: 'Main.java' },
};

/**
 * Executes a single test case via OnlineCompiler.io and returns normalized results.
 */
const executeOnJudge0 = async ({ code, languageId, stdin }) => {
  const apiKey = process.env.ONLINECOMPILER_API_KEY;

  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error(
      'Execution API key is missing. Add ONLINECOMPILER_API_KEY to server/.env'
    );
  }

  const runtime = LANGUAGE_MAP[languageId];
  if (!runtime) {
    throw new Error(`Unsupported language ID: ${languageId}`);
  }

  const startTime = Date.now();

  const response = await axios.post(
    'https://api.onlinecompiler.io/api/v2/piston/execute',
    {
      language: runtime.language,
      version: runtime.version,
      files: [{ name: runtime.fileName, content: code }],
      stdin: stdin || '',
    },
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: apiKey, // Bare key, no "Bearer " prefix
      },
      timeout: 20000,
    }
  );

  const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(3);
  const { compile, run } = response.data;

  // Check for compilation error first (C, C++, Java)
  if (compile && compile.code !== 0) {
    return {
      stdout: '',
      stderr: '',
      compileOutput: (compile.stderr || compile.output || 'Compilation failed').trim(),
      statusId: 6, // Compilation Error
      statusDescription: 'Compilation Error',
      time: elapsedSec,
      memory: 0,
    };
  }

  // Check for runtime error or timeout
  if (run && run.signal === 'SIGKILL') {
    return {
      stdout: (run.stdout || '').trim(),
      stderr: (run.stderr || '').trim(),
      compileOutput: '',
      statusId: 5, // Time Limit Exceeded
      statusDescription: 'Time Limit Exceeded',
      time: elapsedSec,
      memory: 0,
    };
  }

  if (run && run.code !== 0) {
    return {
      stdout: (run.stdout || '').trim(),
      stderr: (run.stderr || run.output || 'Runtime Error').trim(),
      compileOutput: '',
      statusId: 11, // Runtime Error
      statusDescription: 'Runtime Error',
      time: elapsedSec,
      memory: 0,
    };
  }

  // Clean execution (statusId 3 = Accepted by runner, output checked by controller)
  return {
    stdout: (run?.stdout || '').trim(),
    stderr: (run?.stderr || '').trim(),
    compileOutput: '',
    statusId: 3,
    statusDescription: 'Accepted',
    time: elapsedSec,
    memory: 0,
  };
};

module.exports = { executeOnJudge0 };