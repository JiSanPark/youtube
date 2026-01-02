
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export class ScriptService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async analyzeScript(scriptContent: string): Promise<AnalysisResult> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `다음 유튜브 대본 내용을 분석하고, 3-5개의 새로운 관련 주제 제안을 제공해줘. 모든 응답은 한국어로 작성해야 해.
      
      원본 대본: \n\n${scriptContent}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tone: { type: Type.STRING, description: '원본 대본의 말투나 분위기 (예: 유머러스함, 전문적임).' },
            targetAudience: { type: Type.STRING, description: '추정되는 주요 시청자층.' },
            keyThemes: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: '주요 핵심 키워드 리스트.'
            },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING, description: '추천하는 새로운 주제.' },
                  reasoning: { type: Type.STRING, description: '이 주제가 원본 대본과 관련하여 왜 좋은지에 대한 이유.' },
                  potentialTitle: { type: Type.STRING, description: '이 주제에 어울리는 클릭을 부르는 유튜브 제목.' }
                },
                required: ['topic', 'reasoning', 'potentialTitle']
              }
            }
          },
          required: ['tone', 'targetAudience', 'keyThemes', 'suggestions']
        }
      }
    });

    try {
      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("분석 결과 파싱 실패", error);
      throw new Error("대본 분석에 실패했습니다. 다시 시도해주세요.");
    }
  }

  async generateScript(originalTone: string, selectedTopic: string, title: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `주제: "${selectedTopic}", 제목: "${title}"에 대한 고품질의 매력적인 유튜브 대본을 한국어로 작성해줘.
      말투(톤)는 "${originalTone}"와(과) 유사하거나 이를 보완하는 스타일로 해줘.
      
      대본 구조:
      1. [오프닝/훅]: 15-30초 내에 시청자의 시선을 사로잡는 문구.
      2. [인트로]: 시청자 인사 및 영상에서 얻을 수 있는 가치 설명.
      3. [본론]: 3-4개의 핵심 포인트로 나누어 설명.
      4. [결론/CTA]: 내용 요약 및 좋아요/구독 요청.
      
      구어체(말하는 투)를 사용하고, 전문적인 형식을 갖춰줘. 대괄호 [내용] 안에 지시 사항이나 장면 설명을 포함해줘.`,
    });

    return response.text || "대본 생성에 실패했습니다.";
  }
}

export const scriptService = new ScriptService();
