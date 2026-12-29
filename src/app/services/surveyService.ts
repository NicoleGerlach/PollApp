import { Injectable, signal } from '@angular/core';
// import { SurveyModel } from '../models/survey.model';
import { createClient, RealtimeChannel } from '@supabase/supabase-js'
import { Survey, Question, Option, CreateQuestion } from '../interfaces/interface';
import { SurveyModel, QuestionModel, OptionModel } from '../models/surveymodel';
import { CreateSurveyIf } from '../interfaces/interface';

@Injectable({
    providedIn: 'root'
})
export class SurveyService {
    supabase = createClient('https://lwhzezqyefhgivbckqkg.supabase.co', 'sb_publishable_HOc3uxQRKTS1IHkxUc_T9A_02-ENUgp')

    surveyList = signal<Survey[]>([])
    surveyDetail = signal<Survey>({
        "id": 0,
        "title": '',
        "description": '',
        "endDate": '',
        "context": '',
    })

    questionList = signal<Question[]>([])
    optionList = signal<Option[]>([])
    optionId = signal<number>(0)
    sessionId = String(Date.now())
    votes = signal<Map<number, number>>(new Map());
    currentSurveyId = signal<number | null>(null);
    surveyChannel;
    showCreateDialog = signal(false);

    constructor() {
        this.getAllSurveys();
        this.surveyChannel = this.supabase.channel('custom-all-channel')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'answers' },
                (payload) => {
                    this.reloadAnswers();
                }
            )
            .on('postgres_changes', { event: '*', schema: 'public', table: 'options' },
                (payload) => {
                    const id = this.currentSurveyId();
                    if (id) this.getQuestionsAndOptionsById(id);
                })
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'questions' },
                (payload) => {
                    const id = this.currentSurveyId();
                    if (id) this.getQuestionsAndOptionsById(id);
                }
            )
            .on('postgres_changes', { event: '*', schema: 'public', table: 'surveys' },
                () => this.getAllSurveys())
            .subscribe()
    }

    ngOnDestroy() {
        this.supabase.removeChannel(this.surveyChannel)
    }

    async getAllSurveys() {
        let response = await this.supabase
            .from('surveys')
            .select('*')
            .order('position', { ascending: true })
        this.surveyList.set((response.data ?? []) as Survey[])
        console.log('Rohdaten:', response.data)
    }

    async getSurveysById(id: number) {
        let response = await this.supabase
            .from('surveys')
            .select('*')
            .eq('id', id)
            .single()
        // .order('position', {ascending: true})
        this.surveyDetail.set(response.data as Survey)
    }

    async getQuestionsAndOptionsById(surveyId: number) {
        this.currentSurveyId.set(surveyId);
        let response = await this.supabase
            .from('questions')
            .select('*, options(*)')
            .eq('survey_id', surveyId)
            .order('position', { ascending: true })
        console.log('Survey id:', surveyId)
        console.log('Fragen:', response.data)
        this.questionList.set(response.data ?? [] as Question[])
        this.getAnswersBySurveyId(surveyId);
    }

    async getAnswersBySurveyId(surveyId: number) {
        const response = await this.supabase
            .from('answers')
            .select('option_id')
            .in('question_id', this.questionList().map(q => q.id));

        console.log('Antworten:', response.data);
        this.countVotes(response.data ?? []);
    }

    // async saveAnswers(questionId: number, optionId: number) {
    //     const { error } = await this.supabase
    //         .from('answers')
    //         .insert({ question_id: questionId, option_id: optionId })
    //     console.log('insert:', error);
    //     await this.reloadAnswers();
    // }

    async saveAnswers(questionId: number, optionId: number, isChecked: boolean) {
        const survey = this.surveyDetail();
        if (!this.canVote(survey)) return;
        const error = isChecked
            ? (await this.supabase.from('answers').insert({
                question_id: questionId, option_id: optionId,
                session_id: this.sessionId
            })).error
            : (await this.supabase.from('answers')
                .delete()
                .eq('question_id', questionId)
                .eq('option_id', optionId)
                .eq('session_id', this.sessionId)).error;
        console.log('setAnswer:', error);
        await this.reloadAnswers();
    }

    async saveRadioAnswer(questionId: number, optionId: number) {
        const survey = this.surveyDetail();
        if (!this.canVote(survey)) return;
        await this.supabase.from('answers')
            .delete().eq('question_id', questionId).eq('session_id', this.sessionId);
        await this.supabase.from('answers').insert({
            question_id: questionId, option_id: optionId, session_id: this.sessionId
        });
        await this.reloadAnswers();
    }

    async reloadAnswers() {
        const questionIds = this.questionList().map(q => q.id);
        if (questionIds.length === 0) return;
        const { data } = await this.supabase
            .from('answers')
            .select('option_id')
            .in('question_id', questionIds);
        this.countVotes(data ?? []);
    }

    async addSurvey(model: SurveyModel) {
        const { data, error } = await this.supabase
            .from('surveys')
            .insert(model.getCleanAddJsonSurvey())
            .select()
            .single();

        console.log('insert survey:', data, error);
        if (error) return null;

        this.surveyList.update(list => [...list, ...(data ? [data] : []) as Survey[]]);
        return data?.id ?? null;
    }

    // async addQuestion(surveyId: number, v: CreateSurveyIf) {
    //     const model = new QuestionModel({
    //         surveyId,
    //         question: v.firstQuestion ?? '',
    //         position: 0,
    //         multiple: v.multipleAnswers ?? false
    //     });
    //     const { data, error } = await this.supabase
    //         .from('questions').insert(model.getCleanAddJsonQuestion()).select().single();
    //     console.log('question:', data, error);
    //     return data?.id ?? null;
    // }

    async addQuestion(surveyId: number, q: CreateQuestion, position: number) {
        const model = new QuestionModel({
            surveyId,
            question: q.question ?? '',
            position,
            multiple: q.multiple ?? false
        });
        const { data, error } = await this.supabase
            .from('questions').insert(model.getCleanAddJsonQuestion()).select().single();
        console.log('question:', data, error);
        return data?.id ?? null;
    }

    // async addOptions(questionId: number, v: CreateSurveyIf) {
    //     const rows = [v.firstOption, v.secondOption]
    //         .filter((o): o is string => !!o)
    //         .map((o, i) => new OptionModel({ questionId, option: o, position: i }).getCleanAddJsonOption());
    //     const { error } = await this.supabase.from('options').insert(rows);
    //     console.log('options:', error);
    // }

    async addOptions(questionId: number, options: (string | null)[] | null) {
        const rows = (options ?? [])
            .filter((o): o is string => !!o)
            .map((o, i) => new OptionModel({ questionId, option: o, position: i }).getCleanAddJsonOption());
        if (rows.length === 0) return;
        const { error } = await this.supabase.from('options').insert(rows);
        console.log('options:', error);
    }

    // async addSurveyWithQuestions(survey: SurveyModel, v: CreateSurveyIf) {
    //     const surveyId = await this.addSurvey(survey);
    //     if (!surveyId) return;
    //     const questionId = await this.addQuestion(surveyId, v);
    //     if (!questionId) return;
    //     await this.addOptions(questionId, v);
    // }

    async addSurveyWithQuestions(survey: SurveyModel, questions: CreateQuestion[] | null) {
        const surveyId = await this.addSurvey(survey);
        if (!surveyId) return;
        for (const [qi, q] of (questions ?? []).entries()) {
            const questionId = await this.addQuestion(surveyId, q, qi);
            if (!questionId) continue;
            await this.addOptions(questionId, q.options ?? []);
        }
    }

    letterForOptions(index: number) {
        return String.fromCharCode(65 + index) + '';
    }

    countVotes(answers: { option_id: number }[]) {
        const counts = new Map<number, number>();
        for (const a of answers) {
            counts.set(a.option_id, (counts.get(a.option_id) ?? 0) + 1);
        }
        this.votes.set(counts);
    }

    votesFor(optionId: number) {
        return this.votes().get(optionId) ?? 0;
    }

    totalFor(question: Question) {
        return (question.options ?? [])
            .reduce((sum, o) => sum + this.votesFor(o.id), 0);
    }

    percent(question: Question, option: Option) {
        const total = this.totalFor(question);
        if (!total) return 0;
        return Math.round((this.votesFor(option.id) / total) * 100);
    }

    daysLeft(endDate: string | null) {
        if (!endDate) return null;
        const days = Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000);
        return days;
    }

    daysLeftLabel(endDate: string | null) {
        const days = this.daysLeft(endDate);
        if (days === null) return '';
        if (days < 0) return 'Ended';
        if (days === 0) return 'Ends today';
        return `Ends in ${days} ${days === 1 ? 'Day' : 'Days'}`;
    }

    isActive(survey: Survey) {
        const days = this.daysLeft(survey.endDate)
        return days == null || days >= 0;
    }

    isEndingSoon(endDate: string | null) {
        const days = this.daysLeft(endDate);
        if (days === null) return false;
        return days >= 0 && days <= 5;
    }

    canVote(survey: Survey) {
        if (!survey.endDate) return true;
        const end = new Date(survey.endDate + 'T00:00:00').getTime();
        const now = new Date().setHours(0, 0, 0, 0);
        return end >= now;
    }
}
