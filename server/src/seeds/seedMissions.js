const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Mission = require('../models/Mission');
const Challenge = require('../models/Challenge');

dotenv.config();

const missionsData = [
  {
    title: 'Operation Firewall Breach',
    slug: 'operation-firewall-breach',
    category: 'Cybersecurity',
    description: 'Detect suspicious login attempts and isolate compromised IP addresses before the core server falls.',
    story: 'At 02:14 AM, an automated brute-force attack hit the national power grid gateway. As the on-call security engineer, you must write a fast log analyzer to flag rogue IP addresses.',
    realWorldScenario: 'Security Operations Centers (SOC) process millions of authentication logs per minute to detect brute-force attacks in real time.',
    difficulty: 'Easy',
    programmingConcepts: ['Strings', 'Hash Maps', 'Frequency Counting'],
    xpReward: 200,
    order: 1,
    challenges: [
      {
        title: 'Flag the Rogue IP',
        problemStatement: 'Given N failed login attempts (each represented by an integer IP ID), find the IP ID that appears the most times. If there is a tie, return the smallest IP ID.',
        realWorldContext: 'Identifying the primary source of a brute-force attack allows firewalls to automatically block the attacker.',
        inputFormat: 'First line contains integer N. Second line contains N space-separated integers representing IP IDs.',
        outputFormat: 'Print a single integer: the most frequent IP ID.',
        constraints: '1 <= N <= 10^5, 1 <= IP ID <= 10^9',
        difficulty: 'Easy',
        xpReward: 100,
        sampleTestCases: [
          { input: '6\n101 202 101 303 202 101', expectedOutput: '101', explanation: '101 appears 3 times, more than any other IP.' },
        ],
        hiddenTestCases: [
          { input: '4\n50 20 50 20', expectedOutput: '20' },
          { input: '5\n9 9 9 9 9', expectedOutput: '9' },
        ],
      },
    ],
  },
  {
    title: 'Vault Guard: Fraud Shield',
    slug: 'vault-guard-fraud-shield',
    category: 'Banking & Fraud Detection',
    description: 'Analyze real-time credit card transactions to catch anomalous spending spikes.',
    story: 'A syndicate is draining accounts using rapid micro-transactions followed by massive withdrawals. Build the detection engine to flag suspicious pairs of transactions.',
    realWorldScenario: 'Modern fintech engines scan transaction streams for anomalous sums and velocity patterns within milliseconds.',
    difficulty: 'Easy',
    programmingConcepts: ['Arrays', 'Two Pointers', 'Hash Tables'],
    xpReward: 250,
    order: 2,
    challenges: [
      {
        title: 'Suspicious Transfer Pair',
        problemStatement: 'Given an array of N transaction amounts and a target fraud threshold T, determine if any two distinct transactions sum up exactly to T. Print YES if such a pair exists, otherwise print NO.',
        realWorldContext: 'Fraudsters often split a stolen amount across two transfers to evade single-transaction limits.',
        inputFormat: 'First line: two integers N and T. Second line: N space-separated integers.',
        outputFormat: 'Print YES or NO.',
        constraints: '2 <= N <= 10^5, 1 <= T <= 10^9',
        difficulty: 'Easy',
        xpReward: 125,
        sampleTestCases: [
          { input: '5 1000\n250 400 600 150 900', expectedOutput: 'YES', explanation: '400 + 600 = 1000.' },
        ],
        hiddenTestCases: [
          { input: '4 500\n100 200 150 50', expectedOutput: 'NO' },
          { input: '3 10\n5 5 1', expectedOutput: 'YES' },
        ],
      },
    ],
  },
  {
    title: 'Code Blue: Triage Router',
    slug: 'code-blue-triage-router',
    category: 'Hospital Emergency Management',
    description: 'Prioritize incoming ER patients by severity score so critical cases are treated first.',
    story: 'A city-wide storm has flooded Metro General Hospital with emergency arrivals. Your routing algorithm must sort patients by urgency without losing arrival order for equal priorities.',
    realWorldScenario: 'Hospital management systems rely on priority queues and stable sorting to allocate ICU beds and trauma teams efficiently.',
    difficulty: 'Medium',
    programmingConcepts: ['Sorting', 'Priority Queues', 'Greedy Algorithms'],
    xpReward: 300,
    order: 3,
    challenges: [
      {
        title: 'Critical Care Queue',
        problemStatement: 'Given N patients with severity scores, print the top K highest severity scores in descending order.',
        realWorldContext: 'During mass-casualty triage, doctors must immediately identify the K most critical patients.',
        inputFormat: 'First line: two integers N and K. Second line: N space-separated severity scores.',
        outputFormat: 'Print K space-separated integers in descending order.',
        constraints: '1 <= K <= N <= 10^5',
        difficulty: 'Medium',
        xpReward: 150,
        sampleTestCases: [
          { input: '6 3\n40 95 20 88 75 99', expectedOutput: '99 95 88', explanation: 'Top 3 highest severity scores.' },
        ],
        hiddenTestCases: [
          { input: '4 2\n10 10 10 10', expectedOutput: '10 10' },
          { input: '5 1\n12 45 78 34 23', expectedOutput: '78' },
        ],
      },
    ],
  },
  {
    title: 'Orbital Rescue: Horizon-9',
    slug: 'orbital-rescue-horizon-9',
    category: 'Space Navigation & Rescue',
    description: 'Calculate fuel-optimal trajectory windows to rescue a stranded lunar supply craft.',
    story: 'Horizon-9 lost main thruster control in low lunar orbit. With limited oxygen remaining, you must compute the minimum fuel cost to reach the safe docking corridor.',
    realWorldScenario: 'Aerospace guidance systems use dynamic programming and shortest-path algorithms to optimize delta-v fuel burns.',
    difficulty: 'Medium',
    programmingConcepts: ['Dynamic Programming', 'Sliding Window', 'Prefix Sums'],
    xpReward: 350,
    order: 4,
    challenges: [
      {
        title: 'Minimum Fuel Corridor',
        problemStatement: 'Given an array of N orbital sector fuel costs and a window size K, find the minimum total fuel cost of any K consecutive sectors.',
        realWorldContext: 'Finding the lowest-resistance continuous flight corridor preserves critical thruster fuel.',
        inputFormat: 'First line: two integers N and K. Second line: N space-separated integers.',
        outputFormat: 'Print a single integer: the minimum sum of K consecutive sectors.',
        constraints: '1 <= K <= N <= 10^5',
        difficulty: 'Medium',
        xpReward: 175,
        sampleTestCases: [
          { input: '6 3\n10 4 2 5 6 3', expectedOutput: '11', explanation: 'Subarray [4, 2, 5] has the minimum sum of 11.' },
        ],
        hiddenTestCases: [
          { input: '5 2\n9 8 7 6 5', expectedOutput: '11' },
          { input: '3 3\n1 2 3', expectedOutput: '6' },
        ],
      },
    ],
  },
  {
    title: 'Zero-Day: Cipher Core',
    slug: 'zero-day-cipher-core',
    category: 'Advanced Security & Problem Solving',
    description: 'Validate encrypted packet brackets and neutralize a polymorphic zero-day payload.',
    story: 'An encrypted command-and-control packet is propagating through the defense network. Before decrypting it, you must verify its structural integrity to prevent a buffer overflow.',
    realWorldScenario: 'Compilers, parsers, and intrusion prevention systems validate nested protocol frames using stack-based automata.',
    difficulty: 'Hard',
    programmingConcepts: ['Stacks', 'String Parsing', 'Algorithmic Validation'],
    xpReward: 450,
    order: 5,
    challenges: [
      {
        title: 'Packet Frame Validator',
        problemStatement: 'Given a string consisting only of the characters (, ), {, }, [, and ], determine if the packet frame is valid (every opening bracket is closed by the same type in the correct order). Print VALID or INVALID.',
        realWorldContext: 'Malformed nested payloads are a common vector for parser-level denial-of-service attacks.',
        inputFormat: 'A single line containing the bracket string S.',
        outputFormat: 'Print VALID or INVALID.',
        constraints: '1 <= |S| <= 10^5',
        difficulty: 'Hard',
        xpReward: 225,
        sampleTestCases: [
          { input: '{[()]}', expectedOutput: 'VALID', explanation: 'All brackets are properly matched and nested.' },
        ],
        hiddenTestCases: [
          { input: '{[(])}', expectedOutput: 'INVALID' },
          { input: '()[]{}', expectedOutput: 'VALID' },
        ],
      },
    ],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing missions and challenges to avoid duplicates
    await Challenge.deleteMany({});
    await Mission.deleteMany({});

    for (const missionItem of missionsData) {
      const { challenges, ...missionFields } = missionItem;

      const createdMission = await Mission.create(missionFields);

      const challengeIds = [];
      for (const ch of challenges) {
        const createdChallenge = await Challenge.create({
          ...ch,
          mission: createdMission._id,
        });
        challengeIds.push(createdChallenge._id);
      }

      createdMission.challenges = challengeIds;
      await createdMission.save();
    }

    console.log('Successfully seeded 5 original missions and their challenges!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();