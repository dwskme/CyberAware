import React, { useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { WelcomeScreen } from './components/shell/WelcomeScreen';
import { LevelMap } from './components/shell/LevelMap';
import { LessonRunner } from './components/runner/LessonRunner';
import { PrePostTestView } from './components/runner/PrePostTestView';
import { SurveyView } from './components/runner/SurveyView';

export const App: React.FC = () => {
  const { screen, activeLessonId, activeLevelId, initSession } = useGameStore();

  useEffect(() => {
    initSession();
  }, [initSession]);

  if (screen === 'welcome') {
    return <WelcomeScreen />;
  }
  if (screen === 'lesson' && activeLessonId) {
    return <LessonRunner key={activeLessonId} lessonId={activeLessonId} />;
  }
  if (screen === 'pretest') {
    return <PrePostTestView levelId={activeLevelId} phase="pre" />;
  }
  if (screen === 'posttest') {
    return <PrePostTestView levelId={activeLevelId} phase="post" />;
  }
  if (screen === 'survey') {
    return <SurveyView levelId={activeLevelId} />;
  }
  return <LevelMap />;
};

export default App;
