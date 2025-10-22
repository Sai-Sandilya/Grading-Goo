
export interface QuestionFeedback {
  questionNumber: string;
  questionText: string;
  studentAnswer: string;
  correctAnswer: string;
  score: number;
  maxScore: number;
  feedback: string;
  isCorrect: boolean;
}

export interface GradingResult {
  studentName?: string;
  studentID?: string;
  studentClass?: string;
  totalScore: number;
  maxPossibleScore: number;
  overallGrade: string;
  overallFeedback: string;
  detailedFeedback: QuestionFeedback[];
}

export interface FileWithPreview extends File {
  preview: string;
}

export interface Part {
  inlineData: {
    mimeType: string;
    data: string;
  };
}
