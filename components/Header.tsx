import React from 'react';
import { View } from '../types';
import { Button } from './ui/Button';
import { ThemeToggle } from './ui/ThemeToggle';
import { Badge } from './ui/Badge';

interface HeaderProps {
  view: View;
}

type ViewMeta = {
  title: string;
  description: string;
  badge?: string;
};

const viewMeta: Record<View, ViewMeta> = {
  [View.ViralIdeas]: { title: 'Viral Title Intelligence', description: 'Reverse-engineer high performing titles and synthesize winning hooks from transcript + comment sentiment.', badge: 'Growth' },
  [View.ViralTopicFinder]: { title: 'Topic Radar', description: 'Map emerging audience demand, breakout keywords and whitespace opportunities across YouTube.' },
  [View.YoutubeNicheResearch]: { title: 'Niche Research Lab', description: 'Evaluate TAM, monetization headroom and saturation signals before you invest in a new channel.' },
  [View.ScriptPromptTemplate]: { title: 'Prompt Blueprint Studio', description: 'Design reusable narrative frameworks that your creative team can snap into any campaign.' },
  [View.ScriptWritingSNS]: { title: 'Long-form Script Architect', description: 'Guided workflow that expands outlines into cinematic, chaptered scripts with CTA moments.' },
  [View.SnsImageGenerator]: { title: 'ZRK Image Generator', description: 'Multi-stage generator for thumbnails, character explorations and iteration history.' },
  [View.Chat]: { title: 'Conversation Workspace', description: 'Freeform co-pilot tuned for context-rich ideation and exploratory writing.' },
  [View.SilenceRemover]: { title: 'Silence Remover', description: 'Polish raw narratives with intelligent pause detection and pacing recommendations.' },
  [View.AudioEnhancer]: { title: 'Audio Enhancer', description: 'Restore, level and master podcast or short-form audio in a single pass.' },
  [View.Image]: { title: 'Thumbnail Forge', description: 'Experiment with cinematic thumbnail systems anchored to your brand DNA.' },
  [View.SNSWorld]: { title: 'Brand World Builder', description: 'Design cohesive channel aesthetics, color systems and motion cues.' },
  [View.Logo]: { title: 'Logo Lab', description: 'Generate and iterate identity marks that hold up at any scale.' },
  [View.YoutubeBanner]: { title: 'Banner Designer', description: 'Hero section builder optimised for safe areas across devices.' },
  [View.YoutubeName]: { title: 'Channel Naming Studio', description: 'Test memorable, SEO-friendly channel names with trademark safety checks.' },
  [View.YoutubeSeo]: { title: 'SEO Insights Desk', description: 'Generate metadata, tags and structured descriptions aligned to search intent.' },
  [View.PromptShot]: { title: 'PromptShot Storyboards', description: 'Transform scripts into scene-by-scene boards, animation prompts and JSON for TTV.', badge: 'Beta' },
};

const Header: React.FC<HeaderProps> = ({ view }) => {
  const meta = viewMeta[view];

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">ZRK workspace</p>
            {meta.badge && <Badge variant={meta.badge === 'Beta' ? 'warning' : 'accent'}>{meta.badge}</Badge>}
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">{meta.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{meta.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" className="rounded-full border border-border/70 bg-transparent">
            Share view
          </Button>
          <Button variant="secondary" size="sm" className="rounded-full">
            Notes
          </Button>
          <Button variant="primary" size="sm" className="rounded-full">
            Launch workflow
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
