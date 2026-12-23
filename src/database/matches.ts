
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
};

export async function saveCompletedMatch(
  result: MatchResultInput
) {
  try {
    const existing = await db.getFirstAsync<{ id: number }>(
      `SELECT id
       FROM matches
       WHERE external_id = ?`,
      result.id
    );

    if (existing) {
      console.log("Pertandingan sudah tersimpan:", existing.id);
      return existing.id;
    }

    let savedMatchId = 0;

    const endedAt = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      const matchInsert = await db.runAsync(
        `INSERT INTO matches (
          external_id,
          match_name,
          game_name,
          game_type,
          mode,
          status,
          duration,
          ended_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        result.id,
        result.matchName,
        result.game,
        result.type,
        result.mode,
        "completed",
        result.duration,
        endedAt
      );

      savedMatchId = matchInsert.lastInsertRowId;

      const saveParticipant = async (
        name: string,
        members: string[] = []
      ) => {
        const participantInsert = await db.runAsync(
          `INSERT INTO match_participants (
            match_id,
            participant_name,
            team_name
          ) VALUES (?, ?, ?)`,
          savedMatchId,
          name,
          result.mode === "team" ? name : null
        );

        const participantId = participantInsert.lastInsertRowId;

        await db.runAsync(
          `INSERT INTO match_scores (
            match_id,
            participant_id,
            score
          ) VALUES (?, ?, ?)`,
          savedMatchId,
          participantId,
          Math.max(0, result.scores[name] || 0)
        );

        for (const [index, member] of members.entries()) {
          await db.runAsync(
            `INSERT INTO match_participant_members (
              participant_id,
              member_name,
              member_order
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

    console.log(
      "Pertandingan berhasil disimpan:",
      savedMatchId
    );

    return savedMatchId;
  } catch (error) {
    console.error("Gagal menyimpan pertandingan:", error);
    throw error;
  }
}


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

export async function getMatchHistory(): Promise<MatchHistoryItem[]> {
  try {
    const matches = await db.getAllAsync<MatchHistoryItem>(
      `SELECT
        id,
        external_id,
        match_name,
        game_name,
        game_type,
        mode,
        status,
        duration,
        started_at,
        ended_at
      FROM matches
      WHERE status IN ('completed', 'cancelled')
      ORDER BY ended_at DESC, id DESC`
    );

    return matches;
  } catch (error) {
    console.error("Gagal mengambil riwayat pertandingan:", error);
    throw error;
  }
}

export async function getMatchById(
  matchId: number
): Promise<MatchResultInput | null> {
  try {
    const match = await db.getFirstAsync<{
      id: number;
      external_id: string | null;
      match_name: string;
      game_name: string;
      game_type: string | null;
      mode: string;
      duration: number;
    }>(
      `SELECT
        id,
        external_id,
        match_name,
        game_name,
        game_type,
        mode,
        duration
      FROM matches
      WHERE id = ?`,
      matchId
    );

    if (!match) return null;

    const participantRows = await db.getAllAsync<{
      id: number;
      participant_name: string;
      team_name: string | null;
      score: number;
    }>(
      `SELECT
        mp.id,
        mp.participant_name,
        mp.team_name,
        COALESCE(ms.score, 0) AS score
      FROM match_participants mp
      LEFT JOIN match_scores ms
        ON ms.participant_id = mp.id
        AND ms.match_id = mp.match_id
      WHERE mp.match_id = ?
      ORDER BY mp.id ASC`,
      matchId
    );

    const scores: Record<string, number> = {};

    if (match.mode === "team") {
      const teams: MatchTeam[] = [];

      for (const participant of participantRows) {
        const teamName =
          participant.team_name ?? participant.participant_name;

        const members = await db.getAllAsync<{ member_name: string }>(
          `SELECT member_name
          FROM match_participant_members
          WHERE participant_id = ?
          ORDER BY member_order ASC, id ASC`,
          participant.id
        );

        teams.push({
          id: participant.id,
          name: teamName,
          members: members.map((member) => member.member_name),
        });

        scores[teamName] = participant.score;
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
      };
    }

    const players = participantRows.map((participant) => {
      scores[participant.participant_name] = participant.score;
      return participant.participant_name;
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
    };
  } catch (error) {
    console.error("Gagal mengambil detail pertandingan:", error);
    throw error;
  }
}

export async function deleteMatch(matchId: number): Promise<void> {
  try {
    await db.runAsync(
      `DELETE FROM matches WHERE id = ?`,
      matchId
    );

    console.log("Pertandingan berhasil dihapus:", matchId);
  } catch (error) {
    console.error("Gagal menghapus pertandingan:", error);
    throw error;
  }
}
