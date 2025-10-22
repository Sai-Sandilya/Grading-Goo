
import { GoogleGenAI, Type } from "@google/genai";
import type { GradingResult, Part } from "../types";

const gradingSchema = {
  type: Type.OBJECT,
  properties: {
    studentName: { type: Type.STRING, description: "The student's full name, if found on the paper." },
    studentID: { type: Type.STRING, description: "The student's ID or Roll Number, if found." },
    studentClass: { type: Type.STRING, description: "The student's class or grade, if found." },
    totalScore: { type: Type.NUMBER, description: "The total score obtained by the student." },
    maxPossibleScore: { type: Type.NUMBER, description: "The maximum possible score for the entire paper." },
    overallGrade: { type: Type.STRING, description: "The overall letter grade (e.g., A+, B, C-)." },
    overallFeedback: { type: Type.STRING, description: "A summary of the student's performance with constructive feedback." },
    detailedFeedback: {
      type: Type.ARRAY,
      description: "An array of feedback objects for each question.",
      items: {
        type: Type.OBJECT,
        properties: {
          questionNumber: { type: Type.STRING, description: "The number of the question (e.g., '1a', '2', 'MCQ 5')." },
          questionText: { type: Type.STRING, description: "The full text of the question itself, transcribed from the question paper." },
          studentAnswer: { type: Type.STRING, description: "The student's answer as transcribed from the image." },
          correctAnswer: { type: Type.STRING, description: "The correct answer, either from the answer key or determined by the AI." },
          score: { type: Type.NUMBER, description: "The score awarded for this question." },
          maxScore: { type: Type.NUMBER, description: "The maximum score for this question." },
          feedback: { type: Type.STRING, description: "Specific feedback for the student's answer to this question." },
          isCorrect: { type: Type.BOOLEAN, description: "Boolean indicating if the answer is fully correct." },
        },
        required: ["questionNumber", "questionText", "studentAnswer", "correctAnswer", "score", "maxScore", "feedback", "isCorrect"],
      },
    },
  },
  required: ["totalScore", "maxPossibleScore", "overallGrade", "overallFeedback", "detailedFeedback"],
};


export const gradeAnswerSheet = async (
  questionPaper: Part,
  studentAnswers: Part | null, // This is the separate answer sheet. If null, answers are on the question paper.
  answerKey: Part | null
): Promise<GradingResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const contentParts: (Part | {text: string})[] = [];
  
  const prompt = `You are an expert AI grading assistant. Your task is to evaluate a student's handwritten answers and provide a detailed report.

**Primary Goal:** Analyze the provided documents (Question Paper, Student Answers, and optionally an Answer Key) and return a structured JSON response.

**Step-by-Step Process:**
1.  **Extract Student Details:** Scan the documents for the student's name, ID (or Roll Number), and class. If found, include them in the final JSON. If not, omit these fields.
2.  **Analyze Questions:** Read the "Question Paper" to understand each question's text, number, and maximum score. This is crucial for providing context.
3.  **Find and Transcribe Answers:** Locate the student's handwritten answer for each corresponding question.
    - ${studentAnswers ? `The student's responses are in the "Student's Answer Sheet" file.` : `The student has written their answers directly on the "Question Paper" file.`}
4.  **Grade Each Answer:**
    - ${answerKey ? `Use the provided "Answer Key" as the ground truth. Compare the student's answer to the key.` : `No answer key is provided. Use your subject matter expertise to determine the correct answer and grade the student's response.`}
    - Assign a score for each question based on correctness and completeness.
5.  **Provide Feedback:** For each question, provide constructive feedback explaining why the answer is correct, incorrect, or partially correct.
6.  **Summarize Performance:** Calculate the total score, determine an overall grade (e.g., A, B, C), and write a summary of the student's performance.

**Output Format:**
Respond ONLY with a single JSON object that strictly follows the provided schema. Do not include any other text, explanations, or markdown formatting like \`\`\`json.`;

  contentParts.push({ text: prompt });

  if (studentAnswers) {
     contentParts.push({ text: "\n--- Question Paper ---" }, questionPaper);
  } else {
     contentParts.push({ text: "\n--- Question Paper (contains Student's Answers) ---" }, questionPaper);
  }

  if (answerKey) {
    contentParts.push({ text: "\n--- Answer Key ---" }, answerKey);
  }

  if (studentAnswers) {
    contentParts.push({ text: "\n--- Student's Answer Sheet ---" }, studentAnswers);
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: {
      parts: contentParts,
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: gradingSchema,
    },
  });

  const jsonText = response.text.trim();
  try {
    return JSON.parse(jsonText) as GradingResult;
  } catch (e) {
    console.error("Failed to parse Gemini response:", jsonText);
    throw new Error("The AI returned an invalid response format. Please try again.");
  }
};
