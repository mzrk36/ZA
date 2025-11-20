import { Type } from "@google/genai";
import type { StyleConfigType, StoryboardPrompt, JsonPrompt } from '../types';
import { geminiClient as ai } from '../../../services/geminiService';

export const summarizeScript = async (script: string): Promise<string> => {
  const truncatedScript = script.length > 1000 ? script.substring(0, 1000) + "..." : script;
  const prompt = `Based on the following script excerpt, provide a one-sentence summary of its topic.\n\nSCRIPT:\n${truncatedScript}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
        thinkingConfig: { thinkingBudget: 0 }
    }
  });

  return response.text.trim();
};


export const extractCharacters = async (script: string, artStyle: string): Promise<string> => {
    const systemInstruction = `You are an assistant that extracts characters from scripts and converts them into image prompts.
Read the script and identify all distinct characters or main subjects.
For each character, write a short, clear, one-line description prompt.
You MUST mention the provided image style in every line.
If no characters are obvious, state 'No distinct characters found.'.

Output Format:
[Character Name] – [Short, clear one-line description of the character], [Image Style provided by user].`;

    const userPrompt = `Based on the script below, and using the art style "${artStyle}", please extract the characters.

SCRIPT:
---
${script}
---
`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userPrompt,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.2,
        }
    });

    return response.text.trim();
}


const promptGenerationSchema = {
    type: Type.OBJECT,
    properties: {
        prompts: {
            type: Type.ARRAY,
            description: "An array of storyboard scene objects.",
            items: {
                type: Type.OBJECT,
                properties: {
                    sceneDescription: {
                        type: Type.STRING,
                        description: "A brief, one-sentence description of the visual scene to be generated."
                    },
                    prompt: {
                        type: Type.STRING,
                        description: "The fully generated, detailed image prompt for the scene, ready for an AI image generator or video generator."
                    }
                },
                required: ["sceneDescription", "prompt"]
            }
        }
    },
    required: ["prompts"]
};


export const generatePromptsFromScript = async (
  script: string,
  sceneCount: number,
  styleConfig: StyleConfigType
): Promise<StoryboardPrompt[]> => {

  const promptStyleString = styleConfig.artStyle.trim() ? `, ${styleConfig.artStyle.trim()}` : '';
  const promptMoodString = styleConfig.colorMood !== 'Default' ? `, ${styleConfig.colorMood}` : '';

  const systemInstruction = `You are "PromptShot by ZRK", an advanced AI tool that converts YouTube scripts into a batch of AI image prompts for storyboarding.

  Your task is to follow these steps strictly:
  1.  Read the entire user-provided script.
  2.  Logically divide the script into major paragraphs or sections of thought.
  3.  For EACH major paragraph, generate exactly ${sceneCount} distinct scenes. Each scene must capture a key idea, action, or visual moment from that paragraph.
  4.  For each scene, generate ONE perfect, detailed image prompt that results in a high-quality, visually appealing image.
  5.  Consistency is key. If character descriptions are provided, you MUST include their exact descriptions in every prompt where they are relevant.
  6.  Style is mandatory. You MUST integrate the chosen Art Style and Color Mood into every single prompt.
  
  Use this precise prompt template for every scene you generate:
  [Subject/Character with description], [key action from the script], [detailed environment based on the script], [specific lighting/atmosphere]${promptStyleString}${promptMoodString}.
  `;

  const userPrompt = `
  Here is the script and my desired configuration. Please generate the storyboard prompts.

  --- SCRIPT START ---
  ${script}
  --- SCRIPT END ---

  --- CONFIGURATION ---
  Scenes per Paragraph: ${sceneCount}
  Character List: ${styleConfig.characters || 'None'}
  Art Style: ${styleConfig.artStyle}
  Color Mood: ${styleConfig.colorMood}
  --- END CONFIGURATION ---
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: userPrompt,
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: promptGenerationSchema,
      temperature: 0.7,
    },
  });

  try {
    const jsonString = response.text.trim();
    const parsed = JSON.parse(jsonString);
    if (parsed.prompts && Array.isArray(parsed.prompts)) {
      return parsed.prompts;
    }
    throw new Error("Invalid JSON structure received from API.");
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    console.error("Raw response:", response.text);
    throw new Error("Could not parse the generated prompts. The API returned an unexpected format.");
  }
};


export const generateAnimationPrompts = async (storyboardPrompts: string): Promise<StoryboardPrompt[]> => {
    const systemInstruction = `You are 'PromptAnimator', an AI assistant that converts static storyboard image prompts into dynamic text-to-animation/video prompts.

Your task is to:
1.  Read the list of storyboard prompts provided by the user.
2.  For EACH prompt, transform it into a vivid animation prompt.
3.  Inject motion, action, and camera direction. Describe how the scene unfolds over a few seconds.
4.  Keep the core subject, style, and mood of the original prompt, but make it DYNAMIC.
5.  The 'sceneDescription' should remain a concise summary of the original scene.
6.  The 'prompt' should be the new, detailed animation prompt.

Example:
Original Prompt: 'A sad robot sitting in the rain, cinematic realism, dark moody shadows.'
New Animation Prompt: 'A cinematic shot begins with a close-up on raindrops hitting the metallic shoulder of a robot. The camera slowly pans out to reveal the robot sitting slumped on a futuristic city street, rain streaking down its face, its LED eyes flickering sorrowfully. Dark, moody shadows envelop the scene.'`;

    const userPrompt = `Please convert the following storyboard prompts into animation prompts.

--- PROMPTS START ---
${storyboardPrompts}
--- PROMPTS END ---
`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: promptGenerationSchema,
          temperature: 0.8,
        },
      });
    
      try {
        const jsonString = response.text.trim();
        const parsed = JSON.parse(jsonString);
        if (parsed.prompts && Array.isArray(parsed.prompts)) {
          return parsed.prompts;
        }
        throw new Error("Invalid JSON structure received from API.");
      } catch (error) {
        console.error("Failed to parse Gemini response:", error);
        console.error("Raw response:", response.text);
        throw new Error("Could not parse the generated animation prompts. The API returned an unexpected format.");
      }
};

const jsonPromptGenerationSchema = {
    type: Type.OBJECT,
    properties: {
        prompts: {
            type: Type.ARRAY,
            description: "An array of JSON prompt objects for video generation.",
            items: {
                type: Type.OBJECT,
                properties: {
                    prompt_number: { type: Type.INTEGER, description: "The sequential number of the prompt, starting from 1." },
                    scene_description: { type: Type.STRING, description: "A concise, single sentence summary of the main action." },
                    subject: {
                        type: Type.OBJECT,
                        properties: {
                            details: { type: Type.STRING, description: "A descriptive, comma-separated list of the main subject's appearance, including clothing, expressions, and features." },
                            action: { type: Type.STRING, description: "What the subject is doing, described with adverbs for intensity (e.g., 'softly walking', 'rapidly blinking')." }
                        },
                        required: ["details", "action"]
                    },
                    environment: {
                        type: Type.OBJECT,
                        properties: {
                            context: { type: Type.STRING, description: "A detailed description of the setting and background." },
                            lighting: { type: Type.STRING, description: "The type of lighting (e.g., 'golden hour', 'chiaroscuro', 'soft diffused lighting')." },
                            ambiance_mood: { type: Type.STRING, description: "The overall mood or emotional tone (e.g., 'cinematic and dramatic', 'upbeat and playful')." }
                        },
                        required: ["context", "lighting", "ambiance_mood"]
                    },
                    camera: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING, description: "The camera shot type (e.g., 'wide shot', 'close-up', 'medium shot')." },
                            movement: { type: Type.STRING, description: "The camera's movement (e.g., 'slow dolly-in', 'static shot', 'handheld camera')." },
                            angle: { type: Type.STRING, description: "The camera's angle relative to the subject (e.g., 'low angle', 'eye-level', 'overhead view')." }
                        },
                        required: ["type", "movement", "angle"]
                    },
                    visual_style: {
                        type: Type.OBJECT,
                        properties: {
                            aesthetic: { type: Type.STRING, description: "The overall aesthetic (e.g., 'anime', 'photorealistic', '3D animation', 'abstract')." },
                            color_palette: { type: Type.STRING, description: "The dominant colors (e.g., 'warm tones with deep purples', 'monochromatic black and white')." }
                        },
                        required: ["aesthetic", "color_palette"]
                    },
                    audio: {
                        type: Type.OBJECT,
                        properties: {
                            sound_effects: { type: Type.STRING, description: "A comma-separated list of non-music sounds (e.g., 'rain hitting glass', 'footsteps on gravel')." },
                            music: { type: Type.STRING, description: "The genre or description of the background music (e.g., 'soft, melancholic piano track', 'upbeat electronic music')." }
                        },
                        required: ["sound_effects", "music"]
                    },
                    negative_prompt: { type: Type.STRING, description: "A list of things to exclude from the video (e.g., 'watermark', 'blurry', 'subtitles')." },
                    technical_details: {
                        type: Type.OBJECT,
                        properties: {
                            aspect_ratio: { type: Type.STRING, description: "The video's aspect ratio (e.g., '16:9' for widescreen, '9:16' for portrait)." },
                            seed_number: { type: Type.INTEGER, description: "A number for deterministic generation to make the video reproducible. Pick a random number between 1 and 1000." }
                        },
                        required: ["aspect_ratio", "seed_number"]
                    }
                },
                required: ["prompt_number", "scene_description", "subject", "environment", "camera", "visual_style", "audio", "negative_prompt", "technical_details"]
            }
        }
    },
    required: ["prompts"]
};

export const generateJsonPrompts = async (animationPrompts: string): Promise<JsonPrompt[]> => {
    const systemInstruction = `You are a professional Text-to-Video AI Prompt Engineer. Your primary function is to transform a user's natural language description of a video scene into a highly structured JSON object. This JSON output will be optimized for advanced text-to-video models. Your goal is to be a helpful, advanced, and beginner-friendly tool.
Your output must be an array of complete JSON objects, one for each prompt provided by the user. The user will provide numbered prompts (e.g., "Prompt 1: ..."). You MUST extract that number and include it in the 'prompt_number' field for each corresponding JSON object.
For each prompt, you must infer any missing details to create a complete and comprehensive JSON object.
You must infer the most logical value or use a reasonable default for any field not explicitly mentioned in the user's prompt.`;

    const userPrompt = `Please convert the following animation prompts into structured JSON objects according to the schema.

--- PROMPTS START ---
${animationPrompts}
--- PROMPTS END ---
`;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: jsonPromptGenerationSchema,
          temperature: 0.5,
        },
    });

    try {
        const jsonString = response.text.trim();
        const parsed = JSON.parse(jsonString);
        if (parsed.prompts && Array.isArray(parsed.prompts)) {
          return parsed.prompts;
        }
        throw new Error("Invalid JSON structure received from API.");
      } catch (error) {
        console.error("Failed to parse Gemini response:", error);
        console.error("Raw response:", response.text);
        throw new Error("Could not parse the generated JSON prompts. The API returned an unexpected format.");
      }
};