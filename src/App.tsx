import { useState } from 'react';
import { AcousticModel, ScreenType, TranscriptSegment } from './types';
import { Navigation } from './components/Navigation';
import { Footer } from './components/Footer';
import { HomeScreen } from './components/screens/HomeScreen';
import { DashboardScreen } from './components/screens/DashboardScreen';
import { ModelsScreen } from './components/screens/ModelsScreen';
import { EnterpriseScreen } from './components/screens/EnterpriseScreen';
import { StackScreen } from './components/screens/StackScreen';
import { TTSScreen } from './components/screens/TTSScreen';
import { RecordingModal } from './components/RecordingModal';
import { TestModelModal } from './components/TestModelModal';
import { ContactSalesModal } from './components/ContactSalesModal';

export function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');
  const [isRecordingModalOpen, setIsRecordingModalOpen] = useState(false);
  const [isContactSalesOpen, setIsContactSalesOpen] = useState(false);
  const [testModel, setTestModel] = useState<AcousticModel | null>(null);

  // New recorded transcript state passed to Dashboard
  const [recordedSegments, setRecordedSegments] = useState<TranscriptSegment[] | undefined>();
  const [activeFileName, setActiveFileName] = useState<string>('Keynote_Speech_Final.mp4');

  const handleTranscriptComplete = (segments: TranscriptSegment[], filename: string) => {
    setRecordedSegments(segments);
    setActiveFileName(filename);
    setCurrentScreen('dashboard');
  };

  const handleSendTTSToDashboard = (text: string, filename: string) => {
    const newSegment: TranscriptSegment = {
      id: `tts-${Date.now()}`,
      timecode: '00:00:00',
      seconds: 0,
      speaker: '[Kokoro-82M]',
      speakerId: 1,
      text,
      confidence: 0.999,
      isHighlighted: true,
    };
    setRecordedSegments([newSegment]);
    setActiveFileName(filename);
    setCurrentScreen('dashboard');
  };

  const handleSelectModelForDashboard = (modelName: string) => {
    setCurrentScreen('dashboard');
    console.log(`Switched active dashboard model to: ${modelName}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#e1e2ee] selection:bg-[#0066FF] selection:text-white">
      {/* Top Global Navigation */}
      <Navigation
        currentScreen={currentScreen}
        onNavigate={(screen) => {
          setCurrentScreen(screen);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onStartRecording={() => setIsRecordingModalOpen(true)}
      />

      {/* Main View Router */}
      <div className="flex-1 flex flex-col">
        {currentScreen === 'home' && (
          <HomeScreen
            onNavigate={(screen) => {
              setCurrentScreen(screen);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartRecording={() => setIsRecordingModalOpen(true)}
          />
        )}

        {currentScreen === 'tts' && (
          <TTSScreen
            onNavigate={(screen) => {
              setCurrentScreen(screen);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSendToDashboard={handleSendTTSToDashboard}
          />
        )}

        {currentScreen === 'dashboard' && (
          <DashboardScreen
            onNavigate={(screen) => {
              setCurrentScreen(screen);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartRecording={() => setIsRecordingModalOpen(true)}
            customSegments={recordedSegments}
            currentFileName={activeFileName}
          />
        )}

        {currentScreen === 'models' && (
          <ModelsScreen
            onNavigate={(screen) => {
              setCurrentScreen(screen);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenTestModal={(model) => setTestModel(model)}
          />
        )}

        {currentScreen === 'stack' && (
          <StackScreen
            onNavigate={(screen) => {
              setCurrentScreen(screen);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartRecording={() => setIsRecordingModalOpen(true)}
          />
        )}

        {currentScreen === 'enterprise' && (
          <EnterpriseScreen
            onNavigate={(screen) => {
              setCurrentScreen(screen);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenContactSales={() => setIsContactSalesOpen(true)}
          />
        )}
      </div>

      {/* Global Footer (Visible across standard pages; dashboard has custom layout) */}
      {currentScreen !== 'dashboard' && (
        <Footer
          onNavigate={(screen) => {
            setCurrentScreen(screen);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Live Recording Modal */}
      <RecordingModal
        isOpen={isRecordingModalOpen}
        onClose={() => setIsRecordingModalOpen(false)}
        onTranscriptComplete={handleTranscriptComplete}
      />

      {/* Test Model Modal */}
      <TestModelModal
        model={testModel}
        onClose={() => setTestModel(null)}
        onSelectForTranscription={handleSelectModelForDashboard}
        onNavigateToTTS={() => {
          setTestModel(null);
          setCurrentScreen('tts');
        }}
      />

      {/* Contact Sales Modal */}
      <ContactSalesModal
        isOpen={isContactSalesOpen}
        onClose={() => setIsContactSalesOpen(false)}
      />
    </div>
  );
}

export default App;

