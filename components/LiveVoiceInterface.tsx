
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { motion, AnimatePresence } from 'framer-motion';
import { ICONS } from '../constants';
import { VoiceState } from '../types';

interface LiveVoiceInterfaceProps {
  onClose: () => void;
  topicContext?: string;
}

// Prosody types as defined in Master Build Prompt
type ChunkType = 'STATEMENT' | 'CONTEXT' | 'EMPHASIS' | 'TRANSITION' | 'REFLECTION';

interface ProsodyFrame {
  pauseBeforeMs: number;
  pauseAfterMs: number;
  rate: number;      
  pitch: number;     
  emphasis: number; 
}

const PROSODY_MAP: Record<ChunkType, ProsodyFrame> = {
  STATEMENT: { pauseBeforeMs: 200, pauseAfterMs: 200, rate: 1.0, pitch: 0, emphasis: 0.4 },
  CONTEXT: { pauseBeforeMs: 300, pauseAfterMs: 300, rate: 0.97, pitch: -1, emphasis: 0.5 },
  EMPHASIS: { pauseBeforeMs: 400, pauseAfterMs: 400, rate: 0.95, pitch: 1, emphasis: 0.8 },
  TRANSITION: { pauseBeforeMs: 500, pauseAfterMs: 500, rate: 0.96, pitch: 0, emphasis: 0.6 },
  REFLECTION: { pauseBeforeMs: 600, pauseAfterMs: 600, rate: 0.94, pitch: -1, emphasis: 0.7 }
};

function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

const LiveVoiceInterface: React.FC<LiveVoiceInterfaceProps> = ({ onClose, topicContext }) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcription, setTranscription] = useState<string>("Initializing Atlas host session...");
  
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Prosody Drift
  const sessionRateDrift = (Math.random() * 0.06) - 0.03;

  useEffect(() => {
    // Always use the correct initialization pattern from guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    audioContextRef.current = {
      input: new AudioContext({ sampleRate: 16000 }),
      output: new AudioContext({ sampleRate: 24000 }),
    };

    const setupSession = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-12-2025',
          callbacks: {
            onopen: () => {
              setVoiceState('listening');
              setTranscription("I'm Atlas. Ready to analyze the vectors.");
              const source = audioContextRef.current!.input.createMediaStreamSource(stream);
              const scriptProcessor = audioContextRef.current!.input.createScriptProcessor(4096, 1, 1);
              scriptProcessor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const int16 = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
                sessionPromise.then(session => session.sendRealtimeInput({ 
                  media: { 
                    data: encode(new Uint8Array(int16.buffer)), 
                    mimeType: 'audio/pcm;rate=16000' 
                  } 
                }));
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(audioContextRef.current!.input.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
              if (message.serverContent?.modelTurn?.parts[0]?.inlineData?.data) {
                setVoiceState('speaking');
                const buffer = await decodeAudioData(
                  decode(message.serverContent.modelTurn.parts[0].inlineData.data), 
                  audioContextRef.current!.output, 
                  24000, 
                  1
                );
                const source = audioContextRef.current!.output.createBufferSource();
                source.buffer = buffer;
                source.connect(audioContextRef.current!.output.destination);
                
                // Simulate Prosody rate drift from Master Prompt
                source.playbackRate.value = 1.0 + sessionRateDrift;

                source.onended = () => {
                  sourcesRef.current.delete(source);
                  if (sourcesRef.current.size === 0) setVoiceState('listening');
                };
                
                const playTime = Math.max(nextStartTimeRef.current, audioContextRef.current!.output.currentTime);
                source.start(playTime);
                nextStartTimeRef.current = playTime + buffer.duration;
                sourcesRef.current.add(source);
              }
              if (message.serverContent?.interrupted) {
                setVoiceState('interrupted');
                sourcesRef.current.forEach(s => s.stop());
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
              }
              if (message.serverContent?.outputTranscription) {
                setTranscription(message.serverContent.outputTranscription.text);
              }
            }
          },
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
            systemInstruction: `
              PROSODY GUIDELINES:
              - You are Atlas, a human-like analyst.
              - Pause naturally between STATEMENT, CONTEXT, and REFLECTION chunks.
              - When stating facts, use a clear tone.
              - When reflecting on impact, lower your pitch slightly and slow down.
              - Context for this session: ${topicContext || 'Global Strategy'}.
              - Focus on being strategic, not just conversational.
            `,
            outputAudioTranscription: {},
          }
        });
        sessionRef.current = await sessionPromise;
      } catch (err) {
        console.error(err);
      }
    };
    setupSession();
    return () => {
      if (sessionRef.current) sessionRef.current.close();
      if (audioContextRef.current) {
        audioContextRef.current.input.close();
        audioContextRef.current.output.close();
      }
    };
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }} 
      animate={{ opacity: 1, scale: 1 }} 
      exit={{ opacity: 0, scale: 1.02 }}
      className="fixed inset-0 z-[100] bg-[#020408] flex flex-col items-center justify-between p-6 pb-20 overflow-hidden"
    >
      <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200%] h-[50%] bg-indigo-500/10 blur-[150px] rounded-full animate-pulse"></div>
      </div>

      <div className="w-full flex items-center justify-between z-10">
        <button 
          onClick={onClose} 
          className="flex items-center gap-2 p-2.5 px-5 glass-frosted rounded-2xl text-white/50 hover:text-white transition-all active:scale-95 text-[10px] font-black uppercase tracking-widest"
        >
          <ICONS.ArrowLeft /> Disconnect
        </button>
        <div className="flex items-center gap-2 px-4 py-2 glass-frosted rounded-full border border-white/5">
           <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,1)]"></span>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">Live</span>
        </div>
      </div>

      <div className="flex-1 w-full flex flex-col items-center justify-center gap-14 sm:gap-20 pt-6">
        <div className="relative">
          <motion.div 
            animate={voiceState === 'speaking' ? { 
              scale: [1, 1.25, 1],
              opacity: [0.2, 0.4, 0.2],
            } : { scale: 1, opacity: 0.2 }}
            transition={{ repeat: Infinity, duration: 6 }}
            className="w-56 h-56 sm:w-80 sm:h-80 rounded-full bg-gradient-to-tr from-indigo-500/60 via-cyan-400/30 to-violet-600/50 blur-[80px] animate-orb-float"
          ></motion.div>
          
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div 
               animate={voiceState === 'listening' ? { scale: [1, 1.1, 1] } : {}}
               transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
               className="w-36 h-36 sm:w-48 sm:h-48 rounded-full glass-frosted border border-white/20 flex items-center justify-center shadow-[0_0_80px_rgba(99,102,241,0.3)]"
            >
               <div className={`w-28 h-28 sm:w-36 sm:h-36 rounded-full border-[2px] border-indigo-500/10 border-t-indigo-500/90 animate-spin-slow ${voiceState === 'thinking' ? 'animate-spin' : ''}`}></div>
            </motion.div>
          </div>
        </div>

        <div className="text-center max-w-sm w-full px-4 z-10">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-frosted p-8 rounded-[2rem] border-white/5 bg-white/[0.01] shadow-2xl backdrop-blur-3xl"
          >
            <p className="text-lg sm:text-2xl font-light text-white leading-relaxed italic opacity-90 transition-all font-display">
              "{transcription}"
            </p>
          </motion.div>
        </div>
      </div>

      <div className="w-full max-w-xs flex flex-col gap-8 items-center z-10">
        <div className="flex items-center gap-10">
          <button className="p-5 rounded-full glass-frosted border border-white/10 text-white/30 hover:text-white transition-all active:scale-90"><ICONS.Refresh /></button>
          
          <button 
            onClick={onClose} 
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white text-black flex items-center justify-center transform active:scale-90 transition-all shadow-2xl hover:shadow-white/40 group relative"
          >
            <div className="absolute inset-0 rounded-full border-[8px] border-black/10 group-hover:scale-110 transition-transform"></div>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded bg-black group-hover:scale-90 transition-transform"></div>
          </button>
          
          <button className="p-5 rounded-full glass-frosted border border-white/10 text-white/30 hover:text-white transition-all active:scale-90"><ICONS.Volume /></button>
        </div>
        
        <div className="flex gap-2 p-1.5 glass-live rounded-2xl border border-white/5 opacity-60 hover:opacity-100 transition-all shadow-xl">
           <div className="px-5 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-indigo-400 border-r border-white/10">Strategic Vector</div>
           <div className="px-5 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Topic Log</div>
        </div>
      </div>
    </motion.div>
  );
};

export default LiveVoiceInterface;
