/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { SYSTEM_PROMPT } from "../constants";
import { TrainingSession, DailyStatus, PhysicalStats } from "../types";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const aiService = {
  async getDailyAdvice(
    status: DailyStatus, 
    lastSession?: TrainingSession,
    userData?: any
  ): Promise<string> {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const prompt = `
      ${SYSTEM_PROMPT}
      
      User Context:
      - Sleep Quality: ${status.sleepQuality}
      - Energy Level: ${status.energyLevel}/10
      - Stress Level: ${status.stressLevel}/10
      - Last Session: ${lastSession ? `${lastSession.title} (${lastSession.status})` : 'None'}
      
      Provide a specific recommendation for today's training. Should they stick to the plan, reduce intensity, or take a recovery day? Explain why based on their energy and sleep.
    `;

    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (e) {
      console.error("AI Generation Error:", e);
      return "抱歉，AI 教练暂时无法连接。请保持适度训练并注意休息。";
    }
  },

  async generateWeeklyIteration(
    stats: PhysicalStats[],
    sessions: TrainingSession[],
    dailyStatuses: DailyStatus[]
  ): Promise<{ plan: string, reasoning: string }> {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash", 
      generationConfig: { responseMimeType: "application/json" } 
    });

    const prompt = `
      ${SYSTEM_PROMPT}
      
      Data for the past week:
      - Physical Stats: ${JSON.stringify(stats)}
      - Training Sessions: ${JSON.stringify(sessions)}
      - Daily Status: ${JSON.stringify(dailyStatuses)}
      
      Task: Analyze the data and generate a training plan for next week.
      Include the reasoning for changes (e.g., body fat decreased, weight stabilized, or user reported fatigue).
      
      Return a JSON object:
      {
        "plan": "Detailed training plan for 7 days",
        "reasoning": "Explanation based on data patterns",
        "sessions": [
          { "title": "Day 1: ...", "type": "strength", "exercises": [...] }
        ]
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      const data = JSON.parse(result.response.text());
      return data;
    } catch (e) {
      console.error("AI Iteration Error:", e);
      return { 
        plan: "继续执行当前的循环计划。", 
        reasoning: "AI 暂时无法生成深度迭代，请维持当前节奏。" 
      };
    }
  }
};
