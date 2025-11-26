export enum Subject {
  BENGALI = 'Bengali (1st Language)',
  ENGLISH = 'English (2nd Language)',
  MATH = 'Mathematics',
  EVS = 'Environmental Studies'
}

export interface Question {
  id: string;
  subject: Subject;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string; // Bengali text
}

export interface TestSet {
  id: number;
  name: string;
  questions: Question[];
}

export interface UserAnswers {
  [questionId: string]: number; // index of selected option
}

export enum AppStatus {
  HOME = 'HOME',
  GENERATING = 'GENERATING',
  TESTING = 'TESTING',
  RESULT = 'RESULT',
  REVIEW = 'REVIEW'
}
