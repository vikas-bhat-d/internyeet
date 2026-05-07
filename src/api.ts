import axios from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';
import type { Skill, Internship, DiaryEntry } from './types.js';

export interface DiaryPayload {
  internship_id: number;
  id?: number;
  date: string;
  description: string;
  hours: number;
  links: string;
  blockers: string;
  learnings: string;
  mood_slider: number;
  skill_ids: string[];
}

export class ApiClient {
  private baseUrl: string;
  private http: ReturnType<typeof wrapper>;
  private jar: CookieJar;
  private _email = '';
  private _password = '';
  private loggedIn = false;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.jar = new CookieJar();
    this.http = wrapper(
      axios.create({
        baseURL: this.baseUrl,
        timeout: 30_000,
        withCredentials: true,
        jar: this.jar,
      })
    );
  }

  async login(email: string, password: string): Promise<void> {
    this._email = email;
    this._password = password;
    const resp = await this.http.post('/api/v1/auth/login', { email, password });
    if (resp.status >= 400) throw new Error(`Login failed (HTTP ${resp.status})`);
    this.loggedIn = true;
  }

  private async relogin(): Promise<void> {
    this.loggedIn = false;
    await this.login(this._email, this._password);
  }

  private async get<T>(url: string): Promise<T> {
    try {
      const resp = await this.http.get<T>(url, {
        headers: { Accept: 'application/json' },
      });
      return resp.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && (err.response?.status === 401 || err.response?.status === 419 || err.response?.status === 403)) {
        await this.relogin();
        const resp = await this.http.get<T>(url, { headers: { Accept: 'application/json' } });
        return resp.data;
      }
      throw err;
    }
  }

  async fetchSkills(): Promise<Skill[]> {
    const data = await this.get<{ data: Skill[] }>('/api/v1/master/skills');
    return data.data;
  }

  async fetchInternships(): Promise<Internship[]> {
    const data = await this.get<{
      data: {
        data: Array<{
          internship_id: number;
          internship_details: {
            name: string;
            company: string;
          };
        }>;
      };
    }>('/api/v1/student/internship-applys?page=1&status=6');
    return data.data.data.map(item => ({
      id: item.internship_id,
      title: item.internship_details.name,
      company: item.internship_details.company,
    }));
  }

  async fetchDiaryEntries(internshipId: number): Promise<DiaryEntry[]> {
    const extractList = (raw: Record<string, unknown>): Array<Record<string, unknown>> => {
      if (Array.isArray(raw.data)) return raw.data as Array<Record<string, unknown>>;
      const inner = (raw.data as Record<string, unknown>);
      if (inner && Array.isArray(inner.data)) return inner.data as Array<Record<string, unknown>>;
      return [];
    };

    const extractLastPage = (raw: Record<string, unknown>): number => {
      const inner = (raw.data as Record<string, unknown>);
      if (inner && typeof inner.last_page === 'number') return inner.last_page;
      return 1;
    };

    const first = await this.get<Record<string, unknown>>(
      `/api/v1/student/internship-diaries?internship_id=${internshipId}&page=1`
    );
    const lastPage = extractLastPage(first);
    let all = extractList(first);

    for (let page = 2; page <= lastPage; page++) {
      const pageRaw = await this.get<Record<string, unknown>>(
        `/api/v1/student/internship-diaries?internship_id=${internshipId}&page=${page}`
      );
      all = all.concat(extractList(pageRaw));
    }

    return all.map(e => ({
      date: e['date'] as string,
      description: e['description'] as string,
      learnings: e['learnings'] as string,
      blockers: e['blockers'] as string | undefined,
      links: e['links'] as string | undefined,
      hours: e['hours'] as number | undefined,
      mood_slider: e['mood_slider'] as number | undefined,
    }));
  }

  async getExistingEntry(internshipId: number, date: string): Promise<number> {
    try {
      const data = await this.get<{ code: string; data: { id: number } }>(
        `/api/v1/student/internship-diaries/show?internship_id=${internshipId}&date=${date}`
      );
      return data.code === 'DATA_FOUND' ? data.data.id : 0;
    } catch {
      return 0;
    }
  }

  async sendDiaryEntry(payload: DiaryPayload): Promise<void> {
    try {
      const resp = await this.http.post('/api/v1/student/internship-diaries/store', payload, {
        headers: { 'Content-Type': 'application/json', Accept: '*/*' },
      });
      if (resp.status >= 400) throw new Error(`HTTP ${resp.status}`);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && (err.response?.status === 401 || err.response?.status === 419)) {
        await this.relogin();
        const resp = await this.http.post('/api/v1/student/internship-diaries/store', payload, {
          headers: { 'Content-Type': 'application/json', Accept: '*/*' },
        });
        if (resp.status >= 400) throw new Error(`HTTP ${resp.status}`);
        return;
      }
      throw err;
    }
  }

  async submitEntries(
    internshipId: number,
    entries: DiaryEntry[],
    skillIds: string[],
    onProgress: (done: number, total: number, date: string, updated: boolean, err?: string) => void
  ): Promise<void> {
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i]!;
      try {
        const existingId = await this.getExistingEntry(internshipId, entry.date);
        const payload: DiaryPayload = {
          internship_id: internshipId,
          id: existingId > 0 ? existingId : undefined,
          date: entry.date,
          description: entry.description,
          hours: entry.hours ?? 8,
          links: entry.links ?? '',
          blockers: entry.blockers ?? '',
          learnings: entry.learnings,
          mood_slider: entry.mood_slider ?? 3,
          skill_ids: skillIds,
        };
        await this.sendDiaryEntry(payload);
        onProgress(i + 1, entries.length, entry.date, existingId > 0);
      } catch (err) {
        onProgress(i + 1, entries.length, entry.date, false, String(err));
      }
    }
  }
}

