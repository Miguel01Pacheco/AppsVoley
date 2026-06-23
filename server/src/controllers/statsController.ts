import { Request, Response } from 'express';
import db from '../db/database';

// Helper: build action breakdown from raw rows
function buildBreakdown(rows: any[], actionType: string) {
  const filtered = rows.filter((r: any) => r.action_type === actionType);
  const total = filtered.length;
  const excellent = filtered.filter((r: any) => r.result === 'excellent').length;
  const positive = filtered.filter((r: any) => r.result === 'positive').length;
  const neutral = filtered.filter((r: any) => r.result === 'neutral').length;
  const negative = filtered.filter((r: any) => r.result === 'negative').length;
  const error = filtered.filter((r: any) => r.result === 'error').length;
  return {
    total,
    excellent,
    positive,
    neutral,
    negative,
    error,
    excellent_pct: total > 0 ? Math.round((excellent / total) * 100) : 0,
    positive_pct: total > 0 ? Math.round((positive / total) * 100) : 0,
    error_pct: total > 0 ? Math.round((error / total) * 100) : 0,
  };
}

/**
 * GET /api/stats/player/:playerId
 * Estadísticas completas de un jugador (opcionalmente por temporada)
 */
export const getPlayerStats = (req: Request, res: Response) => {
  try {
    const { playerId } = req.params;
    const { season_id } = req.query;

    const player: any = db.prepare(`
      SELECT p.*, t.name as team_name, t.short_name as team_short_name
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE p.id = ?
    `).get(playerId);

    if (!player) return res.status(404).json({ error: 'Jugador no encontrado' });

    let actionsQuery = `
      SELECT a.* FROM actions a
      JOIN matches m ON a.match_id = m.id
      WHERE a.player_id = ?
    `;
    const params: any[] = [playerId];

    if (season_id) {
      actionsQuery += ' AND m.season_id = ?';
      params.push(season_id);
    }

    const actions: any[] = db.prepare(actionsQuery).all(...params);

    // Per-match effectiveness for performance over time
    const matchIds = [...new Set(actions.map((a: any) => a.match_id))];
    const performanceOverTime: any[] = [];

    for (const mId of matchIds) {
      const matchActions = actions.filter((a: any) => a.match_id === mId);
      const matchInfo: any = db.prepare('SELECT opponent_name, date FROM matches WHERE id = ?').get(mId);
      const total = matchActions.length;
      const excellent = matchActions.filter((a: any) => a.result === 'excellent').length;
      const errors = matchActions.filter((a: any) => a.result === 'error').length;
      performanceOverTime.push({
        match_id: mId,
        opponent: matchInfo?.opponent_name || 'Desconocido',
        date: matchInfo?.date || '',
        effectiveness: total > 0 ? Math.round(((excellent - errors) / total) * 100) : 0,
        total_actions: total,
      });
    }

    // Sort by date
    performanceOverTime.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const stats = {
      player: {
        ...player,
        team: { name: player.team_name, short_name: player.team_short_name },
      },
      total_actions: actions.length,
      serve: buildBreakdown(actions, 'serve'),
      reception: buildBreakdown(actions, 'reception'),
      attack: buildBreakdown(actions, 'attack'),
      block: buildBreakdown(actions, 'block'),
      defense: buildBreakdown(actions, 'defense'),
      effectiveness: actions.length > 0
        ? Math.round(((actions.filter((a: any) => a.result === 'excellent').length -
            actions.filter((a: any) => a.result === 'error').length) / actions.length) * 100)
        : 0,
      performance_over_time: performanceOverTime,
    };

    res.json(stats);
  } catch (error) {
    console.error('Error getting player stats:', error);
    res.status(500).json({ error: 'Error obteniendo estadísticas del jugador' });
  }
};

/**
 * GET /api/stats/team/:teamId
 * Estadísticas del equipo (opcionalmente por temporada)
 */
export const getTeamStats = (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const { season_id } = req.query;

    const team: any = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
    if (!team) return res.status(404).json({ error: 'Equipo no encontrado' });

    // Get matches
    let matchQuery = 'SELECT * FROM matches WHERE team_id = ?';
    const matchParams: any[] = [teamId];
    if (season_id) {
      matchQuery += ' AND season_id = ?';
      matchParams.push(season_id);
    }
    const matches: any[] = db.prepare(matchQuery).all(...matchParams);

    const matchIds = matches.map((m: any) => m.id);
    const finishedMatches = matches.filter((m: any) => m.status === 'finished');

    // Get all actions for these matches
    let actions: any[] = [];
    if (matchIds.length > 0) {
      const placeholders = matchIds.map(() => '?').join(',');
      actions = db.prepare(`SELECT * FROM actions WHERE match_id IN (${placeholders})`).all(...matchIds);
    }

    // Get players for this team
    const players: any[] = db.prepare('SELECT * FROM players WHERE team_id = ?').all(teamId);

    // Player stats
    const playerStats = players.map((player: any) => {
      const playerActions = actions.filter((a: any) => a.player_id === player.id);
      return {
        player,
        total_actions: playerActions.length,
        serve: buildBreakdown(playerActions, 'serve'),
        reception: buildBreakdown(playerActions, 'reception'),
        attack: buildBreakdown(playerActions, 'attack'),
        block: buildBreakdown(playerActions, 'block'),
        defense: buildBreakdown(playerActions, 'defense'),
        effectiveness: playerActions.length > 0
          ? Math.round(((playerActions.filter((a: any) => a.result === 'excellent').length -
              playerActions.filter((a: any) => a.result === 'error').length) / playerActions.length) * 100)
          : 0,
      };
    });

    const stats = {
      team,
      total_actions: actions.length,
      matches_played: finishedMatches.length,
      matches_won: finishedMatches.filter((m: any) => m.result === 'win').length,
      matches_lost: finishedMatches.filter((m: any) => m.result === 'loss').length,
      sets_won: finishedMatches.reduce((sum: number, m: any) => sum + (m.sets_won || 0), 0),
      sets_lost: finishedMatches.reduce((sum: number, m: any) => sum + (m.sets_lost || 0), 0),
      serve: buildBreakdown(actions, 'serve'),
      reception: buildBreakdown(actions, 'reception'),
      attack: buildBreakdown(actions, 'attack'),
      block: buildBreakdown(actions, 'block'),
      defense: buildBreakdown(actions, 'defense'),
      player_stats: playerStats.sort((a, b) => b.total_actions - a.total_actions),
    };

    res.json(stats);
  } catch (error) {
    console.error('Error getting team stats:', error);
    res.status(500).json({ error: 'Error obteniendo estadísticas del equipo' });
  }
};

/**
 * GET /api/stats/dashboard
 * Datos para el dashboard principal
 */
export const getDashboard = (req: Request, res: Response) => {
  try {
    const totalTeams = (db.prepare('SELECT COUNT(*) as count FROM teams').get() as any).count;
    const totalPlayers = (db.prepare('SELECT COUNT(*) as count FROM players').get() as any).count;
    const totalMatches = (db.prepare('SELECT COUNT(*) as count FROM matches').get() as any).count;

    // Recent matches with team names
    const recentMatches = db.prepare(`
      SELECT m.*, t.name as team_name, t.short_name as team_short_name
      FROM matches m
      LEFT JOIN teams t ON m.team_id = t.id
      ORDER BY m.date DESC LIMIT 5
    `).all();

    // Points by player (top 10 - excellent results in attack, block, serve)
    const pointsByPlayer = db.prepare(`
      SELECT 
        p.first_name || ' ' || p.last_name as name,
        COUNT(*) as points
      FROM actions a
      JOIN players p ON a.player_id = p.id
      WHERE a.result = 'excellent' AND a.action_type IN ('attack', 'block', 'serve')
      GROUP BY a.player_id
      ORDER BY points DESC
      LIMIT 10
    `).all();

    // Action distribution
    const actionDistribution = db.prepare(`
      SELECT 
        action_type as name,
        COUNT(*) as value
      FROM actions
      GROUP BY action_type
    `).all();

    // Performance over time (last 10 matches)
    const perfMatches: any[] = db.prepare(`
      SELECT m.id, m.opponent_name, m.date
      FROM matches m
      WHERE m.status = 'finished'
      ORDER BY m.date DESC
      LIMIT 10
    `).all();

    const performanceOverTime = perfMatches.reverse().map((m: any) => {
      const matchActions: any[] = db.prepare('SELECT * FROM actions WHERE match_id = ?').all(m.id);
      const total = matchActions.length;
      const excellent = matchActions.filter((a: any) => a.result === 'excellent').length;
      const errors = matchActions.filter((a: any) => a.result === 'error').length;
      return {
        match: m.opponent_name,
        date: m.date,
        effectiveness: total > 0 ? Math.round(((excellent - errors) / total) * 100) : 0,
      };
    });

    // Errors by player (for error analysis chart)
    const errorsByPlayer = db.prepare(`
      SELECT 
        p.first_name || ' ' || p.last_name as name,
        COUNT(*) as errors
      FROM actions a
      JOIN players p ON a.player_id = p.id
      WHERE a.result = 'error'
      GROUP BY a.player_id
      ORDER BY errors DESC
      LIMIT 10
    `).all();

    // Reception quality 
    const receptionQuality = db.prepare(`
      SELECT 
        result as name,
        COUNT(*) as value
      FROM actions
      WHERE action_type = 'reception'
      GROUP BY result
    `).all();

    // Attack effectiveness
    const attackEffectiveness = db.prepare(`
      SELECT 
        result as name,
        COUNT(*) as value
      FROM actions
      WHERE action_type = 'attack'
      GROUP BY result
    `).all();

    res.json({
      total_teams: totalTeams,
      total_players: totalPlayers,
      total_matches: totalMatches,
      recent_matches: recentMatches,
      points_by_player: pointsByPlayer,
      errors_by_player: errorsByPlayer,
      action_distribution: actionDistribution,
      reception_quality: receptionQuality,
      attack_effectiveness: attackEffectiveness,
      performance_over_time: performanceOverTime,
    });
  } catch (error) {
    console.error('Error getting dashboard:', error);
    res.status(500).json({ error: 'Error obteniendo datos del dashboard' });
  }
};

/**
 * GET /api/stats/export/player/:playerId
 * Exportar stats de jugador como CSV
 */
export const exportPlayerStats = (req: Request, res: Response) => {
  try {
    const { playerId } = req.params;

    const player: any = db.prepare(`
      SELECT p.*, t.name as team_name
      FROM players p
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE p.id = ?
    `).get(playerId);

    if (!player) return res.status(404).json({ error: 'Jugador no encontrado' });

    const actions: any[] = db.prepare(`
      SELECT a.*, m.opponent_name, m.date
      FROM actions a
      JOIN matches m ON a.match_id = m.id
      WHERE a.player_id = ?
      ORDER BY m.date, a.created_at
    `).all(playerId);

    // Build CSV
    const header = 'Fecha,Rival,Set,Acción,Resultado';
    const actionLabels: Record<string, string> = {
      serve: 'Saque',
      reception: 'Recepción',
      attack: 'Ataque',
      block: 'Bloqueo',
      defense: 'Defensa',
    };
    const resultLabels: Record<string, string> = {
      excellent: 'Excelente',
      positive: 'Positivo',
      neutral: 'Neutro',
      negative: 'Negativo',
      error: 'Error',
    };

    const rows = actions.map((a: any) =>
      `${a.date},${a.opponent_name},${a.set_number},${actionLabels[a.action_type] || a.action_type},${resultLabels[a.result] || a.result}`
    );

    // Summary section
    const summary = [
      '',
      `Jugador:,${player.first_name} ${player.last_name}`,
      `Equipo:,${player.team_name}`,
      `Posición:,${player.position}`,
      `Número:,${player.number}`,
      `Total acciones:,${actions.length}`,
      '',
      'Resumen por Acción',
      'Acción,Total,Excelente,Positivo,Neutro,Negativo,Error,%Excelente,%Error',
    ];

    const actionTypes = ['serve', 'reception', 'attack', 'block', 'defense'];
    for (const at of actionTypes) {
      const bd = buildBreakdown(actions, at);
      summary.push(`${actionLabels[at]},${bd.total},${bd.excellent},${bd.positive},${bd.neutral},${bd.negative},${bd.error},${bd.excellent_pct}%,${bd.error_pct}%`);
    }

    const csv = [...summary, '', 'Detalle de Acciones', header, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="stats_${player.first_name}_${player.last_name}.csv"`);
    // BOM for Excel UTF-8 compatibility
    res.send('\uFEFF' + csv);
  } catch (error) {
    console.error('Error exporting player stats:', error);
    res.status(500).json({ error: 'Error exportando estadísticas' });
  }
};

/**
 * GET /api/stats/export/team/:teamId
 * Exportar stats del equipo como CSV
 */
export const exportTeamStats = (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;

    const team: any = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
    if (!team) return res.status(404).json({ error: 'Equipo no encontrado' });

    const players: any[] = db.prepare('SELECT * FROM players WHERE team_id = ?').all(teamId);
    const matches: any[] = db.prepare('SELECT * FROM matches WHERE team_id = ? ORDER BY date').all(teamId);
    const matchIds = matches.map((m: any) => m.id);

    let actions: any[] = [];
    if (matchIds.length > 0) {
      const placeholders = matchIds.map(() => '?').join(',');
      actions = db.prepare(`
        SELECT a.*, p.first_name, p.last_name, p.number as player_number
        FROM actions a
        JOIN players p ON a.player_id = p.id
        WHERE a.match_id IN (${placeholders})
      `).all(...matchIds);
    }

    const actionLabels: Record<string, string> = {
      serve: 'Saque',
      reception: 'Recepción',
      attack: 'Ataque',
      block: 'Bloqueo',
      defense: 'Defensa',
    };
    const resultLabels: Record<string, string> = {
      excellent: 'Excelente',
      positive: 'Positivo',
      neutral: 'Neutro',
      negative: 'Negativo',
      error: 'Error',
    };

    const csv: string[] = [];
    csv.push(`Equipo:,${team.name} (${team.short_name})`);
    csv.push(`Total Jugadores:,${players.length}`);
    csv.push(`Total Partidos:,${matches.length}`);
    csv.push('');

    // Matches summary
    csv.push('Historial de Partidos');
    csv.push('Fecha,Rival,Estado,Sets Ganados,Sets Perdidos,Resultado');
    for (const m of matches) {
      csv.push(`${m.date},${m.opponent_name},${m.status},${m.sets_won},${m.sets_lost},${m.result || '-'}`);
    }
    csv.push('');

    // Player stats summary
    csv.push('Estadísticas por Jugador');
    csv.push('Jugador,#,Posición,Total Acciones,Saque(Ace%),Recep(Exc%),Ataque(Punto%),Bloqueo(Punto%),Defensa(Pos%),Efectividad');

    for (const p of players) {
      const pa = actions.filter((a: any) => a.player_id === p.id);
      const serve = buildBreakdown(pa, 'serve');
      const reception = buildBreakdown(pa, 'reception');
      const attack = buildBreakdown(pa, 'attack');
      const block = buildBreakdown(pa, 'block');
      const defense = buildBreakdown(pa, 'defense');
      const eff = pa.length > 0
        ? Math.round(((pa.filter((a: any) => a.result === 'excellent').length -
            pa.filter((a: any) => a.result === 'error').length) / pa.length) * 100)
        : 0;

      csv.push(
        `${p.first_name} ${p.last_name},${p.number},${p.position},${pa.length},` +
        `${serve.excellent_pct}%,${reception.excellent_pct}%,${attack.excellent_pct}%,` +
        `${block.excellent_pct}%,${defense.positive_pct}%,${eff}%`
      );
    }

    const csvContent = csv.join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="stats_equipo_${team.short_name}.csv"`);
    res.send('\uFEFF' + csvContent);
  } catch (error) {
    console.error('Error exporting team stats:', error);
    res.status(500).json({ error: 'Error exportando estadísticas del equipo' });
  }
};

/**
 * GET /api/stats/export/match/:matchId
 * Exportar stats de un partido específico
 */
export const exportMatchStats = (req: Request, res: Response) => {
  try {
    const { matchId } = req.params;

    const match: any = db.prepare(`
      SELECT m.*, t.name as team_name, t.short_name as team_short_name
      FROM matches m
      LEFT JOIN teams t ON m.team_id = t.id
      WHERE m.id = ?
    `).get(matchId);

    if (!match) return res.status(404).json({ error: 'Partido no encontrado' });

    const actions: any[] = db.prepare(`
      SELECT a.*, p.first_name, p.last_name, p.number as player_number, p.position
      FROM actions a
      JOIN players p ON a.player_id = p.id
      WHERE a.match_id = ?
      ORDER BY a.created_at
    `).all(matchId);

    const actionLabels: Record<string, string> = {
      serve: 'Saque', reception: 'Recepción', attack: 'Ataque', block: 'Bloqueo', defense: 'Defensa',
    };
    const resultLabels: Record<string, string> = {
      excellent: 'Excelente', positive: 'Positivo', neutral: 'Neutro', negative: 'Negativo', error: 'Error',
    };

    const csv: string[] = [];
    csv.push(`Partido:,${match.team_name} vs ${match.opponent_name}`);
    csv.push(`Fecha:,${match.date}`);
    csv.push(`Ubicación:,${match.location || '-'}`);
    csv.push(`Resultado:,${match.sets_won} - ${match.sets_lost}`);
    csv.push('');

    // Per-player summary for this match
    const playerIds = [...new Set(actions.map((a: any) => a.player_id))];
    csv.push('Estadísticas por Jugador');
    csv.push('Jugador,#,Total,Saque(Ace%),Recep(Exc%),Ataque(Punto%),Bloqueo(Punto%),Defensa(Pos%),Efectividad');

    for (const pId of playerIds) {
      const pa = actions.filter((a: any) => a.player_id === pId);
      const first = pa[0];
      const serve = buildBreakdown(pa, 'serve');
      const reception = buildBreakdown(pa, 'reception');
      const attack = buildBreakdown(pa, 'attack');
      const block = buildBreakdown(pa, 'block');
      const defense = buildBreakdown(pa, 'defense');
      const eff = pa.length > 0
        ? Math.round(((pa.filter((a: any) => a.result === 'excellent').length -
            pa.filter((a: any) => a.result === 'error').length) / pa.length) * 100)
        : 0;

      csv.push(
        `${first.first_name} ${first.last_name},${first.player_number},${pa.length},` +
        `${serve.excellent_pct}%,${reception.excellent_pct}%,${attack.excellent_pct}%,` +
        `${block.excellent_pct}%,${defense.positive_pct}%,${eff}%`
      );
    }

    csv.push('');
    csv.push('Detalle de Acciones');
    csv.push('Hora,Jugador,#,Set,Acción,Resultado');
    for (const a of actions) {
      csv.push(
        `${a.created_at},${a.first_name} ${a.last_name},${a.player_number},${a.set_number},` +
        `${actionLabels[a.action_type] || a.action_type},${resultLabels[a.result] || a.result}`
      );
    }

    const csvContent = csv.join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="partido_${match.team_short_name}_vs_${match.opponent_name.replace(/\s/g, '_')}.csv"`);
    res.send('\uFEFF' + csvContent);
  } catch (error) {
    console.error('Error exporting match stats:', error);
    res.status(500).json({ error: 'Error exportando estadísticas del partido' });
  }
};
