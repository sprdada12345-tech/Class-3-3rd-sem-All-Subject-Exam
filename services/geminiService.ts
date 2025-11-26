import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Question, Subject } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MOCK_SYLLABUS = {
  [Subject.BENGALI]: "West Bengal Board Class 3 'Patabahar' syllabus. Topics: Satyi Sona, Pakhider Kotha, Kujopuri, etc. Grammar: Dhwani, Barna, Sabda, Bakya, Pad, Linga, Bachan, Purush.",
  [Subject.ENGLISH]: "West Bengal Board Class 3 'Butterfly' syllabus. Topics: Review of Class 2, My Friends, The Grasshopper and the Ants, The Peacock and the Crane. Grammar: Articles, Prepositions, Tense (Simple Present/Past), Singular/Plural, Gender.",
  [Subject.MATH]: "West Bengal Board Class 3 'Amar Ganit' syllabus. Topics: 3-digit numbers, Addition, Subtraction, Multiplication, Division, Money (Rupees/Paise), Time (Clock), Calendar, Geometry (Basic shapes), Measurement.",
  [Subject.EVS]: "West Bengal Board Class 3 'Amader Paribesh' syllabus. Topics: Family and Friends, Food, Clothes, House, Our Surroundings, Work and Helpers, Sky and Stars, Safety habits."
};

const questionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          questionText: { type: Type.STRING, description: "The question stem. Use Bengali for Bengali/Math/EVS. Use English for English subject." },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Array of exactly 4 options." 
          },
          correctOptionIndex: { type: Type.INTEGER, description: "Index (0-3) of the correct answer." },
          explanation: { type: Type.STRING, description: "Logical explanation for the correct answer in BENGALI language." }
        },
        required: ["questionText", "options", "correctOptionIndex", "explanation"]
      }
    }
  },
  required: ["questions"]
};

// Helper to add delay if needed to avoid rate limits, though parallel is usually fine for a few requests.
const fetchSection = async (subject: Subject, setNumber: number): Promise<Question[]> => {
  const syllabus = MOCK_SYLLABUS[subject];
  
  const prompt = `
    Generate 15 unique Multiple Choice Questions (MCQs) for WBBPE Class 3 Subject: ${subject}.
    Target Audience: Class 3 Students (Age 8-9).
    Syllabus Context: ${syllabus}.
    Set Number: ${setNumber} (Ensure variety based on this set number).
    
    Language Rules:
    - For ${Subject.ENGLISH}: Question and Options in ENGLISH. Explanation in BENGALI.
    - For ${Subject.BENGALI}, ${Subject.MATH}, ${Subject.EVS}: Question and Options in BENGALI. Explanation in BENGALI.
    
    Difficulty: Mixed (Easy, Medium, Hard).
    Format: Return strictly JSON adhering to the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: questionSchema,
        temperature: 0.7, // Some creativity for variety
      }
    });

    const data = JSON.parse(response.text || '{ "questions": [] }');
    
    // Enrich with ID and Subject
    return data.questions.map((q: any, index: number) => ({
      ...q,
      id: `${subject}-${setNumber}-${index}-${Date.now()}`,
      subject
    }));
  } catch (error) {
    console.error(`Failed to fetch ${subject}`, error);
    // Return empty array to allow other sections to succeed, or handle error upstream
    return [];
  }
};

export const generateTestSet = async (setNumber: number): Promise<Question[]> => {
  // Parallel fetch for speed
  const promises = [
    fetchSection(Subject.BENGALI, setNumber),
    fetchSection(Subject.ENGLISH, setNumber),
    fetchSection(Subject.MATH, setNumber),
    fetchSection(Subject.EVS, setNumber)
  ];

  const results = await Promise.all(promises);
  // Flatten array
  return results.flat();
};
