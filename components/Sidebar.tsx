import React, { useMemo, useState } from 'react';
import { View } from '../types';
import ChatIcon from './icons/ChatIcon';
import ImageIcon from './icons/ImageIcon';
import LogoIcon from './icons/LogoIcon';
import WaveformIcon from './icons/WaveformIcon';
import AudioEnhancerIcon from './icons/AudioEnhancerIcon';
import TrendingIcon from './icons/TrendingIcon';
import WorldIcon from './icons/WorldIcon';
import BannerIcon from './icons/BannerIcon';
import TagNameIcon from './icons/TagNameIcon';
import ResearchIcon from './icons/ResearchIcon';
import SeoIcon from './icons/SeoIcon';
import TopicIcon from './icons/TopicIcon';
import { Button } from './ui/Button';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
}

const TemplateIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M4 7h16M4 12h9m-9 5h16" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PenIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z" />
    <path d="M14.06 6.19l2.75-2.75 3.75 3.75-2.75 2.75z" />
  </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M12 2l1.5 4.5L18 8l-4.5 1.5L12 14l-1.5-4.5L6 8l4.5-1.5L12 2zM6 16l.75 2.25L9 19l-2.25.75L6 22l-.75-2.25L3 19l2.25-.75L6 16zM18 13l.75 2.25L21 16l-2.25.75L18 19l-.75-2.25L15 16l2.25-.75L18 13z" />
  </svg>
);

const StoryboardIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M3 10h18M3 15h18M12 4v16" />
  </svg>
);

type NavItem = {
  view: View;
  label: string;
  icon: React.ReactNode;
  description?: string;
};

type NavSection = {
  label: string;
  items: NavItem[];
  defaultOpen?: boolean;
};

const navSections: NavSection[] = [
  {
    label: 'Growth Intelligence',
    defaultOpen: true,
    items: [
      { view: View.ViralIdeas, label: 'Title Intelligence', icon: <TrendingIcon className="w-5 h-5" /> },
      { view: View.ViralTopicFinder, label: 'Topic Radar', icon: <TopicIcon className="w-5 h-5" /> },
      { view: View.YoutubeNicheResearch, label: 'Niche Research', icon: <ResearchIcon className="w-5 h-5" /> },
      { view: View.YoutubeSeo, label: 'SEO Insights', icon: <SeoIcon className="w-5 h-5" /> },
      { view: View.YoutubeName, label: 'Channel Naming', icon: <TagNameIcon className="w-5 h-5" /> },
    ],
  },
  {
    label: 'Creation Suite',
    items: [
      { view: View.ScriptPromptTemplate, label: 'Prompt Templates', icon: <TemplateIcon /> },
      { view: View.ScriptWritingSNS, label: 'Long-form Scripts', icon: <PenIcon /> },
      { view: View.PromptShot, label: 'PromptShot Storyboards', icon: <StoryboardIcon /> },
      { view: View.SnsImageGenerator, label: 'ZRK Image Studio', icon: <SparklesIcon /> },
      { view: View.Image, label: 'Thumbnail Forge', icon: <ImageIcon className="w-5 h-5" /> },
      { view: View.SNSWorld, label: 'Brand World', icon: <WorldIcon className="w-5 h-5" /> },
      { view: View.Logo, label: 'Logo Lab', icon: <LogoIcon className="w-5 h-5" /> },
      { view: View.YoutubeBanner, label: 'Banner Designer', icon: <BannerIcon className="w-5 h-5" /> },
    ],
  },
  {
    label: 'Audio Studio',
    items: [
      { view: View.SilenceRemover, label: 'Silence Remover', icon: <WaveformIcon className="w-5 h-5" /> },
      { view: View.AudioEnhancer, label: 'Audio Enhancer', icon: <AudioEnhancerIcon className="w-5 h-5" /> },
    ],
  },
  {
    label: 'Assistants',
    items: [
      { view: View.Chat, label: 'Conversation Workspace', icon: <ChatIcon className="w-5 h-5" /> },
    ],
  },
];

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() =>
    navSections.reduce(
      (acc, section) => ({ ...acc, [section.label]: section.defaultOpen ?? false }),
      {} as Record<string, boolean>,
    ),
  );

  const handleToggleSection = (label: string) => {
    setOpenSections((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const activeLabel = useMemo(() => navSections.flatMap((section) => section.items).find((item) => item.view === currentView)?.label, [currentView]);

  return (
    <aside className="hidden lg:flex w-72 flex-col border-r border-border bg-card/70 backdrop-blur-2xl">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500 text-white text-xl font-bold">
          Z
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Creator OS</p>
          <p className="text-lg font-semibold text-foreground">ZRK AI</p>
        </div>
      </div>
      <div className="grid gap-2 px-6 pb-4 text-xs text-muted-foreground">
        <span>Active tool</span>
        <span className="text-sm font-semibold text-foreground">{activeLabel}</span>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        <nav className="space-y-4">
          {navSections.map((section) => (
            <div key={section.label} className="rounded-2xl border border-border/70 bg-card/60 shadow-card">
              <button
                type="button"
                onClick={() => handleToggleSection(section.label)}
                className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
              >
                <span>{section.label}</span>
                <svg
                  className={`h-4 w-4 transition-transform ${openSections[section.label] ? 'rotate-180' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {openSections[section.label] && (
                <ul className="px-2 pb-3">
                  {section.items.map((item) => {
                    const isActive = currentView === item.view;
                    return (
                      <li key={item.view}>
                        <button
                          type="button"
                          onClick={() => setView(item.view)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                            isActive
                              ? 'bg-gradient-to-r from-sky-500/80 to-indigo-500/80 text-white shadow-soft'
                              : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                          }`}
                        >
                          <span className="text-base">{item.icon}</span>
                          <span>{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </nav>
      </div>
      <div className="space-y-4 border-t border-border/60 px-6 py-6">
        <div className="rounded-2xl border border-dashed border-border/70 bg-gradient-to-br from-indigo-500/10 to-sky-500/10 p-4">
          <p className="text-sm font-semibold text-foreground">Workspace Health</p>
          <p className="text-xs text-muted-foreground">Gemini + YouTube APIs</p>
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Realtime · Stable
          </div>
          <Button variant="secondary" size="sm" className="mt-4 w-full justify-center rounded-xl">
            View status
          </Button>
        </div>
        <div className="rounded-2xl border border-border bg-card/80 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Labs</p>
          <p className="mt-2 text-sm font-semibold text-foreground">Creator Performance OS</p>
          <p className="text-xs text-muted-foreground">Unlock advanced automations & realtime co-pilots.</p>
          <Button variant="primary" size="sm" className="mt-4 w-full justify-center rounded-xl">
            Upgrade workspace
          </Button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
