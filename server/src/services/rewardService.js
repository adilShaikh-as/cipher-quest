const User = require('../models/User');
const Mission = require('../models/Mission');
const Achievement = require('../models/Achievement');

const RANK_ORDER = ['Bronze', 'Silver', 'Gold', 'Diamond', 'Master', 'Arcane'];

const DIFFICULTY_SCORE = {
  Easy: 50,
  Medium: 100,
  Hard: 175,
  Promotion: 250,
};

const checkAndUnlockAchievements = async (user) => {
  const allAchievements = await Achievement.find({});
  const unlockedIds = new Set(user.achievements.map((a) => a.achievement.toString()));
  const newlyUnlocked = [];

  for (const ach of allAchievements) {
    if (unlockedIds.has(ach._id.toString())) continue;

    let qualifies = false;

    switch (ach.unlockCondition) {
      case 'SOLVE_1_CHALLENGE':
        qualifies = user.solvedChallenges.length >= 1;
        break;
      case 'COMPLETE_1_MISSION':
        qualifies = user.completedMissions.length >= 1;
        break;
      case 'REACH_500_XP':
        qualifies = user.xp >= 500;
        break;
      case 'EARN_3_STARS':
        qualifies = user.rankStars >= 3 || RANK_ORDER.indexOf(user.currentRank) >= 1;
        break;
      case 'REACH_SILVER_RANK':
        qualifies = RANK_ORDER.indexOf(user.currentRank) >= 1;
        break;
      default:
        qualifies = false;
    }

    if (qualifies) {
      user.achievements.push({ achievement: ach._id });
      user.xp += ach.xpBonus || 50;
      newlyUnlocked.push({
        name: ach.name,
        xpBonus: ach.xpBonus || 50,
      });
    }
  }

  return newlyUnlocked;
};

const processChallengeRewards = async (userId, challenge) => {
  const user = await User.findById(userId);
  if (!user) return null;

  const alreadySolved = user.solvedChallenges.some(
    (id) => id.toString() === challenge._id.toString()
  );

  // Anti-farming rule: do not award XP or Rank Stars for re-solving the same challenge
  if (alreadySolved) {
    return {
      alreadySolved: true,
      xpEarned: 0,
      rankStarEarned: false,
      missionCompleted: false,
      promotedTo: null,
      newlyUnlockedAchievements: [],
      currentRank: user.currentRank,
      rankStars: user.rankStars,
      promotionEligible: user.promotionEligible,
      totalXp: user.xp,
    };
  }

  // Mark challenge as solved
  user.solvedChallenges.push(challenge._id);

  let xpEarned = challenge.xpReward || 100;
  let scoreEarned = DIFFICULTY_SCORE[challenge.difficulty] || 50;
  let rankStarEarned = false;
  let missionCompleted = false;
  let missionStarsEarned = 0;
  let promotedTo = null;

  // Case 1: Promotion Challenge
  if (challenge.isPromotionChallenge && user.promotionEligible && challenge.targetRank) {
    const currentIndex = RANK_ORDER.indexOf(user.currentRank);
    const targetIndex = RANK_ORDER.indexOf(challenge.targetRank);

    if (targetIndex === currentIndex + 1) {
      user.currentRank = challenge.targetRank;
      user.rankStars = 0;
      user.promotionEligible = false;
      promotedTo = challenge.targetRank;
    }
  } else {
    // Case 2: Normal Mission Challenge -> Award 1 Rank Star (max 5)
    if (user.currentRank !== 'Arcane' && user.rankStars < 5) {
      user.rankStars += 1;
      rankStarEarned = true;

      if (user.rankStars >= 5) {
        user.promotionEligible = true;
      }
    }

    // Check if the parent Mission is now fully completed
    if (challenge.mission) {
      const mission = await Mission.findById(challenge.mission);
      if (mission) {
        const solvedSet = new Set(user.solvedChallenges.map((id) => id.toString()));
        const allMissionChallengesSolved = mission.challenges.every((chId) =>
          solvedSet.has(chId.toString())
        );

        const alreadyCompletedMission = user.completedMissions.some(
          (m) => m.mission.toString() === mission._id.toString()
        );

        if (allMissionChallengesSolved && !alreadyCompletedMission) {
          missionCompleted = true;
          missionStarsEarned = 3;
          xpEarned += mission.xpReward || 200;
          scoreEarned += 100;

          user.completedMissions.push({
            mission: mission._id,
            missionStars: missionStarsEarned,
          });
        }
      }
    }
  }

  user.xp += xpEarned;
  user.competitiveScore += scoreEarned;

  // Check and unlock any newly earned achievements
  const newlyUnlockedAchievements = await checkAndUnlockAchievements(user);

  await user.save();

  return {
    alreadySolved: false,
    xpEarned,
    scoreEarned,
    rankStarEarned,
    missionCompleted,
    missionStarsEarned,
    promotedTo,
    newlyUnlockedAchievements,
    currentRank: user.currentRank,
    rankStars: user.rankStars,
    promotionEligible: user.promotionEligible,
    totalXp: user.xp,
  };
};

module.exports = { processChallengeRewards, checkAndUnlockAchievements, RANK_ORDER };