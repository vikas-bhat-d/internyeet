export interface Credentials {
  email: string;
  password: string;
}

export interface AppConfig {
  baseUrl: string;
}

export interface Skill {
  id: number;
  name: string;
}

export interface Internship {
  id: number;
  title: string;
  company: string;
}

export interface DiaryEntry {
  date: string;
  description: string;
  learnings: string;
  blockers?: string;
  links?: string;
  hours?: number;
  mood_slider?: number;
}

export interface SavedSession {
  internshipId: number;
  internshipTitle: string;
  dataPath: string;
  skillIds: string[];
  skillNames: string[];
}

export type Screen =
  | 'login'
  | 'main'
  | 'config'
  | 'credsMgmt'
  | 'internshipSelect'
  | 'dataPath'
  | 'skills'
  | 'confirm'
  | 'submit'
  | 'stats';

