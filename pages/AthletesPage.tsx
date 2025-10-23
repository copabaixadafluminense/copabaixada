import React, { useState, useMemo } from 'react';
import { Athlete, Team, PlayerPosition } from '../types';
import { AthleteForm } from '../components/AthleteForm';
import { Modal } from '../components/Modal';
import { PencilIcon, PlusIcon, TrashIcon } from '../components/icons';

interface AthletesPageProps {
  athletes: Athlete[];
  teams: Team[];
  setAthletes: React.Dispatch<React.SetStateAction<Athlete[]>>;
}

const AthleteCard: React.FC<{ athlete: Athlete; teamName: string; onEdit: (athlete: Athlete) => void; onDelete: (id: string) => void }> = ({ athlete, teamName, onEdit, onDelete }) => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden transform hover:scale-105 transition-transform duration-200">
    <div className="p-4 flex items-start space-x-4">
      <img src={athlete.photoUrl} alt={athlete.fullName} className="w-24 h-24 rounded-full object-cover border-4 border-primary" />
      <div className="flex-1">
        <p className="absolute top-2 right-2 bg-primary text-white font-bold text-xl rounded-full w-10 h-10 flex items-center justify-center">{athlete.jerseyNumber}</p>
        <h3 className="text-lg font-bold text-neutral">{athlete.fullName}</h3>
        <p className="text-sm text-gray-600">{teamName}</p>
        <p className="text-sm text-gray-500">{athlete.position}</p>
        <div className="mt-4 flex space-x-2">
            <button onClick={() => onEdit(athlete)} className="p-2 text-blue-600 hover:text-blue-800"><PencilIcon /></button>
            <button onClick={() => onDelete(athlete.id)} className="p-2 text-red-600 hover:text-red-800"><TrashIcon /></button>
        </div>
      </div>
    </div>
  </div>
);

export const AthletesPage: React.FC<AthletesPageProps> = ({ athletes, teams, setAthletes }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [athleteToEdit, setAthleteToEdit] = useState<Athlete | null>(null);
  const [filters, setFilters] = useState({ teamId: '', position: '', name: '' });

  const teamMap = useMemo(() => new Map(teams.map(t => [t.id, t.name])), [teams]);

  const handleSaveAthlete = (athlete: Athlete) => {
    setAthletes(prev => {
      const exists = prev.some(a => a.id === athlete.id);
      if (exists) {
        return prev.map(a => a.id === athlete.id ? athlete : a);
      }
      return [...prev, athlete];
    });
    setIsModalOpen(false);
    setAthleteToEdit(null);
  };
  
  const handleEdit = (athlete: Athlete) => {
    setAthleteToEdit(athlete);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if(window.confirm("Tem certeza que deseja excluir este atleta?")) {
        setAthletes(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleAddNew = () => {
    setAthleteToEdit(null);
    setIsModalOpen(true);
  };

  const filteredAthletes = useMemo(() => {
    return athletes.filter(athlete => {
        const teamMatch = !filters.teamId || athlete.teamId === filters.teamId;
        const positionMatch = !filters.position || athlete.position === filters.position;
        const nameMatch = !filters.name || athlete.fullName.toLowerCase().includes(filters.name.toLowerCase());
        return teamMatch && positionMatch && nameMatch;
    });
  }, [athletes, filters]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-neutral">Atletas</h1>
        <button onClick={handleAddNew} className="bg-primary hover:brightness-90 transition-all text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2">
          <PlusIcon className="w-5 h-5" />
          <span>Adicionar Atleta</span>
        </button>
      </div>

       <div className="bg-white p-4 rounded-lg shadow-md grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="text" placeholder="Buscar por nome..." value={filters.name} onChange={e => setFilters({...filters, name: e.target.value})} className="border border-gray-300 rounded-md p-2 w-full"/>
            <select value={filters.teamId} onChange={e => setFilters({...filters, teamId: e.target.value})} className="border border-gray-300 rounded-md p-2 w-full">
                <option value="">Todos os Times</option>
                {teams.map(team => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
            <select value={filters.position} onChange={e => setFilters({...filters, position: e.target.value})} className="border border-gray-300 rounded-md p-2 w-full">
                <option value="">Todas as Posições</option>
                {Object.values(PlayerPosition).map(pos => <option key={pos} value={pos}>{pos}</option>)}
            </select>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAthletes.map(athlete => (
          <AthleteCard key={athlete.id} athlete={athlete} teamName={teamMap.get(athlete.teamId) || 'Sem time'} onEdit={handleEdit} onDelete={handleDelete} />
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={athleteToEdit ? 'Editar Atleta' : 'Adicionar Atleta'}>
        <AthleteForm onSave={handleSaveAthlete} onCancel={() => setIsModalOpen(false)} teams={teams} athleteToEdit={athleteToEdit} />
      </Modal>
    </div>
  );
};