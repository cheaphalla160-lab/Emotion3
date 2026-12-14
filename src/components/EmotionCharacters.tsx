import React from 'react';
import { EmotionWord } from '../types/game';

interface CharacterProps {
  emotion: EmotionWord;
  size?: number;
  className?: string;
}

export const EmotionCharacterSvg: React.FC<CharacterProps> = ({
  emotion,
  size = 112,
  className = '',
}) => {
  if (emotion === 'scared') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Scared character illustration"
      >
        {/* Soft shadow */}
        <ellipse cx="60" cy="108" rx="34" ry="7" fill="#6366F1" fillOpacity="0.16" />
        {/* Little tuft ears */}
        <path d="M34 34C25 22 36 16 44 27Z" fill="#6366F1" stroke="#312E81" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M86 34C95 22 84 16 76 27Z" fill="#6366F1" stroke="#312E81" strokeWidth="3.5" strokeLinejoin="round" />
        {/* Body */}
        <circle cx="60" cy="64" r="38" fill="#818CF8" stroke="#312E81" strokeWidth="4" />
        {/* Soft belly highlight */}
        <ellipse cx="60" cy="78" rx="23" ry="15" fill="#C7D2FE" fillOpacity="0.65" />
        {/* Sweat drop */}
        <path
          d="M95 38C95 38 102 47 102 52C102 55.8 98.8 59 95 59C91.2 59 88 55.8 88 52C88 47 95 38 95 38Z"
          fill="#38BDF8"
          stroke="#0369A1"
          strokeWidth="2.5"
        />
        {/* Worried raised eyebrows */}
        <path d="M36 45C41 39 48 39 51 42" stroke="#312E81" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M84 45C79 39 72 39 69 42" stroke="#312E81" strokeWidth="3.8" strokeLinecap="round" />
        {/* Wide scared eyes */}
        <circle cx="46" cy="57" r="10.5" fill="#FFFFFF" stroke="#312E81" strokeWidth="3" />
        <circle cx="74" cy="57" r="10.5" fill="#FFFFFF" stroke="#312E81" strokeWidth="3" />
        <circle cx="46" cy="58" r="4" fill="#1E1B4B" />
        <circle cx="74" cy="58" r="4" fill="#1E1B4B" />
        <circle cx="44.5" cy="56" r="1.5" fill="#FFFFFF" />
        <circle cx="72.5" cy="56" r="1.5" fill="#FFFFFF" />
        {/* Trembling wavy scared mouth */}
        <ellipse cx="60" cy="78" rx="8.5" ry="10.5" fill="#312E81" />
        <ellipse cx="60" cy="82" rx="5" ry="4" fill="#FDA4AF" />
        {/* Tiny paws held up */}
        <circle cx="28" cy="74" r="7" fill="#A5B4FC" stroke="#312E81" strokeWidth="3" />
        <circle cx="92" cy="74" r="7" fill="#A5B4FC" stroke="#312E81" strokeWidth="3" />
      </svg>
    );
  }

  if (emotion === 'angry') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Angry character illustration"
      >
        <ellipse cx="60" cy="108" rx="34" ry="7" fill="#EF4444" fillOpacity="0.16" />
        {/* Steam puffs */}
        <circle cx="24" cy="30" r="6" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
        <circle cx="17" cy="20" r="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
        <circle cx="96" cy="30" r="6" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
        <circle cx="103" cy="20" r="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
        {/* Spiky top crest */}
        <path d="M48 28L55 14L62 26L71 15L72 29Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="3" strokeLinejoin="round" />
        {/* Body */}
        <circle cx="60" cy="64" r="38" fill="#F87171" stroke="#7F1D1D" strokeWidth="4" />
        <ellipse cx="60" cy="80" rx="22" ry="14" fill="#FCA5A5" fillOpacity="0.65" />
        {/* Rosy puffed cheeks */}
        <circle cx="34" cy="70" r="6.5" fill="#DC2626" fillOpacity="0.45" />
        <circle cx="86" cy="70" r="6.5" fill="#DC2626" fillOpacity="0.45" />
        {/* Eyes */}
        <circle cx="45" cy="58" r="9.5" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="3" />
        <circle cx="75" cy="58" r="9.5" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="3" />
        <circle cx="47" cy="59" r="4.2" fill="#1E293B" />
        <circle cx="73" cy="59" r="4.2" fill="#1E293B" />
        <circle cx="48.5" cy="57" r="1.5" fill="#FFFFFF" />
        <circle cx="74.5" cy="57" r="1.5" fill="#FFFFFF" />
        {/* Sharp V-shaped angry eyebrows */}
        <path d="M33 44L54 53" stroke="#450A0A" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M87 44L66 53" stroke="#450A0A" strokeWidth="5.5" strokeLinecap="round" />
        {/* Grumpy frown */}
        <path d="M45 81C50 73 70 73 75 81" stroke="#450A0A" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M51 78L54 83L57 78" fill="#FFFFFF" />
        <path d="M63 78L66 83L69 78" fill="#FFFFFF" />
      </svg>
    );
  }

  // Happy
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Happy character illustration"
    >
      <ellipse cx="60" cy="108" rx="34" ry="7" fill="#F59E0B" fillOpacity="0.18" />
      {/* Little cheerful antennae/crown leaves */}
      <path d="M56 26C52 15 44 16 47 25" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M64 26C68 15 76 16 73 25" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
      {/* Body */}
      <circle cx="60" cy="64" r="38" fill="#FBBF24" stroke="#92400E" strokeWidth="4" />
      <ellipse cx="60" cy="79" rx="24" ry="15" fill="#FEF3C7" fillOpacity="0.7" />
      {/* Rosy cheeks */}
      <ellipse cx="34" cy="67" rx="7" ry="4.5" fill="#FB7185" fillOpacity="0.65" />
      <ellipse cx="86" cy="67" rx="7" ry="4.5" fill="#FB7185" fillOpacity="0.65" />
      {/* Cheerful arched eyes */}
      <path d="M37 56C40 48 50 48 53 56" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M67 56C70 48 80 48 83 56" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
      {/* Big beaming smile */}
      <path
        d="M42 68C45 84 75 84 78 68Z"
        fill="#991B1B"
        stroke="#78350F"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M51 77C55 73 65 73 69 77C65 81 55 81 51 77Z" fill="#FB7185" />
      {/* Sparkles */}
      <path d="M18 42L21 48L27 51L21 54L18 60L15 54L9 51L15 48Z" fill="#F59E0B" />
      <path d="M102 36L104 40L108 42L104 44L102 48L100 44L96 42L100 40Z" fill="#F59E0B" />
    </svg>
  );
};

export const HeroBirdSvg: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="MoodBird hero bird"
  >
    {/* Tail feathers */}
    <path d="M16 54L4 46L10 56L3 62L16 62Z" fill="#0369A1" stroke="#0C4A6E" strokeWidth="2.5" strokeLinejoin="round" />
    {/* Crest feathers */}
    <path d="M46 20C43 8 53 7 54 19C58 10 66 13 61 22Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="2.5" strokeLinejoin="round" />
    {/* Round body */}
    <circle cx="52" cy="54" r="32" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="3.5" />
    <ellipse cx="52" cy="70" rx="20" ry="12" fill="#E0F2FE" />
    {/* Wing */}
    <ellipse cx="36" cy="60" rx="11" ry="8" transform="rotate(-15 36 60)" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" />
    {/* Eyes */}
    <circle cx="54" cy="46" r="8" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2.5" />
    <circle cx="71" cy="46" r="8" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2.5" />
    <circle cx="56" cy="46" r="3.5" fill="#0F172A" />
    <circle cx="73" cy="46" r="3.5" fill="#0F172A" />
    <circle cx="57" cy="44.5" r="1.2" fill="#FFFFFF" />
    <circle cx="74" cy="44.5" r="1.2" fill="#FFFFFF" />
    {/* Beak */}
    <path d="M60 54L82 58L60 64Z" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);
