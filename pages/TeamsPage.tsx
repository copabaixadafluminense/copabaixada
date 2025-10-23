import React, { useState, useMemo } from 'react';
import { Team, Athlete } from '../types';
import { Modal } from '../components/Modal';
import { TeamForm } from '../components/TeamForm';
import { MapPinIcon, PencilIcon, PlusIcon, ShieldCheckIcon, TrashIcon, UserGroupIcon, UserIcon } from '../components/icons';

interface TeamsPageProps {
  teams: Team[];
  athletes: Athlete[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  setAthletes: React.Dispatch<React.SetStateAction<Athlete[]>>;
}

const TeamCard: React.FC<{ team: Team; athleteCount: number; onEdit: (team: Team) => void; onDelete: (id: string) => void }> = ({ team, athleteCount, onEdit, onDelete }) => (
    <div className="bg-white rounded-lg shadow-md p-4 flex flex-col justify-between transform hover:shadow-xl transition-shadow duration-200">
        <div className="flex-1">
            <div className="flex items-center space-x-4 mb-4">
                 {team.logoUrl ? (
                    <img src={team.logoUrl} alt={`${team.name} logo`} className="w-16 h-16 rounded-full object-contain bg-gray-50 p-1 flex-shrink-0" />
                ) : (
                    <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 flex-shrink-0">
                        <ShieldCheckIcon className="w-8 h-8"/>
                    </div>
                )}
                <h3 className="text-xl font-bold text-neutral">{team.name}</h3>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                    <MapPinIcon className="w-5 h-5 mr-2 text-gray-400 flex-shrink-0" />
                    <span className="truncate"><strong>Bairro:</strong> {team.neighborhood || 'N/A'}</span>
                </div>
                <div className="flex items-center">
                    <UserIcon className="w-5 h-5 mr-2 text-gray-400 flex-shrink-0" />
                    <span className="truncate"><strong>Resp.:</strong> {team.representative || 'N/A'}</span>
                </div>
                <div className="flex items-center">
                    <UserGroupIcon className="w-5 h-5 mr-2 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{athleteCount} {athleteCount === 1 ? 'atleta' : 'atletas'}</span>
                </div>
            </div>
        </div>
        <div className="flex justify-end space-x-2 mt-4 pt-4 border-t">
            <button onClick={() => onEdit(team)} className="p-2 text-blue-600 hover:text-blue-800"><PencilIcon /></button>
            <button onClick={() => onDelete(team.id)} className="p-2 text-red-600 hover:text-red-800"><TrashIcon /></button>
        </div>
    </div>
);

export const TeamsPage: React.FC<TeamsPageProps> = ({ teams, athletes, setTeams, setAthletes }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teamToEdit, setTeamToEdit] = useState<Team | null>(null);

  const athleteCounts = useMemo(() => {
    const counts = new Map<string, number>();
    athletes.forEach(athlete => {
      counts.set(athlete.teamId, (counts.get(athlete.teamId) || 0) + 1);
    });
    return counts;
  }, [athletes]);

  const handleSaveTeam = (team: Team) => {
    setTeams(prev => {
      const exists = prev.some(t => t.id === team.id);
      if (exists) {
        return prev.map(t => t.id === team.id ? team : t);
      }
      return [...prev, team];
    });
    setIsModalOpen(false);
    setTeamToEdit(null);
  };
  
  const handleEdit = (team: Team) => {
    setTeamToEdit(team);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (athleteCounts.get(id) > 0) {
      alert("Não é possível excluir um time que possui atletas. Por favor, mova os atletas para outro time primeiro.");
      return;
    }
    if(window.confirm("Tem certeza que deseja excluir este time?")) {
        setTeams(prev => prev.filter(t => t.id !== id));
    }
  };
  
  const handleAddNew = () => {
    setTeamToEdit(null);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
       <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-neutral">Times</h1>
        <button onClick={handleAddNew} className="bg-primary hover:brightness-90 transition-all text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2">
            <PlusIcon className="w-5 h-5" />
            <span>Adicionar Time</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map(team => (
          <TeamCard key={team.id} team={team} athleteCount={athleteCounts.get(team.id) || 0} onEdit={handleEdit} onDelete={handleDelete} />
        ))}
      </div>
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={teamToEdit ? 'Editar Time' : 'Adicionar Time'}>
        <TeamForm onSave={handleSaveTeam} onCancel={() => setIsModalOpen(false)} teamToEdit={teamToEdit} />
      </Modal>
    </div>
  );
};