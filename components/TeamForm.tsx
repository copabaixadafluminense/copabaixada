import React, { useState, useEffect } from 'react';
import { Team } from '../types';
import { ShieldCheckIcon } from './icons';

interface TeamFormProps {
  onSave: (team: Team) => void;
  onCancel: () => void;
  teamToEdit?: Team | null;
}

export const TeamForm: React.FC<TeamFormProps> = ({ onSave, onCancel, teamToEdit }) => {
  const [name, setName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [representative, setRepresentative] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (teamToEdit) {
      setName(teamToEdit.name);
      setNeighborhood(teamToEdit.neighborhood || '');
      setRepresentative(teamToEdit.representative || '');
      setLogoUrl(teamToEdit.logoUrl);
      setLogoPreview(teamToEdit.logoUrl || null);
    } else {
      setName('');
      setNeighborhood('');
      setRepresentative('');
      setLogoUrl(undefined);
      setLogoPreview(null);
    }
  }, [teamToEdit]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLogoUrl(base64String);
        setLogoPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const team: Team = {
      id: teamToEdit?.id || new Date().toISOString(),
      name,
      neighborhood,
      representative,
      logoUrl,
    };
    onSave(team);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Nome do Time</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Bairro</label>
        <input type="text" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
       <div>
        <label className="block text-sm font-medium text-gray-700">Representante</label>
        <input type="text" value={representative} onChange={(e) => setRepresentative(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Escudo do Time</label>
        <div className="mt-1 flex items-center space-x-4">
            {logoPreview ? (
                <img src={logoPreview} alt="Preview do escudo" className="w-20 h-20 rounded-full object-contain bg-gray-100 p-1" />
            ) : (
                <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                    <ShieldCheckIcon className="w-10 h-10" />
                </div>
            )}
            <input type="file" accept="image/*" onChange={handleLogoChange} className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
        </div>
      </div>
      <div className="flex justify-end space-x-2 pt-4">
        <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancelar</button>
        <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:brightness-90 transition-all">Salvar</button>
      </div>
    </form>
  );
};