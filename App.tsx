
import React, { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Athlete, Team, Game, PlayerPosition } from './types';
import { AthletesPage } from './pages/AthletesPage';
import { TeamsPage } from './pages/TeamsPage';
import { GamesPage } from './pages/GamesPage';
import { ReportsPage } from './pages/ReportsPage';
import { DashboardPage } from './pages/DashboardPage';
import { UserGroupIcon, ShieldCheckIcon, CalendarDaysIcon, ChartBarIcon, HomeIcon } from './components/icons';

type Page = 'dashboard' | 'athletes' | 'teams' | 'games' | 'reports';

const initialTeams: Team[] = [
    { id: '1', name: 'Fluminense da Baixada', neighborhood: 'Duque de Caxias', representative: 'Sr. Roberto' },
    { id: '2', name: 'Realengo City', neighborhood: 'Realengo', representative: 'Dona Maria' }
];

const initialAthletes: Athlete[] = [
    { id: '101', fullName: 'Carlos Eduardo', dateOfBirth: '1998-05-10', photoUrl: 'https://picsum.photos/id/237/200', position: PlayerPosition.Forward, jerseyNumber: 9, teamId: '1', contact: '21999998888', document: '123.456.789-00' },
    { id: '102', fullName: 'Brenda Souza', dateOfBirth: '2001-02-15', photoUrl: 'https://picsum.photos/id/238/200', position: PlayerPosition.Midfielder, jerseyNumber: 10, teamId: '1', contact: '21988887777', document: '987.654.321-11' },
    { id: '201', fullName: 'João Pedro', dateOfBirth: '1999-11-20', photoUrl: 'https://picsum.photos/id/239/200', position: PlayerPosition.Defender, jerseyNumber: 4, teamId: '2', contact: '21977776666', document: '456.123.789-22' }
];

const App: React.FC = () => {
    const [activePage, setActivePage] = useState<Page>('dashboard');
    const [athletes, setAthletes] = useLocalStorage<Athlete[]>('copa_athletes', initialAthletes);
    const [teams, setTeams] = useLocalStorage<Team[]>('copa_teams', initialTeams);
    const [games, setGames] = useLocalStorage<Game[]>('copa_games', []);

    const renderPage = () => {
        switch (activePage) {
            case 'dashboard':
                return <DashboardPage games={games} teams={teams} athletes={athletes} />;
            case 'athletes':
                return <AthletesPage athletes={athletes} teams={teams} setAthletes={setAthletes} />;
            case 'teams':
                return <TeamsPage teams={teams} athletes={athletes} setTeams={setTeams} setAthletes={setAthletes} />;
            case 'games':
                return <GamesPage games={games} setGames={setGames} teams={teams} athletes={athletes} />;
            case 'reports':
                return <ReportsPage games={games} teams={teams} athletes={athletes} />;
            default:
                return <DashboardPage games={games} teams={teams} athletes={athletes} />;
        }
    };
    
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: HomeIcon },
        { id: 'athletes', label: 'Atletas', icon: UserGroupIcon },
        { id: 'teams', label: 'Times', icon: ShieldCheckIcon },
        { id: 'games', label: 'Jogos', icon: CalendarDaysIcon },
        { id: 'reports', label: 'Relatórios', icon: ChartBarIcon },
    ];

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-gray-100 font-sans">
            <header className="bg-primary text-white md:w-64 p-4 flex flex-col">
                <div className="text-center mb-10">
                    <h1 className="text-2xl font-bold">Copa Baixada Fluminense</h1>
                    <p className="text-sm opacity-80">Manager</p>
                </div>
                <nav className="flex-1">
                    <ul>
                        {navItems.map(item => (
                            <li key={item.id}>
                                <button
                                    onClick={() => setActivePage(item.id as Page)}
                                    className={`w-full text-left flex items-center space-x-3 p-3 my-1 rounded-lg transition-colors duration-200 ${activePage === item.id ? 'bg-white/20' : 'hover:bg-white/10'}`}
                                >
                                    <item.icon className="w-6 h-6"/>
                                    <span className="font-semibold">{item.label}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>
            <main className="flex-1 overflow-y-auto">
                {renderPage()}
            </main>
        </div>
    );
};

export default App;