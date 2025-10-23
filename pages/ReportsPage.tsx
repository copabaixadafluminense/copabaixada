import React, { useState, useMemo, useEffect } from 'react';
import { Game, Team, Athlete } from '../types';
import { ArrowDownTrayIcon, CalendarCheckIcon, ChartBarIcon, CheckBadgeIcon, ExclamationTriangleIcon, RedCardIcon, ShieldCheckIcon, UserGroupIcon, YellowCardIcon } from '../components/icons';

interface ReportsPageProps {
  games: Game[];
  teams: Team[];
  athletes: Athlete[];
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ games, teams, athletes }) => {
  const [selectedGameId, setSelectedGameId] = useState<string>('');
  const [selectedAthleteId, setSelectedAthleteId] = useState<string>('');

  // Filter states
  const [attendanceFilters, setAttendanceFilters] = useState({ teamId: '', status: 'all' });
  const [performanceFilters, setPerformanceFilters] = useState({ teamId: '' });
  const [disciplinaryFilters, setDisciplinaryFilters] = useState({ teamId: '', athleteName: '' });
  const [todaysCheckinsFilters, setTodaysCheckinsFilters] = useState({ teamId: '' });

  const teamMap = useMemo(() => new Map(teams.map(t => [t.id, t.name])), [teams]);
  const athleteMap = useMemo(() => new Map(athletes.map(a => [a.id, a])), [athletes]);

  const selectedGame = games.find(g => g.id === selectedGameId);

  useEffect(() => {
    // Reset filters when selected game changes
    setAttendanceFilters({ teamId: '', status: 'all' });
  }, [selectedGameId]);
  
  useEffect(() => {
      // Reset athlete selection when team filter changes
      setSelectedAthleteId('');
  }, [performanceFilters.teamId]);

  const attendanceList = useMemo(() => {
    if (!selectedGame) return [];
    const gameAthletes = athletes.filter(a => a.teamId === selectedGame.teamAId || a.teamId === selectedGame.teamBId);
    return gameAthletes.map(athlete => ({
      ...athlete,
      present: !!selectedGame.attendance[athlete.id],
    }));
  }, [selectedGame, athletes]);
  
  const filteredAttendanceList = useMemo(() => {
    return attendanceList.filter(item => {
        const teamMatch = !attendanceFilters.teamId || item.teamId === attendanceFilters.teamId;
        const statusMatch = attendanceFilters.status === 'all' || (attendanceFilters.status === 'present' && item.present) || (attendanceFilters.status === 'absent' && !item.present);
        return teamMatch && statusMatch;
    });
  }, [attendanceList, attendanceFilters]);

  const presentCount = useMemo(() => {
    return filteredAttendanceList.filter(item => item.present).length;
  }, [filteredAttendanceList]);
  
  const filteredAthletesForSelect = useMemo(() => {
    const sortedAthletes = [...athletes].sort((a, b) => a.fullName.localeCompare(b.fullName));
    if (!performanceFilters.teamId) return sortedAthletes;
    return sortedAthletes.filter(a => a.teamId === performanceFilters.teamId);
  }, [athletes, performanceFilters.teamId]);

  const selectedAthlete = athletes.find(a => a.id === selectedAthleteId);

  const gamesPlayedByAthlete = useMemo(() => {
    if (!selectedAthleteId) return [];
    return games.filter(game => game.attendance[selectedAthleteId]);
  }, [games, selectedAthleteId]);

  const gamesForAthletesTeam = useMemo(() => {
    if (!selectedAthlete) return [];
    return games.filter(game => game.teamAId === selectedAthlete.teamId || game.teamBId === selectedAthlete.teamId);
  }, [games, selectedAthlete]);

  const attendancePercentage = useMemo(() => {
    if (!selectedAthlete || gamesForAthletesTeam.length === 0) return 0;
    return Math.round((gamesPlayedByAthlete.length / gamesForAthletesTeam.length) * 100);
  }, [gamesPlayedByAthlete, gamesForAthletesTeam, selectedAthlete]);

  const disciplinaryReport = useMemo(() => {
    const statsByAthlete: Record<string, { yellowCards: number; redCards: number }> = {};
    
    games.forEach(game => {
        if (game.yellowCards) {
            Object.entries(game.yellowCards).forEach(([athleteId, count]) => {
                if (!statsByAthlete[athleteId]) statsByAthlete[athleteId] = { yellowCards: 0, redCards: 0 };
                statsByAthlete[athleteId].yellowCards += (count as number);
            });
        }
        if (game.redCards) {
            Object.entries(game.redCards).forEach(([athleteId, count]) => {
                if (!statsByAthlete[athleteId]) statsByAthlete[athleteId] = { yellowCards: 0, redCards: 0 };
                statsByAthlete[athleteId].redCards += (count as number);
            });
        }
    });

    return Object.entries(statsByAthlete)
        .map(([athleteId, stats]) => {
            const athlete = athleteMap.get(athleteId);
            return {
                athleteId,
                athleteName: athlete?.fullName || 'Desconhecido',
                teamId: athlete?.teamId || '',
                teamName: teamMap.get(athlete?.teamId || '') || 'N/A',
                ...stats,
            };
        })
        .sort((a, b) => {
            if (b.redCards !== a.redCards) return b.redCards - a.redCards;
            return b.yellowCards - a.yellowCards;
        });
    }, [games, athleteMap, teamMap]);
    
    const filteredDisciplinaryReport = useMemo(() => {
        return disciplinaryReport.filter(item => {
            const teamMatch = !disciplinaryFilters.teamId || item.teamId === disciplinaryFilters.teamId;
            const nameMatch = !disciplinaryFilters.athleteName || item.athleteName.toLowerCase().includes(disciplinaryFilters.athleteName.toLowerCase());
            return teamMatch && nameMatch;
        });
    }, [disciplinaryReport, disciplinaryFilters]);
    
  const todaysCheckins = useMemo(() => {
    const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
    const todayGames = games.filter(g => new Date(g.date).toLocaleDateString('en-CA') === today);
    
    const checkins: { athlete: Athlete, game: Game, teamName: string }[] = [];
    todayGames.forEach(game => {
        Object.keys(game.attendance).forEach(athleteId => {
            if(game.attendance[athleteId]) {
                const athlete = athleteMap.get(athleteId);
                if (athlete) {
                    checkins.push({
                        athlete,
                        game,
                        teamName: teamMap.get(athlete.teamId) || 'N/A'
                    });
                }
            }
        });
    });
    return checkins;
  }, [games, athletes]);

  const filteredTodaysCheckins = useMemo(() => {
      if (!todaysCheckinsFilters.teamId) return todaysCheckins;
      return todaysCheckins.filter(c => c.athlete.teamId === todaysCheckinsFilters.teamId);
  }, [todaysCheckins, todaysCheckinsFilters]);

  const exportToCSV = () => {
    if (!selectedGame) return;
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Nome,Time,Presente\n";

    filteredAttendanceList.forEach(item => {
        const teamName = teamMap.get(item.teamId) || 'N/A';
        const presentStatus = item.present ? "Sim" : "Não";
        csvContent += `${item.fullName},${teamName},${presentStatus}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `presenca_rodada_${selectedGame.round}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <h1 className="text-3xl font-bold text-neutral">Relatórios</h1>

      {/* Relatório de Presença */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-neutral mb-4">Relatório de Presença por Jogo</h2>
        <div className="flex flex-wrap items-center gap-4 mb-4">
            <select value={selectedGameId} onChange={e => setSelectedGameId(e.target.value)} className="border border-gray-300 rounded-md p-2 flex-grow">
                <option value="">Selecione um Jogo</option>
                {games.map(g => (
                    <option key={g.id} value={g.id}>Rodada {g.round}: {teamMap.get(g.teamAId)} vs {teamMap.get(g.teamBId)}</option>
                ))}
            </select>
            {selectedGame && (
                <button onClick={exportToCSV} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2">
                    <ArrowDownTrayIcon className="w-5 h-5"/>
                    <span>Exportar CSV</span>
                </button>
            )}
        </div>

        {selectedGame && (
            <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg mb-4">
                    <select value={attendanceFilters.teamId} onChange={e => setAttendanceFilters({...attendanceFilters, teamId: e.target.value})} className="border border-gray-300 rounded-md p-2">
                        <option value="">Todos os Times</option>
                        <option value={selectedGame.teamAId}>{teamMap.get(selectedGame.teamAId)}</option>
                        <option value={selectedGame.teamBId}>{teamMap.get(selectedGame.teamBId)}</option>
                    </select>
                    <select value={attendanceFilters.status} onChange={e => setAttendanceFilters({...attendanceFilters, status: e.target.value})} className="border border-gray-300 rounded-md p-2">
                        <option value="all">Todos os Status</option>
                        <option value="present">Presente</option>
                        <option value="absent">Ausente</option>
                    </select>
                </div>
                <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
                    <CheckBadgeIcon className="w-8 h-8 text-green-600" />
                    <div>
                        <p className="text-md font-semibold text-green-800">Total de Atletas Presentes (Filtrado)</p>
                        <p className="text-2xl font-bold text-neutral">{presentCount} / {filteredAttendanceList.length}</p>
                    </div>
                </div>
                <div className="overflow-x-auto max-h-96">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Atleta</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredAttendanceList.map(item => (
                                <tr key={item.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">{item.fullName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{teamMap.get(item.teamId)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.present ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{item.present ? 'Presente' : 'Ausente'}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </>
        )}
      </div>

      {/* Desempenho Individual */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-neutral mb-4">Desempenho Individual do Atleta</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <select value={performanceFilters.teamId} onChange={e => setPerformanceFilters({teamId: e.target.value})} className="border border-gray-300 rounded-md p-2 w-full">
                <option value="">Filtrar por Time</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <select value={selectedAthleteId} onChange={e => setSelectedAthleteId(e.target.value)} className="border border-gray-300 rounded-md p-2 w-full">
                <option value="">Selecione um Atleta</option>
                {filteredAthletesForSelect.map(a => <option key={a.id} value={a.id}>{a.fullName}</option>)}
            </select>
        </div>
        {selectedAthlete && (
            <>
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="flex items-center space-x-4 col-span-1">
                    <img src={selectedAthlete.photoUrl} alt={selectedAthlete.fullName} className="w-16 h-16 rounded-full object-cover"/>
                    <div>
                        <p className="text-md font-semibold text-blue-800">{selectedAthlete.fullName}</p>
                        <p className="text-sm text-gray-600">{teamMap.get(selectedAthlete.teamId)}</p>
                    </div>
                </div>
                <div className="text-center"><p className="text-sm text-gray-500">Jogos Realizados</p><p className="text-2xl font-bold text-neutral">{gamesPlayedByAthlete.length}</p></div>
                <div className="text-center"><p className="text-sm text-gray-500">Taxa de Presença</p><p className="text-2xl font-bold text-neutral">{attendancePercentage}%</p></div>
            </div>
            {gamesPlayedByAthlete.length > 0 && (
                <div className="mt-6"><h3 className="text-lg font-semibold text-neutral mb-2">Jogos com Presença Confirmada</h3><div className="overflow-x-auto max-h-72"><table className="min-w-full divide-y divide-gray-200"><thead className="bg-gray-50 sticky top-0"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rodada</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confronto</th></tr></thead><tbody className="bg-white divide-y divide-gray-200">{gamesPlayedByAthlete.sort((a,b) => a.round - b.round).map(game => (<tr key={game.id}><td className="px-6 py-4 whitespace-nowrap">{game.round}</td><td className="px-6 py-4 whitespace-nowrap">{new Date(game.date).toLocaleDateString('pt-BR')}</td><td className="px-6 py-4 whitespace-nowrap font-medium">{teamMap.get(game.teamAId)} vs {teamMap.get(game.teamBId)}</td></tr>))}</tbody></table></div></div>
            )}
            </>
        )}
      </div>

      {/* Checkins de Hoje */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-3 mb-4"><CalendarCheckIcon className="w-7 h-7 text-teal-500"/><h2 className="text-xl font-bold text-neutral">Check-ins de Hoje</h2></div>
        <div className="bg-gray-50 p-3 rounded-lg mb-4">
            <select value={todaysCheckinsFilters.teamId} onChange={e => setTodaysCheckinsFilters({ teamId: e.target.value })} className="border border-gray-300 rounded-md p-2 w-full md:w-1/2">
                <option value="">Todos os Times</option>
                {teams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
        </div>
        {filteredTodaysCheckins.length > 0 ? (
            <div className="overflow-x-auto max-h-72"><table className="min-w-full divide-y divide-gray-200"><thead className="bg-gray-50 sticky top-0"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Atleta</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jogo</th></tr></thead><tbody className="bg-white divide-y divide-gray-200">{filteredTodaysCheckins.map(c => (<tr key={`${c.game.id}-${c.athlete.id}`}><td className="px-6 py-4 whitespace-nowrap font-medium text-neutral">{c.athlete.fullName}</td><td className="px-6 py-4 whitespace-nowrap">{c.teamName}</td><td className="px-6 py-4 whitespace-nowrap">Rodada {c.game.round}</td></tr>))}</tbody></table></div>
        ) : (<p className="text-gray-500">Nenhum check-in registrado para hoje com os filtros selecionados.</p>)}
      </div>

      {/* Relatório Disciplinar */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-3 mb-4"><ExclamationTriangleIcon className="w-7 h-7 text-red-500"/><h2 className="text-xl font-bold text-neutral">Relatório Disciplinar</h2></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg mb-4">
            <select value={disciplinaryFilters.teamId} onChange={e => setDisciplinaryFilters({...disciplinaryFilters, teamId: e.target.value})} className="border border-gray-300 rounded-md p-2 w-full">
                <option value="">Todos os Times</option>
                {teams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
            <input type="text" placeholder="Buscar por nome do atleta..." value={disciplinaryFilters.athleteName} onChange={e => setDisciplinaryFilters({...disciplinaryFilters, athleteName: e.target.value})} className="border border-gray-300 rounded-md p-2 w-full"/>
        </div>
        {filteredDisciplinaryReport.length > 0 ? (
            <div className="overflow-x-auto max-h-96"><table className="min-w-full divide-y divide-gray-200"><thead className="bg-gray-50 sticky top-0"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Atleta</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amarelos</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vermelhos</th></tr></thead><tbody className="bg-white divide-y divide-gray-200">{filteredDisciplinaryReport.map(item => (<tr key={item.athleteId}><td className="px-6 py-4 whitespace-nowrap font-medium text-neutral">{item.athleteName}</td><td className="px-6 py-4 whitespace-nowrap">{item.teamName}</td><td className="px-6 py-4 whitespace-nowrap"><div className="flex items-center space-x-2"><YellowCardIcon /><span className="font-bold text-lg text-yellow-500">{item.yellowCards}</span></div></td><td className="px-6 py-4 whitespace-nowrap"><div className="flex items-center space-x-2"><RedCardIcon /><span className="font-bold text-lg text-red-600">{item.redCards}</span></div></td></tr>))}</tbody></table></div>
        ) : (<p className="text-gray-500">Nenhuma infração disciplinar registrada para os filtros selecionados.</p>)}
      </div>
    </div>
  );
};