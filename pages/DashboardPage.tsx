import React, { useMemo } from 'react';
import { Game, Team, Athlete, PlayerPosition } from '../types';
import { ChartBarIcon, CheckBadgeIcon, ShieldCheckIcon, UserGroupIcon } from '../components/icons';

interface DashboardPageProps {
  games: Game[];
  teams: Team[];
  athletes: Athlete[];
}

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, color: string }> = ({ icon, label, value, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
        <div className={`rounded-full p-3 ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-neutral">{value}</p>
        </div>
    </div>
);

const CHART_COLORS = ['#15803d', '#16a34a', '#22c55e', '#4ade80', '#86efac'];

export const DashboardPage: React.FC<DashboardPageProps> = ({ games, teams, athletes }) => {
    const teamMap = useMemo(() => new Map(teams.map(t => [t.id, t.name])), [teams]);

    const totalCheckIns = useMemo(() => {
        return games.reduce((total, game) => {
            const presentCount = Object.values(game.attendance).filter(Boolean).length;
            return total + presentCount;
        }, 0);
    }, [games]);

    const athletesPerTeam = useMemo(() => {
        const counts = teams.map(team => ({
            name: team.name,
            count: athletes.filter(a => a.teamId === team.id).length
        }));
        return counts.sort((a,b) => b.count - a.count);
    }, [teams, athletes]);

    const maxAthletes = Math.max(...athletesPerTeam.map(t => t.count), 0);

    const positionDistribution = useMemo(() => {
        const counts = Object.values(PlayerPosition).map(pos => ({
            name: pos,
            count: athletes.filter(a => a.position === pos).length
        }));
        return counts.filter(p => p.count > 0);
    }, [athletes]);
    
    const totalAthletesInChart = positionDistribution.reduce((acc, curr) => acc + curr.count, 0);

    const upcomingGames = useMemo(() => {
        const now = new Date();
        return games
            .filter(g => new Date(g.date) > now)
            .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 5);
    }, [games]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <h1 className="text-3xl font-bold text-neutral">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard icon={<UserGroupIcon className="w-8 h-8 text-white"/>} label="Total de Atletas" value={athletes.length} color="bg-primary" />
            <StatCard icon={<ShieldCheckIcon className="w-8 h-8 text-white"/>} label="Total de Times" value={teams.length} color="bg-accent" />
            <StatCard icon={<ChartBarIcon className="w-8 h-8 text-white"/>} label="Jogos Agendados" value={games.length} color="bg-yellow-500" />
            <StatCard icon={<CheckBadgeIcon className="w-8 h-8 text-white"/>} label="Total de Check-ins" value={totalCheckIns} color="bg-teal-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-neutral mb-4">Atletas por Time</h2>
                <div className="space-y-4">
                    {athletesPerTeam.map((team, index) => (
                        <div key={team.name} className="flex items-center">
                            <span className="w-1/3 truncate text-gray-600">{team.name}</span>
                            <div className="w-2/3 bg-gray-200 rounded-full h-6">
                                <div 
                                    className="h-6 rounded-full flex items-center justify-end pr-2 text-white font-bold"
                                    style={{ 
                                        width: `${maxAthletes > 0 ? (team.count / maxAthletes) * 100 : 0}%`,
                                        backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                                        minWidth: '2rem'
                                     }}
                                >
                                   {team.count}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-neutral mb-4">Distribuição de Posições</h2>
                 <div className="flex items-center justify-center space-x-6">
                    <div className="relative w-40 h-40 rounded-full flex items-center justify-center text-2xl font-bold" style={{
                        background: `conic-gradient(${
                            positionDistribution.reduce((acc, pos, index) => {
                                const percentage = totalAthletesInChart > 0 ? (pos.count / totalAthletesInChart) * 100 : 0;
                                const start = acc.lastEnd;
                                const end = start + percentage;
                                acc.str += `${CHART_COLORS[index % CHART_COLORS.length]} ${start}% ${end}%, `;
                                acc.lastEnd = end;
                                return acc;
                            }, { str: '', lastEnd: 0 }).str.slice(0, -2)
                        })`
                    }}>
                        <div className="w-24 h-24 bg-white rounded-full"></div>
                    </div>
                    <ul className="space-y-2">
                        {positionDistribution.map((pos, index) => (
                             <li key={pos.name} className="flex items-center">
                                <span className="w-4 h-4 rounded-full mr-2" style={{backgroundColor: CHART_COLORS[index % CHART_COLORS.length]}}></span>
                                <span>{pos.name} ({pos.count})</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
             <h2 className="text-xl font-bold text-neutral mb-4">Próximos Jogos</h2>
             {upcomingGames.length > 0 ? (
                 <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rodada</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confronto</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                             {upcomingGames.map(game => (
                                <tr key={game.id}>
                                    <td className="px-4 py-3 whitespace-nowrap">{game.round}</td>
                                    <td className="px-4 py-3 whitespace-nowrap font-medium text-neutral">{teamMap.get(game.teamAId)} vs {teamMap.get(game.teamBId)}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{new Date(game.date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
             ) : (
                <p className="text-gray-500">Nenhum jogo agendado para o futuro.</p>
             )}
        </div>
    </div>
  );
};