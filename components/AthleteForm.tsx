import React, { useState, useEffect } from 'react';
import { Athlete, Team, PlayerPosition } from '../types';

interface AthleteFormProps {
  onSave: (athlete: Athlete) => void;
  onCancel: () => void;
  teams: Team[];
  athleteToEdit?: Athlete | null;
}

export const AthleteForm: React.FC<AthleteFormProps> = ({ onSave, onCancel, teams, athleteToEdit }) => {
  const [athlete, setAthlete] = useState<Omit<Athlete, 'id'>>({
    fullName: '',
    dateOfBirth: '',
    photoUrl: 'https://picsum.photos/200',
    position: PlayerPosition.Midfielder,
    jerseyNumber: 10,
    teamId: '',
    contact: '',
    document: '',
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(athleteToEdit?.photoUrl || null);

  useEffect(() => {
    if (athleteToEdit) {
      setAthlete(athleteToEdit);
      setPhotoPreview(athleteToEdit.photoUrl);
    } else {
        setAthlete({
            fullName: '', dateOfBirth: '', photoUrl: 'https://picsum.photos/200',
            position: PlayerPosition.Midfielder, jerseyNumber: 10, teamId: teams[0]?.id || '',
            contact: '', document: '',
        });
        setPhotoPreview(null);
    }
  }, [athleteToEdit, teams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setAthlete(prev => ({ ...prev, [name]: name === 'jerseyNumber' ? parseInt(value, 10) : value }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setAthlete(prev => ({ ...prev, photoUrl: base64String }));
        setPhotoPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!athlete.fullName || !athlete.dateOfBirth || !athlete.teamId) {
        alert("Por favor, preencha todos os campos obrigatórios.");
        return;
    }
    const finalAthlete: Athlete = {
      ...athlete,
      id: athleteToEdit?.id || new Date().toISOString(),
    };
    onSave(finalAthlete);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nome Completo</label>
          <input type="text" name="fullName" value={athlete.fullName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Data de Nascimento</label>
          <input type="date" name="dateOfBirth" value={athlete.dateOfBirth} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">Time</label>
            <select name="teamId" value={athlete.teamId} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required>
                <option value="" disabled>Selecione um time</option>
                {teams.map(team => (
                    <option key={team.id} value={team.id}>{team.name}</option>
                ))}
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">Posição</label>
            <select name="position" value={athlete.position} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                {Object.values(PlayerPosition).map(pos => <option key={pos} value={pos}>{pos}</option>)}
            </select>
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">Número da Camisa</label>
            <input type="number" name="jerseyNumber" value={athlete.jerseyNumber} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" required />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-700">Contato (Telefone/WhatsApp)</label>
            <input type="text" name="contact" value={athlete.contact} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
        </div>
        <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Documento (RG/CPF)</label>
            <input type="text" name="document" value={athlete.document} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
        </div>
        <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Foto</label>
            <div className="mt-1 flex items-center space-x-4">
                {photoPreview && <img src={photoPreview} alt="Preview" className="w-20 h-20 rounded-full object-cover" />}
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20" />
            </div>
        </div>
        <div className="md:col-span-2">
          <p className="text-sm text-gray-500">Biometria: Integração futura.</p>
        </div>
      </div>
      <div className="flex justify-end space-x-2 pt-4">
        <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancelar</button>
        <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:brightness-90 transition-all">Salvar</button>
      </div>
    </form>
  );
};