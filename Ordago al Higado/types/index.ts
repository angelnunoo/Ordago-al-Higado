export type DrinkType = 'cerveza' | 'cubata' | 'chupito';

export interface Profile {
  id: string;
  nickname: string;
  email: string;
  avatar_url?: string;
  created_at: string;
  last_active?: string;
}

export interface DrinkEvent {
  id: string;
  user_id: string;
  type: DrinkType;
  created_at: string;
}

export interface Duel {
  id: string;
  challenger_id: string;
  opponent_id: string;
  status: 'pending' | 'active' | 'finished';
  start_at: string;
  end_at: string;
  winner_id?: string;
}
