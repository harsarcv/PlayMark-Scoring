
export { db, initializeDatabase } from "./database";

export {
  saveActiveMatch,
  getActiveMatch,
  deleteActiveMatch,
  saveCompletedMatch,
  getMatchHistory,
  getMatchById,
  deleteMatch,
} from "./matches";

export type {
  MatchResultInput,
  MatchTeam,
  MatchHistoryItem,
  ActiveMatch,
} from "./matches";
