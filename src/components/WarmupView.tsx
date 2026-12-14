import React, { useState } from 'react';
import { Volume2, Mic, ArrowRight, CheckCircle2 } from 'lucide-react';
import { EMOTION_DATA, EmotionWord, GAME_GROUPS, GroupId } from '../types/game';
import { EmotionCharacterSvg } from './EmotionCharacters';
import {
  audioEngine,
  isSpeechRecognitionSupported,
  speakEmotionWord,
  speakText,
  startWordSpeechCheck,
} from '../utils/audioEngine';

interface WarmupViewProps {
  onStartGroup: (groupId: GroupId) => void;
}

const ORDERED_WORDS: EmotionWord[] = ['scared', 'angry', 'happy'];

export const WarmupView: React.FC<WarmupViewProps> = ({ onStartGroup }) => {
  const [activeWord, setActiveWord] = useState<EmotionWord | null>(null);
  const [heardList, setHeardList] = useState<Record<EmotionWord, boolean>>({
    scared: false,
    angry: false,
    happy: false,
  });
  const [listeningWord, setListeningWord] = useState<EmotionWord | null>(null);
  const [speechFeedback, setSpeechFeedback] = useState<{
    word: EmotionWord;
    success: boolean;
    message: string;
  } | null>(null);

  const micSupported = isSpeechRecognitionSupported();

  const handleListen = (word: EmotionWord) => {
    audioEngine.unlock();
    setActiveWord(word);
    setHeardList((prev) => ({ ...prev, [word]: true }));
    speakEmotionWord(word, false);
  };

  const handleListenSentence = (word: EmotionWord) => {
    audioEngine.unlock();
    setActiveWord(word);
    setHeardList((prev) => ({ ...prev, [word]: true }));
    speakText(EMOTION_DATA[word].exampleSentence, 0.88, 1.1);
  };

  const handlePracticeMic = (word: EmotionWord) => {
    audioEngine.unlock();
    setListeningWord(word);
    setSpeechFeedback(null);
    startWordSpeechCheck(
      word,
      (matched, heard) => {
        setListeningWord(null);
        if (matched) {
          audioEngine.playReadAloudChime();
          setHeardList((prev) => ({ ...prev, [word]: true }));
          setSpeechFeedback({
            word,
            success: true,
            message: `Great job! You said "${word}"!`,
          });
        } else {
          setSpeechFeedback({
            word,
            success: false,
            message: heard ? `Heard "${heard}". Try saying "${word}"!` : `Try saying "${word}" again!`,
          });
        }
      },
      () => {
        setListeningWord(null);
        setSpeechFeedback({
          word,
          success: false,
          message: `Tap Listen and say "${word}" out loud together!`,
        });
      }
    );
  };

  const handlePlayAllThree = async () => {
    audioEngine.unlock();
    for (const word of ORDERED_WORDS) {
      setActiveWord(word);
      setHeardList((prev) => ({ ...prev, [word]: true }));
      await speakEmotionWord(word, false);
      await new Promise((r) => setTimeout(r, 450));
    }
    setActiveWord(null);
  };

  const heardCount = Object.values(heardList).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Warm-up Header */}
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-sky-700">
            Step 1 · Listen &amp; Say Together · 课前听说热身
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
            Meet Today&apos;s Three Emotion Words
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600">
            Tap each cute character to hear its English name, then have the class repeat{' '}
            <strong className="font-semibold text-slate-900">scared</strong>,{' '}
            <strong className="font-semibold text-slate-900">angry</strong>, and{' '}
            <strong className="font-semibold text-slate-900">happy</strong> together before launching the slingshot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handlePlayAllThree}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="h-4 w-4 text-sky-600" />
            Play All 3 Words ({heardCount}/3)
          </button>
        </div>
      </div>

      {/* Three Emotion Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {ORDERED_WORDS.map((word, index) => {
          const meta = EMOTION_DATA[word];
          const isActive = activeWord === word;
          const isListening = listeningWord === word;
          const feedback = speechFeedback?.word === word ? speechFeedback : null;

          return (
            <div
              key={word}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-transform duration-200 ${
                isActive
                  ? 'border-sky-500 ring-2 ring-sky-200 -translate-y-0.5'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>
                    Word {index + 1} · {meta.phonetic} · {meta.zhHint}
                  </span>
                  {heardList[word] && (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Heard
                    </span>
                  )}
                </div>

                {/* Character Showcase */}
                <button
                  type="button"
                  onClick={() => handleListen(word)}
                  style={{ backgroundColor: meta.softBgHex, borderColor: meta.borderHex }}
                  className="mt-4 flex w-full flex-col items-center justify-center rounded-xl border py-6 transition-transform active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <div className={`transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
                    <EmotionCharacterSvg emotion={word} size={120} />
                  </div>
                  <span
                    style={{ color: meta.textHex }}
                    className="mt-3 font-display text-3xl font-extrabold tracking-tight"
                  >
                    {meta.label}
                  </span>
                </button>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  &ldquo;{meta.exampleSentence}&rdquo;
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleListen(word)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                  >
                    <Volume2 className="h-4 w-4" />
                    Listen Word
                  </button>
                  <button
                    type="button"
                    onClick={() => handleListenSentence(word)}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                  >
                    Sentence
                  </button>
                </div>

                {micSupported && (
                  <button
                    type="button"
                    onClick={() => handlePracticeMic(word)}
                    disabled={isListening}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isListening
                        ? 'border-sky-300 bg-sky-50 text-sky-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Mic className="h-4 w-4" />
                    {isListening ? `Listening for "${word}"...` : `Say "${word}"`}
                  </button>
                )}

                {feedback && (
                  <p
                    className={`text-xs font-medium ${
                      feedback.success ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {feedback.message}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Launch into Classroom Slingshot Rounds */}
      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Ready to Play? Pick a 1-Minute Challenge Group
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Start with Group 1 (scared &amp; angry), then advance to Group 2 (angry &amp; happy).
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {(['group1', 'group2', 'group3'] as GroupId[]).map((gId, idx) => {
            const group = GAME_GROUPS[gId];
            return (
              <button
                key={gId}
                type="button"
                onClick={() => onStartGroup(gId)}
                className={`group flex flex-col justify-between rounded-xl border p-5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  idx === 0
                    ? 'border-sky-300 bg-sky-50/70 hover:bg-sky-50'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70'
                }`}
              >
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    {group.subtitle} · {group.durationSec}s
                  </div>
                  <div className="mt-1.5 font-display text-lg font-bold text-slate-900">
                    {group.title}
                  </div>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 group-hover:translate-x-0.5 transition-transform">
                  Start {group.shortLabel}
                  <ArrowRight className="h-4 w-4" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
