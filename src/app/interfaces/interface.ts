export interface Survey {
    id: number;
    title: string;
    description: string;
    endDate: string | null;
    context: string;
}

export interface Question {
    id: number;
    surveyId: number;
    question: string | null;
    position: number;
    multiple: boolean | null;
    options?: Option[];
}

export interface Option {
    id: number;
    questionId: number;
    option: string;
    position: number;
    // session: string;
}

export interface CreateQuestion {
    question: string | null;
    multiple: boolean | null;
    options: (string | null)[] | null;
}

export interface CreateSurveyIf {
    surveyName: string | null;
    category: string | null;
    endDate: string | null;
    description: string | null;
    // multipleAnswers: boolean | null;
    // firstQuestion: string | null;
    // firstOption: string | null;
    // secondOption: string | null;
    questions: CreateQuestion[] | null;
    }