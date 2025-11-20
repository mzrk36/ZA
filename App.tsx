import React, { useState } from 'react';
import { View } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import ImageGenerator from './components/ImageGenerator';
import LogoGenerator from './components/LogoGenerator';
import SilenceRemover from './components/SilenceRemover';
import AudioEnhancer from './components/AudioEnhancer';
import ViralIdeasGenerator from './components/ViralIdeasGenerator';
import ScriptWritingSNS from './components/script-writing-sns/ScriptWritingSNS';
import ViralTitleIdeas from './components/ViralTitleIdeas';
import SNSWorld from './components/SNSWorld';
import YoutubeBannerGenerator from './components/YoutubeBannerGenerator';
import YoutubeNameGenerator from './components/YoutubeNameGenerator';
import YoutubeNicheResearch from './components/YoutubeNicheResearch';
import YoutubeSeo from './components/YoutubeSeo';
import ViralTopicFinder from './components/ViralTopicFinder';
import SNSImageGenerator from './components/SNSImageGenerator';
import PromptShotApp from './components/promptshot/App';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.ViralIdeas);

  const renderContent = () => {
    switch (currentView) {
      case View.ViralIdeas:
        return <ViralTitleIdeas />;
      case View.ViralTopicFinder:
        return <ViralTopicFinder />;
      case View.YoutubeNicheResearch:
        return <YoutubeNicheResearch />;
      case View.ScriptPromptTemplate:
        return <ViralIdeasGenerator />;
      case View.ScriptWritingSNS:
        return <ScriptWritingSNS />;
      case View.SnsImageGenerator:
        return <SNSImageGenerator />;
      case View.Chat:
        return <ChatInterface />;
      case View.Image:
        return <ImageGenerator />;
      case View.SNSWorld:
        return <SNSWorld />;
      case View.Logo:
        return <LogoGenerator />;
      case View.YoutubeBanner:
        return <YoutubeBannerGenerator />;
      case View.YoutubeName:
        return <YoutubeNameGenerator />;
      case View.YoutubeSeo:
        return <YoutubeSeo />;
      case View.PromptShot:
        return <PromptShotApp />;
      case View.SilenceRemover:
        return <SilenceRemover />;
      case View.AudioEnhancer:
        return <AudioEnhancer />;
      default:
        return <ViralTitleIdeas />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">
        <Sidebar currentView={currentView} setView={setCurrentView} />
        <div className="relative flex flex-1 flex-col">
          <Header view={currentView} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gradient-to-br from-background via-background to-background/60 px-4 py-6 sm:px-8 lg:px-12">
            <div className="mx-auto w-full max-w-6xl space-y-8 pb-16">
              {renderContent()}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;