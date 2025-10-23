
import React, { useState, useMemo } from 'react';
import { Game, Team, Athlete, GameStatus } from '../types';
import { Modal } from '../components/Modal';
import { PlusIcon } from '../components/icons';

interface GamesPageProps {
  games: Game[];
  setGames: React.Dispatch<React.SetStateAction<Game[]>>;
  teams: Team[];
  athletes: Athlete[];
}

const NewGameForm: React.FC<{ teams: Team[], onSave: (game: Omit<Game, 'id' | 'attendance' | 'yellowCards' | 'redCards' | 'status'>) => void, onCancel: () => void }> = ({ teams, onSave, onCancel }) => {
    const [round, setRound] = useState(1);
    const [teamAId, setTeamAId] = useState(teams[0]?.id || '');
    const [teamBId, setTeamBId] = useState(teams[1]?.id || '');
    const [date, setDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (teamAId === teamBId) {
            alert("Os times devem ser diferentes.");
            return;
        }
        onSave({ round, teamAId, teamBId, date });
    };

    const availableTeamsForB = teams.filter(t => t.id !== teamAId);

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Rodada</label>
                    <input type="number" value={round} onChange={e => setRound(parseInt(e.target.value))} min="1" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Data do Jogo</label>
                    <input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Time A</label>
                    <select value={teamAId} onChange={e => setTeamAId(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required>
                        {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Time B</label>
                    <select value={teamBId} onChange={e => setTeamBId(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required>
                        {availableTeamsForB.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                </div>
            </div>
            <div className="flex justify-end space-x-2 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancelar</button>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:brightness-90 transition-all">Criar Jogo</button>
            </div>
        </form>
    );
};

const AttendanceManager: React.FC<{ game: Game, athletes: Athlete[], teamMap: Map<string, string>, onSave: (gameId: string, newAttendance: Record<string, boolean>, newYellowCards: Record<string, number>, newRedCards: Record<string, number>) => void, onStatusChange: (gameId: string, newStatus: GameStatus) => void, onCancel: () => void }> = ({ game, athletes, teamMap, onSave, onStatusChange, onCancel }) => {
    const [attendance, setAttendance] = useState<Record<string, boolean>>(game.attendance || {});
    const [yellowCards, setYellowCards] = useState<Record<string, number>>(game.yellowCards || {});
    const [redCards, setRedCards] = useState<Record<string, number>>(game.redCards || {});

    const teamAAthletes = athletes.filter(a => a.teamId === game.teamAId);
    const teamBAthletes = athletes.filter(a => a.teamId === game.teamBId);

    const currentStatus = game.status || GameStatus.Scheduled;
    const isClosed = currentStatus === GameStatus.Closed;

    const toggleAttendance = (athleteId: string) => {
        setAttendance(prev => ({...prev, [athleteId]: !prev[athleteId]}));
    };
    
    const handleYellowCardChange = (athleteId: string, count: number) => {
        setYellowCards(prev => ({...prev, [athleteId]: Math.max(0, count)}));
    };
    const handleRedCardChange = (athleteId: string, count: number) => {
        setRedCards(prev => ({...prev, [athleteId]: Math.max(0, count)}));
    };
    
    const renderAthleteRow = (athlete: Athlete) => (
         <div key={athlete.id} className="grid grid-cols-12 items-center gap-2 bg-gray-50 p-2 rounded-md">
            <div className="flex items-center space-x-2 col-span-6 truncate">
                 <img src={athlete.photoUrl} alt={athlete.fullName} className="w-8 h-8 rounded-full object-cover flex-shrink-0"/>
                 <span className="truncate">{athlete.fullName}</span>
            </div>
            <div className="flex items-center justify-center col-span-2">
                 <input type="checkbox" checked={!!attendance[athlete.id]} onChange={() => toggleAttendance(athlete.id)} className="h-5 w-5 rounded text-primary focus:ring-primary" disabled={isClosed}/>
            </div>
            <div className="flex items-center justify-center col-span-2">
                <input
                    type="number"
                    min="0"
                    value={yellowCards[athlete.id] || 0}
                    onChange={(e) => handleYellowCardChange(athlete.id, parseInt(e.target.value, 10))}
                    disabled={!attendance[athlete.id] || isClosed}
                    className="w-16 border border-gray-300 rounded-md shadow-sm p-1 text-center disabled:bg-gray-100"
                />
            </div>
            <div className="flex items-center justify-center col-span-2">
                 <input
                    type="number"
                    min="0"
                    max="1"
                    value={redCards[athlete.id] || 0}
                    onChange={(e) => handleRedCardChange(athlete.id, parseInt(e.target.value, 10))}
                    disabled={!attendance[athlete.id] || isClosed}
                    className="w-16 border border-gray-300 rounded-md shadow-sm p-1 text-center disabled:bg-gray-100"
                />
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-bold mb-2 text-neutral">{teamMap.get(game.teamAId)}</h3>
                    <div className="grid grid-cols-12 items-center gap-2 p-2 font-semibold text-sm">
                        <span className="col-span-6">Nome</span>
                        <span className="text-center col-span-2">Presente</span>
                        <span className="text-center col-span-2">Amarelos</span>
                        <span className="text-center col-span-2">Vermelhos</span>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {teamAAthletes.map(renderAthleteRow)}
                    </div>
                </div>
                 <div>
                    <h3 className="text-lg font-bold mb-2 text-neutral">{teamMap.get(game.teamBId)}</h3>
                     <div className="grid grid-cols-12 items-center gap-2 p-2 font-semibold text-sm">
                         <span className="col-span-6">Nome</span>
                         <span className="text-center col-span-2">Presente</span>
                         <span className="text-center col-span-2">Amarelos</span>
                         <span className="text-center col-span-2">Vermelhos</span>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {teamBAthletes.map(renderAthleteRow)}
                    </div>
                </div>
            </div>
            <div className="flex justify-between items-center pt-4 border-t mt-4">
                <div>
                    {currentStatus === GameStatus.Scheduled && <button onClick={() => onStatusChange(game.id, GameStatus.InProgress)} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">Iniciar Jogo</button>}
                    {currentStatus === GameStatus.InProgress && <button onClick={() => onStatusChange(game.id, GameStatus.Finished)} className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600">Jogo Realizado</button>}
                    {currentStatus === GameStatus.Finished && <button onClick={() => { if(window.confirm('Deseja encerrar o jogo? Após encerrar, não será possível editar.')) { onStatusChange(game.id, GameStatus.Closed) }}} className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600">Encerrar Jogo</button>}
                    {currentStatus === GameStatus.Closed && <span className="text-red-600 font-bold px-4 py-2">Jogo Encerrado</span>}
                </div>
                <div className="flex justify-end space-x-2">
                    <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Fechar</button>
                    <button type="button" onClick={() => onSave(game.id, attendance, yellowCards, redCards)} className="bg-primary text-white px-4 py-2 rounded-md hover:brightness-90 transition-all disabled:bg-gray-400" disabled={isClosed}>Salvar</button>
                </div>
            </div>
        </div>
    );
};


export const GamesPage: React.FC<GamesPageProps> = ({ games, setGames, teams, athletes }) => {
  const [isNewGameModalOpen, setIsNewGameModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);

  const teamMap = useMemo(() => new Map(teams.map(t => [t.id, t.name])), [teams]);

  const selectedGame = useMemo(() => {
    if (!selectedGameId) return null;
    return games.find(g => g.id === selectedGameId);
  }, [games, selectedGameId]);

  const handleSaveGame = (newGameData: Omit<Game, 'id' | 'attendance' | 'yellowCards' | 'redCards' | 'status'>) => {
    const game: Game = {
        ...newGameData,
        id: new Date().toISOString(),
        attendance: {},
        yellowCards: {},
        redCards: {},
        status: GameStatus.Scheduled,
    };
    setGames(prev => [...prev, game].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    setIsNewGameModalOpen(false);
  };
  
  const handleStatusChange = (gameId: string, newStatus: GameStatus) => {
    setGames(prev => prev.map(g => g.id === gameId ? { ...g, status: newStatus } : g));
  };

  const handleSaveAttendance = (gameId: string, newAttendance: Record<string, boolean>, newYellowCards: Record<string, number>, newRedCards: Record<string, number>) => {
    setGames(prev => prev.map(g => g.id === gameId ? {...g, attendance: newAttendance, yellowCards: newYellowCards, redCards: newRedCards } : g));
  };
  
  const openAttendance = (game: Game) => {
    setSelectedGameId(game.id);
    setIsAttendanceModalOpen(true);
  };
  
  const closeAttendanceModal = () => {
      setIsAttendanceModalOpen(false);
      setSelectedGameId(null);
  };

  const getStatusBadge = (status?: GameStatus) => {
    const currentStatus = status || GameStatus.Scheduled;
    const colors = {
        [GameStatus.Scheduled]: 'bg-gray-200 text-gray-800',
        [GameStatus.InProgress]: 'bg-blue-200 text-blue-800',
        [GameStatus.Finished]: 'bg-green-200 text-green-800',
        [GameStatus.Closed]: 'bg-red-200 text-red-800',
    };
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colors[currentStatus]}`}>
            {currentStatus}
        </span>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
       <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-neutral">Jogos</h1>
        <button onClick={() => setIsNewGameModalOpen(true)} className="bg-primary hover:brightness-90 transition-all text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2">
            <PlusIcon className="w-5 h-5"/>
            <span>Agendar Jogo</span>
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
            <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rodada</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confronto</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {games.map(game => (
                    <tr key={game.id}>
                        <td className="px-6 py-4 whitespace-nowrap">{game.round}</td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-neutral">{teamMap.get(game.teamAId)} vs {teamMap.get(game.teamBId)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{new Date(game.date).toLocaleString('pt-BR')}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(game.status)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <button onClick={() => openAttendance(game)} className="bg-secondary text-neutral px-3 py-1 rounded-md text-sm font-semibold hover:bg-yellow-300">Gerenciar</button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>

      <Modal isOpen={isNewGameModalOpen} onClose={() => setIsNewGameModalOpen(false)} title="Agendar Novo Jogo">
        <NewGameForm teams={teams} onSave={handleSaveGame} onCancel={() => setIsNewGameModalOpen(false)}/>
      </Modal>

      {selectedGame && (
         <Modal isOpen={isAttendanceModalOpen} onClose={closeAttendanceModal} title={`Gerenciar Jogo: Rodada ${selectedGame.round}`}>
           <AttendanceManager game={selectedGame} athletes={athletes} teamMap={teamMap} onSave={handleSaveAttendance} onStatusChange={handleStatusChange} onCancel={closeAttendanceModal}/>
        </Modal>
      )}
    </div>
  );
};