// ── Entity Types ──────────────────────────────────────────────────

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
  players?: Player[];
  season?: Season;
  player_count?: number;
  match_count?: number;
}

export interface Player {
  id: number;
  first_name: string;
  last_name: string;
  number: number;
  position: PlayerPosition;
  team_id: number;
  active: boolean;
  created_at: string;
  team?: Team;
}

export type PlayerPosition = 'Armador' | 'Opuesto' | 'Punta' | 'Central' | 'Líbero';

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
  result: string | null;
  created_at: string;
  sets?: MatchSet[];
  match_players?: MatchPlayer[];
  team?: Team;
  season?: Season;
}

export type MatchStatus = 'scheduled' | 'live' | 'finished';

export interface MatchSet {
  id: number;
  match_id: number;
  set_number: number;
  team_score: number;
  opponent_score: number;
}

export interface MatchPlayer {
  id: number;
  match_id: number;
  player_id: number;
  player?: Player;
}

export interface Action {
  id: number;
  match_id: number;
  player_id: number;
  set_number: number;
  action_type: ActionType;
  result: ActionResult;
  created_at: string;
  player?: Player;
}

export type ActionType = 'serve' | 'reception' | 'attack' | 'block' | 'defense';

export type ActionResult = 'excellent' | 'positive' | 'neutral' | 'negative' | 'error';

// ── Stats Types ──────────────────────────────────────────────────

export interface ActionBreakdown {
  total: number;
  excellent: number;
  positive: number;
  neutral: number;
  negative: number;
  error: number;
  excellent_pct: number;
  positive_pct: number;
  error_pct: number;
}

export interface PlayerStats {
  player: Player;
  total_actions: number;
  serve: ActionBreakdown;
  reception: ActionBreakdown;
  attack: ActionBreakdown;
  block: ActionBreakdown;
  defense: ActionBreakdown;
  effectiveness: number;
}

export interface TeamStats {
  team: Team;
  total_actions: number;
  matches_played: number;
  matches_won: number;
  matches_lost: number;
  sets_won: number;
  sets_lost: number;
  serve: ActionBreakdown;
  reception: ActionBreakdown;
  attack: ActionBreakdown;
  block: ActionBreakdown;
  defense: ActionBreakdown;
  player_stats: PlayerStats[];
}

export interface DashboardData {
  total_teams: number;
  total_players: number;
  total_matches: number;
  recent_matches: Match[];
  points_by_player: { name: string; points: number }[];
  action_distribution: { name: string; value: number }[];
  performance_over_time: { match: string; effectiveness: number }[];
}

// ── Form / DTO Types ────────────────────────────────────────────

export interface SeasonFormData {
  name: string;
  year: number;
}

export interface TeamFormData {
  name: string;
  short_name: string;
  season_id: number;
}

export interface PlayerFormData {
  first_name: string;
  last_name: string;
  number: number;
  position: PlayerPosition;
  team_id: number;
  active?: boolean;
}

export interface MatchFormData {
  team_id: number;
  opponent_name: string;
  date: string;
  location: string;
  season_id: number;
}

export interface ActionFormData {
  match_id: number;
  player_id: number;
  set_number: number;
  action_type: ActionType;
  result: ActionResult;
}

export interface MatchFilters {
  season_id?: number;
  team_id?: number;
  status?: MatchStatus;
}

export interface ActionFilters {
  match_id?: number;
  player_id?: number;
  set_number?: number;
  action_type?: ActionType;
}
