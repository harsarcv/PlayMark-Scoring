
export { db, initializeDatabase } from "./database";

export {
  saveCompletedMatch,
  getMatchHistory,
  getMatchById,
  deleteMatch,
} from "./matches";

export type {
  MatchResultInput,
  MatchTeam,
  MatchHistoryItem,
} from "./matches";


