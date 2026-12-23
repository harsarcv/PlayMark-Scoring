
import { db } from "./database";

export type MatchTeam = {
  id: number;
  name: string;
  members: string[];
};

export type MatchResultInput = {
  id: string;
  game: string;
  type: string;
  matchName: string;
  mode: string;
  scores: Record<string, number>;
  participants: string[] | MatchTeam[];
  duration: number;
  endedAt?: string;
};

export type ActiveMatch = MatchResultInput & {
  isPaused: boolean;
  accumulatedSeconds: number;
  startedAt: number | null;
};

export type MatchHistoryItem = {
  id: number;
  external_id: string | null;
  match_name: string;
  game_name: string;
  game_type: string | null;
  mode: string;
  status: string;
  duration: number;
  started_at: string;
  ended_at: string | null;
};

export async function saveActiveMatch(
  match: ActiveMatch
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO active_match (id, payload, updated_at)
     VALUES (1, ?, ?)`,
    JSON.stringify(match),
    new Date().toISOString()
  );
}

export async function getActiveMatch(): Promise<ActiveMatch | null> {
  const row = await db.getFirstAsync<{ payload: string }>(
    "SELECT payload FROM active_match WHERE id = 1"
  );

  if (!row) return null;

  try {
    return JSON.parse(row.payload) as ActiveMatch;
  } catch {
    await deleteActiveMatch();
    return null;
  }
}

export async function deleteActiveMatch(): Promise<void> {
  await db.runAsync("DELETE FROM active_match WHERE id = 1");
}

export async function saveCompletedMatch(
  result: MatchResultInput
): Promise<number> {
  const existing = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM matches WHERE external_id = ?",
    result.id
  );

  if (existing) return existing.id;

  let savedMatchId = 0;
  const endedAt = result.endedAt || new Date().toISOString();

  await db.withTransactionAsync(async () => {
    const inserted = await db.runAsync(
      `INSERT INTO matches (
        external_id, match_name, game_name, game_type,
        mode, status, duration, ended_at
      ) VALUES (?, ?, ?, ?, ?, 'completed', ?, ?)`,
      result.id,
      result.matchName,
      result.game,
      result.type,
      result.mode,
      result.duration,
      endedAt
    );

    savedMatchId = inserted.lastInsertRowId;

    const saveParticipant = async (
      name: string,
      members: string[] = []
    ) => {
      const participant = await db.runAsync(
        `INSERT INTO match_participants (
          match_id, participant_name, team_name
        ) VALUES (?, ?, ?)`,
        savedMatchId,
        name,
        result.mode === "team" ? name : null
      );

      const participantId = participant.lastInsertRowId;

      await db.runAsync(
        `INSERT INTO match_scores (
          match_id, participant_id, score
        ) VALUES (?, ?, ?)`,
        savedMatchId,
        participantId,
        Math.max(0, result.scores[name] || 0)
      );

      for (const [index, member] of members.entries()) {
        await db.runAsync(
          `INSERT INTO match_participant_members (
            participant_id, member_name, member_order
          ) VALUES (?, ?, ?)`,
          participantId,
          member,
          index
        );
      }
    };

    if (result.mode === "team") {
      for (const team of result.participants as MatchTeam[]) {
        await saveParticipant(team.name, team.members);
      }
    } else {
      for (const player of result.participants as string[]) {
        await saveParticipant(player);
      }
    }
  });

  return savedMatchId;
}

export async function getMatchHistory(): Promise<MatchHistoryItem[]> {
  return db.getAllAsync<MatchHistoryItem>(
    `SELECT id, external_id, match_name, game_name, game_type,
      mode, status, duration, started_at, ended_at
     FROM matches
     WHERE status IN ('completed', 'cancelled')
     ORDER BY ended_at DESC, id DESC`
  );
}

export async function getMatchById(
  matchId: number
): Promise<MatchResultInput | null> {
  const match = await db.getFirstAsync<{
    id: number;
    external_id: string | null;
    match_name: string;
    game_name: string;
    game_type: string | null;
    mode: string;
    duration: number;
    ended_at: string | null;
  }>(
    `SELECT id, external_id, match_name, game_name,
      game_type, mode, duration, ended_at
     FROM matches WHERE id = ?`,
    matchId
  );

  if (!match) return null;

  const rows = await db.getAllAsync<{
    id: number;
    participant_name: string;
    team_name: string | null;
    score: number;
  }>(
    `SELECT mp.id, mp.participant_name, mp.team_name,
      COALESCE(ms.score, 0) AS score
     FROM match_participants mp
     LEFT JOIN match_scores ms
       ON ms.participant_id = mp.id AND ms.match_id = mp.match_id
     WHERE mp.match_id = ?
     ORDER BY mp.id ASC`,
    matchId
  );

  const scores: Record<string, number> = {};

  if (match.mode === "team") {
    const teams: MatchTeam[] = [];

    for (const row of rows) {
      const name = row.team_name ?? row.participant_name;

      const members = await db.getAllAsync<{ member_name: string }>(
        `SELECT member_name FROM match_participant_members
         WHERE participant_id = ?
         ORDER BY member_order ASC, id ASC`,
        row.id
      );

      teams.push({
        id: row.id,
        name,
        members: members.map((item) => item.member_name),
      });

      scores[name] = row.score;
    }

    return {
      id: match.external_id ?? String(match.id),
      game: match.game_name,
      type: match.game_type ?? "",
      matchName: match.match_name,
      mode: match.mode,
      scores,
      participants: teams,
      duration: match.duration,
      endedAt: match.ended_at ?? undefined,
    };
  }

  const players = rows.map((row) => {
    scores[row.participant_name] = row.score;
    return row.participant_name;
  });

  return {
    id: match.external_id ?? String(match.id),
    game: match.game_name,
    type: match.game_type ?? "",
    matchName: match.match_name,
    mode: match.mode,
    scores,
    participants: players,
    duration: match.duration,
    endedAt: match.ended_at ?? undefined,
  };
}

export async function deleteMatch(matchId: number): Promise<void> {
  await db.runAsync("DELETE FROM matches WHERE id = ?", matchId);
}
