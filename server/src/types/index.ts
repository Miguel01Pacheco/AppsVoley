// ============================================================
// Tipos e interfaces para la aplicación de estadísticas de vóley
// ============================================================

// --- Enums ---

export type PlayerPosition = 'armador' | 'opuesto' | 'punta' | 'central' | 'libero';

export type MatchStatus = 'scheduled' | 'live' | 'finished';

export type MatchResult = 'win' | 'loss' | null;

export type ActionType = 'serve' | 'reception' | 'attack' | 'block' | 'defense';

export type ActionResult = 'excellent' | 'positive' | 'neutral' | 'negative' | 'error';

// --- Entidades principales ---

export interface Season {
  id: number;
  name: string;
  year: number;
  created_at: string;
}

export interface Team {
  id: number;
  name: string;
  short_name: string;
  season_id: number;
  created_at: string;
}

export interface Player {
  id: number;
  first_name: string;
  last_name: string;
  number: number;
  position: PlayerPosition;
  team_id: number;
  active: 0 | 1;
  created_at: string;
}

export interface Match {
  id: number;
  team_id: number;
  opponent_name: string;
  date: string;
  location: string;
  season_id: number;
  status: MatchStatus;
  sets_won: number;
  sets_lost: number;
  result: MatchResult;
  created_at: string;
}

export interface MatchSet {
  id: number;
  match_id: number;
  set_number: number; // 1-5
  team_score: number;
  opponent_score: number;
}

export interface MatchPlayer {
  id: number;
  match_id: number;
  player_id: number;
}

export interface Action {
  id: number;
  match_id: number;
  player_id: number;
  set_number: number;
  action_type: ActionType;
  result: ActionResult;
  created_at: string;
}

// --- Interfaces de respuesta con relaciones ---

export interface TeamWithPlayers extends Team {
  players: Player[];
}

export interface MatchWithDetails extends Match {
  sets: MatchSet[];
  match_players: (MatchPlayer & {
    first_name: string;
    last_name: string;
    number: number;
    position: PlayerPosition;
  })[];
  team_name?: string;
}

// --- Interfaces de estadísticas ---

export interface ActionTypeStats {
  action_type: ActionType;
  total: number;
  excellent: number;
  positive: number;
  neutral: number;
  negative: number;
  error: number;
}

export interface PlayerStats {
  player_id: number;
  first_name: string;
  last_name: string;
  number: number;
  position: PlayerPosition;
  total_actions: number;
  total_points: number;
  total_errors: number;
  action_breakdown: ActionTypeStats[];
}

export interface TeamStats {
  team_id: number;
  team_name: string;
  season_id: number;
  total_matches: number;
  wins: number;
  losses: number;
  sets_won: number;
  sets_lost: number;
  total_actions: number;
  total_points: number;
  total_errors: number;
  action_breakdown: ActionTypeStats[];
  player_stats: PlayerStats[];
}

export interface TopPerformer {
  player_id: number;
  first_name: string;
  last_name: string;
  number: number;
  team_name: string;
  total_points: number;
  total_actions: number;
}

export interface DashboardData {
  recent_matches: MatchWithDetails[];
  top_performers: TopPerformer[];
  overall_stats: {
    total_seasons: number;
    total_teams: number;
    total_players: number;
    total_matches: number;
    total_actions: number;
  };
}

// --- Interfaces para request bodies ---

export interface CreateSeasonBody {
  name: string;
  year: number;
}

export interface CreateTeamBody {
  name: string;
  short_name: string;
  season_id: number;
}

export interface CreatePlayerBody {
  first_name: string;
  last_name: string;
  number: number;
  position: PlayerPosition;
  team_id: number;
  active?: 0 | 1;
}

export interface CreateMatchBody {
  team_id: number;
  opponent_name: string;
  date: string;
  location: string;
  season_id: number;
}

export interface CreateActionBody {
  match_id: number;
  player_id: number;
  set_number: number;
  action_type: ActionType;
  result: ActionResult;
}

export interface UpdateMatchSetBody {
  set_number: number;
  team_score: number;
  opponent_score: number;
}
