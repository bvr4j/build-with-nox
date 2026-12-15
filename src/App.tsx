/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AgencySections } from './components/AgencySections';
import { CustomCursor } from './components/CustomCursor';
import { FounderAndContact } from './components/FounderAndContact';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { ProjectBriefModal } from './components/ProjectBriefModal';
import type { Language } from './config/siteConfig';
import { NoxParticleCanvas } from './webgl/NoxParticleCanvas';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [webglReady, setWebglReady] = useState(false);
  const [entranceActive, setEntranceActive] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const handleWebglReady = useCallback(() => {
    setWebglReady(true);
  }, []);

  const handlePreloaderFadeStart = useCallback(() => {
    setEntranceActive(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setEntranceActive(true);
    setPreloaderDone(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050507] text-[#F8FAFC] overflow-x-clip">
      {/* USTA-Style Translucent Circle Cursor on Fine-Pointer Desktops */}
      <CustomCursor />

      {/* Crisp 3D Scroll-Morphing Particle Scene Directly Over Clean #050507 Dark Canvas */}
      <NoxParticleCanvas
        startEntrance={entranceActive}
        onReady={handleWebglReady}
      />

      {/* Initial Preloader (NOX 0% -> 100%, runs strictly once) */}
      {!preloaderDone && (
        <Preloader
          ready={webglReady}
          onFadeStart={handlePreloaderFadeStart}
          onComplete={handlePreloaderComplete}
        />
      )}

      {/* Top Navigation & USTA-Style Hover/Click Menu Panel */}
      <Navbar
        lang={lang}
        onLangChange={setLang}
        onOpenBrief={() => setBriefOpen(true)}
      />

      {/* Main Borderless Editorial Content Layered Over WebGL */}
      <main className="relative z-20">
        <AgencySections lang={lang} />
        <FounderAndContact lang={lang} />
      </main>

      {/* Interactive Project Brief Modal */}
      <ProjectBriefModal
        open={briefOpen}
        lang={lang}
        onClose={() => setBriefOpen(false)}
      />
    </div>
  );
}
