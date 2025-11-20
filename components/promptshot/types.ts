export type AppStep = 'INPUT' | 'LOADING_SUMMARY' | 'SCENE_CONFIG' | 'STYLE_CONFIG' | 'LOADING_CHARACTERS' | 'REVIEW_CONFIG' | 'GENERATING' | 'OUTPUT' | 'ANIMATION_INPUT' | 'GENERATING_ANIMATION' | 'ANIMATION_OUTPUT' | 'CONFIRM_JSON_GENERATION' | 'GENERATING_JSON' | 'JSON_OUTPUT';

export interface StyleConfigType {
  characters: string;
  artStyle: string;
  colorMood: string;
}

export interface StoryboardPrompt {
  sceneDescription: string;
  prompt: string;
}

export interface JsonPrompt {
    prompt_number: number;
    scene_description: string;
    subject: {
        details: string;
        action: string;
    };
    environment: {
        context: string;
        lighting: string;
        ambiance_mood: string;
    };
    camera: {
        type: string;
        movement: string;
        angle: string;
    };
    visual_style: {
        aesthetic: string;
        color_palette: string;
    };
    audio: {
        sound_effects: string;
        music: string;
    };
    negative_prompt: string;
    technical_details: {
        aspect_ratio: string;
        seed_number: number;
    };
}
