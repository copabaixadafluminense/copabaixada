
export enum PlayerPosition {
  Goalkeeper = "Goleiro(a)",
  Defender = "Defensor(a)",
  Midfielder = "Meio-campista",
  Forward = "Atacante",
}

export interface Team {
  id: string;
  name: string;
  logoUrl?: string;
  neighborhood?: string;
  representative?: string;
}

export interface Athlete {
  id: string;
  fullName: string;
  dateOfBirth: string;
  photoUrl: string; // base64 string
  position: PlayerPosition;
  jerseyNumber: number;
  teamId: string;
  contact: string;
  document: string;
}

export enum GameStatus {
  Scheduled = "Agendado",
  InProgress = "Em Andamento",
  Finished = "Realizado",
  Closed = "Encerrado",
}

export interface Game {
  id: string;
  round: number;
  teamAId: string;
  teamBId: string;
  date: string;
  attendance: Record<string, boolean>; // athleteId: isPresent
  yellowCards: Record<string, number>; // athleteId: count
  redCards: Record<string, number>; // athleteId: count
  status?: GameStatus;
}