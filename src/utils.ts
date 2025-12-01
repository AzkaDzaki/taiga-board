import axios from 'axios';
import Papa from 'papaparse';
import type { Epic, UserStory, Task, Issue } from './types';

export const fetchCsv = async (url: string): Promise<string> => {
  const response = await axios.get(url, { responseType: 'text' });
  return response.data;
};

export const parseCsv = <T>(csvText: string): T[] => {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
  });
  return result.data as T[];
};

export const fetchAndParseEpics = async (url: string): Promise<Epic[]> => {
  const csv = await fetchCsv(url);
  return parseCsv<Epic>(csv);
};

export const fetchAndParseUserStories = async (url: string): Promise<UserStory[]> => {
  const csv = await fetchCsv(url);
  return parseCsv<UserStory>(csv);
};

export const fetchAndParseTasks = async (url: string): Promise<Task[]> => {
  const csv = await fetchCsv(url);
  return parseCsv<Task>(csv);
};

export const fetchAndParseIssues = async (url: string): Promise<Issue[]> => {
  const csv = await fetchCsv(url);
  return parseCsv<Issue>(csv);
};