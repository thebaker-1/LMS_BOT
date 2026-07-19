import React, { createContext, useContext, useState, useEffect } from 'react';
import { Wifi, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MockLog, TelegramTheme } from '../types';

interface TelegramContextProps {
  theme: 'light' | 'dark' | 'sepia' | 'cyberpunk';
  setTheme: (t: 'light' | 'dark' | 'sepia' | 'cyberpunk') => void;
  tgUser: { id: string; username: string; firstName: string; lastName: string; language: string };
  logs: MockLog[];
  addLog: (apiName: string, args: string, level?: 'info' | 'warn' | 'success') => void;
  clearLogs: () => void;
  mainButton: { text: string; visible: boolean; onClick: (() => void) | null };
  setMainButton: (text: string, visible: boolean, onClick: (() => void) | null) => void;
  backButton: { visible: boolean; onClick: (() => void) | null };
  setBackButton: (visible: boolean, onClick: (() => void) | null) => void;
  triggerHaptic: (type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => void;
  isShaking: boolean;
  activePlatform: 'ios' | 'android' | 'desktop';
  setActivePlatform: (p: 'ios' | 'android' | 'desktop') => void;
  simulationAlert: string | null;
  showNativeAlert: (msg: string) => void;
}

const TelegramContext = createContext<TelegramContextProps | undefined>(undefined);

export function useTelegram() {
  const context = useContext(TelegramContext);
  if (!context) throw new Error('useTelegram must be used within TelegramProvider');
  return context;
}

const THEME_STYLES: Record<'light' | 'dark' | 'sepia' | 'cyberpunk', TelegramTheme & { label: string }> = {
  light: {
    label: 'Telegram Light',
    bg_color: '#ffffff',
    text_color: '#000000',
    hint_color: '#8e8e93',
    link_color: '#2481cc',
    button_color: '#2481cc',
    button_text_color: '#ffffff',
    secondary_bg_color: '#f1f1f4',
  },
  dark: {
    label: 'Telegram Dark',
    bg_color: '#182533',
    text_color: '#ffffff',
    hint_color: '#7e8b9a',
    link_color: '#2f6ea5',
    button_color: '#5085b1',
    button_text_color: '#ffffff',
    secondary_bg_color: '#101921',
  },
  sepia: {
    label: 'Cozy Sepia',
    bg_color: '#f4ecd8',
    text_color: '#433422',
    hint_color: '#8c7759',
    link_color: '#9f5b3a',
    button_color: '#8c6239',
    button_text_color: '#ffffff',
    secondary_bg_color: '#ebe0c5',
  },
  cyberpunk: {
    label: 'Neo-Cyberpunk',
    bg_color: '#0d0e15',
    text_color: '#39ff14',
    hint_color: '#00ffff',
    link_color: '#ff007f',
    button_color: '#ff007f',
    button_text_color: '#000000',
    secondary_bg_color: '#1a1b26',
  }
};

export const TelegramProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark' | 'sepia' | 'cyberpunk'>('dark');
  const [logs, setLogs] = useState<MockLog[]>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'ios' | 'android' | 'desktop'>('ios');
  const [simulationAlert, setSimulationAlert] = useState<string | null>(null);

  const [mainButton, setMainBtnState] = useState<{ text: string; visible: boolean; onClick: (() => void) | null }>({
    text: 'Continue',
    visible: false,
    onClick: null,
  });

  const [backButton, setBackBtnState] = useState<{ visible: boolean; onClick: (() => void) | null }>({
    visible: false,
    onClick: null,
  });

  const tgUser = {
    id: '728394103',
    username: 'begena_praise_bot',
    firstName: 'Yared',
    lastName: 'Mekonnen',
    language: 'am',
  };

  const addLog = (apiName: string, args: string, level: 'info' | 'warn' | 'success' = 'info') => {
    const newLog: MockLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      apiName,
      args,
      level,
    };
    setLogs((prev: MockLog[]) => [newLog, ...prev].slice(0, 50));
  };

  const clearLogs = () => setLogs([]);

  const setMainButton = (text: string, visible: boolean, onClick: (() => void) | null) => {
    setMainBtnState({ text, visible, onClick });
  };

  const setBackButton = (visible: boolean, onClick: (() => void) | null) => {
    setBackBtnState({ visible, onClick });
  };

  const triggerHaptic = (type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 200);
  };

  const showNativeAlert = (msg: string) => {
    setSimulationAlert(msg);
  };

  return (
    <TelegramContext.Provider
      value={{
        theme,
        setTheme,
        tgUser,
        logs,
        addLog,
        clearLogs,
        mainButton,
        setMainButton,
        backButton,
        setBackButton,
        triggerHaptic,
        isShaking,
        activePlatform,
        setActivePlatform,
        simulationAlert,
        showNativeAlert,
      }}
    >
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="flex flex-col items-center max-w-sm w-full">
          <motion.div
            animate={isShaking ? { x: [-8, 8, -8, 8, 0] } : {}}
            transition={{ duration: 0.18 }}
            className="w-full bg-slate-900 rounded-[44px] p-3.5 shadow-2xl border-4 border-slate-800 flex flex-col relative aspect-[9/18.5] max-w-[365px] overflow-hidden"
            style={{ backgroundColor: THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].bg_color }}
          >
            <style>{`
              :root {
                --tg-bg: ${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].bg_color};
                --tg-text: ${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].text_color};
                --tg-hint: ${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].hint_color};
                --tg-link: ${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].link_color};
                --tg-btn: ${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].button_color};
                --tg-btn-txt: ${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].button_text_color};
                --tg-sec-bg: ${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].secondary_bg_color};
              }
              .tma-canvas {
                background-color: var(--tg-bg);
                color: var(--tg-text);
              }
              .tma-text-hint {
                color: var(--tg-hint);
              }
            `}</style>

            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-4.5 bg-slate-950 rounded-full z-50 flex items-center justify-around px-4">
              <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
              <div className="w-8 h-1 rounded-full bg-slate-900"></div>
            </div>

            <div className="pt-2.5 px-6 flex items-center justify-between text-[11px] font-semibold z-40 mb-3" style={{ color: THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].text_color, opacity: 0.8 }}>
              <span>9:41</span>
              <div className="flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5" />
                <span className="text-[10px]">5G</span>
              </div>
            </div>

            <div className="py-2.5 px-4 flex items-center justify-between border-b mb-3" style={{ borderColor: `${THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].hint_color}22`, backgroundColor: THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].secondary_bg_color }}>
              <div>
                <h2 className="text-xs font-black truncate tracking-tight" style={{ color: THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].text_color }}>A2SV Mini App Hub</h2>
                <p className="text-[9px]" style={{ color: THEME_STYLES[theme as 'light' | 'dark' | 'sepia' | 'cyberpunk'].hint_color }}>bot status: connected</p>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 relative tma-canvas flex flex-col justify-between">
              <div>{children}</div>

              <AnimatePresence>
                {simulationAlert && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
                  >
                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl w-full max-w-[270px] shadow-2xl text-center">
                      <CheckCircle className="w-9 h-9 text-emerald-400 mx-auto mb-2.5" />
                      <h4 className="text-xs font-bold text-white mb-1.5">System Message</h4>
                      <p className="text-[11px] text-slate-300 leading-relaxed mb-4">{simulationAlert}</p>
                      <button
                        onClick={() => setSimulationAlert(null)}
                        className="w-full bg-blue-600 text-white text-xs font-bold py-2 rounded-xl"
                      >
                        OK
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </TelegramContext.Provider>
  );
};
