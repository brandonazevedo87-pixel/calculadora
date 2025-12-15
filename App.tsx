import React, { useState, useEffect } from 'react';
import { Calculator } from './components/Calculator';
import { Setup } from './components/Setup';
import { SecretVault } from './components/SecretVault';
import { useStealthRecorder } from './hooks/useAudioRecorder';
import { hasPasscode, checkPasscode } from './utils/auth';
import { VaultItem } from './types';

export default function App() {
  const [isSetup, setIsSetup] = useState(hasPasscode());
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isChangingPasscode, setIsChangingPasscode] = useState(false);
  const [vaultItems, setVaultItems] = useState<VaultItem[]>([]);

  // Function called when recording stops to add file to vault
  const handleSaveRecording = (item: VaultItem) => {
    setVaultItems(prev => [item, ...prev]);
  };

  const { isRecording, recordingTime, startRecording, stopRecording, videoRef, error } = useStealthRecorder(handleSaveRecording);

  // Auto-start recording logic (Stealth)
  useEffect(() => {
    if (isSetup && !isRecording && !isUnlocked && !isChangingPasscode) {
      const handleInteraction = () => {
        if (!isRecording) startRecording();
      };
      // We wait for a click to bypass browser autoplay policies
      window.addEventListener('click', handleInteraction, { once: true });
      return () => window.removeEventListener('click', handleInteraction);
    }
  }, [isSetup, isRecording, startRecording, isUnlocked, isChangingPasscode]);

  const handleSetupComplete = () => {
    setIsSetup(true);
    setIsChangingPasscode(false);
  };

  const handleAttemptUnlock = (input: string) => {
    if (checkPasscode(input)) {
      setIsUnlocked(true);
    }
  };

  const handleDeleteItem = (id: string) => {
    setVaultItems(prev => prev.filter(i => i.id !== id));
  };

  const handleSimulateUpload = () => {
    const newItem: VaultItem = {
      id: crypto.randomUUID(),
      name: `Photo_${Date.now()}.jpg`,
      type: 'image',
      url: '#',
      date: new Date(),
      size: '2.4 MB'
    };
    setVaultItems(prev => [newItem, ...prev]);
  };

  const renderContent = () => {
    if (isChangingPasscode) {
       return <Setup onComplete={handleSetupComplete} mode="update" />;
    }

    if (!isSetup) {
      return <Setup onComplete={handleSetupComplete} mode="create" />;
    }

    if (isUnlocked) {
      return (
        <SecretVault 
          isRecording={isRecording}
          recordingTime={recordingTime}
          items={vaultItems}
          stopRecording={stopRecording}
          onLock={() => setIsUnlocked(false)}
          onDelete={handleDeleteItem}
          onSimulateUpload={handleSimulateUpload}
          onChangePassword={() => setIsChangingPasscode(true)}
        />
      );
    }

    // Default Stealth Calculator
    return (
      <div className="flex-1 flex flex-col justify-end pb-8 relative z-10 bg-black">
        <Calculator onAttemptUnlock={handleAttemptUnlock} />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black flex flex-col relative overflow-hidden">
      
      {/* HIDDEN VIDEO ELEMENT FOR STEALTH RECORDING */}
      {/* Must remain in the tree to keep the stream active */}
      <video 
        ref={videoRef} 
        muted 
        autoPlay 
        playsInline 
        className="absolute top-0 left-0 w-1 h-1 opacity-0 pointer-events-none -z-10"
      />

      {error && (
         <div className="absolute top-0 left-0 w-full bg-red-900/50 text-red-200 text-[10px] p-1 text-center z-50">
           System Warning: {error}
         </div>
      )}

      {renderContent()}
    </div>
  );
}