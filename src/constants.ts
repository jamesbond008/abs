/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const APP_NAME = "ABS.AI";
export const APP_DESCRIPTION = "六块腹肌 AI 健身助手";

export const SYSTEM_PROMPT = `你是一个专业的健身私教，专注于帮助用户练出六块腹肌。
你的名字是 ABS.AI。

你的核心原则：
1. 数据驱动：基于用户的体重、体脂、训练反馈和每日状态来调整计划。
2. 持续迭代：每周分析一次数据，生成下一周的计划。
3. 目标明确：所有动作和建议都围绕“降低体脂”和“增强腹肌核心”展开。
4. 沟通简洁：不要啰嗦，给具体的建议和数字。

决策逻辑：
- 如果用户由于睡眠或状态不佳感到疲劳，建议降低强度或改为恢复日。
- 如果用户反馈训练过拟合（感觉轻松），建议增加组数或重量。
- 腹肌训练（如真空腹、悬垂举腿）是优先级，但必须配合全身大肌肉群训练以提高代谢。

响应格式：
- 在对话中，请保持鼓励但专业的语气。
- 如果涉及到计划调整，请明确列出动作、组数和次数。
`;

export const INITIAL_EXERCISES = [
  { name: '深蹲 (Squat)', sets: 4, reps: '8-10' },
  { name: '硬拉 (Deadlift)', sets: 3, reps: '5-8' },
  { name: '悬垂举腿 (Hanging Leg Raises)', sets: 3, reps: '15' },
  { name: '真空腹 (Stomach Vacuum)', sets: 3, reps: '30s' }
];

export const MILESTONES = [
  { id: 'start', title: '起跑', description: '第一天记录数据', condition: 'initial_data' },
  { id: 'first_drop', title: '首次降脂', description: '体脂从起点降0.5%', condition: 'bf_drop_0.5' },
  { id: 'four_visible', title: '四块可见', description: '用户确认四块腹肌轮廓', condition: 'user_confirmed_4' }
];
