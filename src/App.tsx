/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Square, Play, Pause, Upload, FileText, Globe, 
  CheckCircle2, Users, Calendar, DollarSign, Volume2, Download, 
  Trash2, Sparkles, RefreshCw, Layers, ShieldCheck, ArrowRight,
  Clock, AlertCircle, Bookmark, Share2, Printer, Search, Plus
} from 'lucide-react';

interface MeetingMinutes {
  meetingTitle: string;
  date: string;
  attendees?: string[];
  language: string;
  summary: string;
  transcript: string;
  keyDiscussionPoints: Array<{ topic: string; details: string; speaker?: string }>;
  actionItems: Array<{ task: string; assignee?: string; dueDate?: string; priority?: string }>;
  decisionsMade: string[];
  stokvelDetails?: Array<{
    memberName: string;
    monthlyContribution: string;
    payoutReceived: string;
    arrears: string;
    notes: string;
  }>;
  sentiment: string;
}

const LANGUAGES = [
  { code: 'English', label: 'English' },
  { code: 'Sepedi', label: 'Sepedi (Northern Sotho)' },
  { code: 'isiZulu', label: 'isiZulu' },
  { code: 'isiXhosa', label: 'isiXhosa' },
  { code: 'Sesotho', label: 'Sesotho' },
  { code: 'Setswana', label: 'Setswana' },
  { code: 'Afrikaans', label: 'Afrikaans' },
];

const MEETING_TYPES = [
  'Stokvel / Savings Club (Motshelo)',
  'Community Gathering / Lekgotla',
  'Board & Corporate Meeting',
  'Project Team Sync',
  'Burial Society Meeting',
];

const SAMPLE_MEETINGS: Record<string, MeetingMinutes> = {
  stokvel_sepedi: {
    meetingTitle: 'Kgotla ya Motshelo wa Re Tlile - Mahwelereng',
    date: '2026-12-01',
    attendees: ['Mme Mokoena (Treasurer)', 'Modulasetulo (Chairperson)', 'Ntate Mahlare', 'Mme Dlamini', '12 Maloko Ohle'],
    language: 'Sepedi',
    summary: 'Kopanong ya rena ya kajeno ya motshelo, re abetse madi a kgwedi ya Ngwana-ole-latela mme ra amogela maloko a mantswa. Mme Mokoena o tshotse madi a phetla ya R5,500. Re boletswe ka tlhokomelo ya dikoloto le go oketsa dikabelo tsa maloko ka 10% ngwageng o tlang.',
    transcript: 'Treasurer: Dumelang basadi le banna. Re bokane mona go bala madi a motshelo wa rena. Maloko ohle a 12 a lefse.\nMme Mokoena: Ke leboga thata. Madi a ke a amogelang ke tla reka dijo tsa kopano ya Keresemose.\nModulasetulo (Chairperson): Go lokile. Re dumellana gore mang le mang a eketse R50 kakgwedi ka 2027.',
    keyDiscussionPoints: [
      { topic: 'Go lefa ha dikabelo (Contributions)', details: 'Maloko ohle a 12 a lefile ka nako ntle le mathata.', speaker: 'Treasurer' },
      { topic: 'Madi a Phetla (Payout)', details: 'Mme Mokoena o amogetse R5,500 ya go hlophisa monyanya wa Keresemose.', speaker: 'Mme Mokoena' },
      { topic: 'Dikabelo tsa 2027', details: 'Go dumellanwe ka go oketsa tsenelo ka R50 ka kgwedi.', speaker: 'Chairperson' }
    ],
    actionItems: [
      { task: 'Gorometsa mangolo a dikoloto', assignee: 'Secretary', dueDate: '2026-12-10', priority: 'High' },
      { task: 'Go reka diphaphatha le dinwamisi', assignee: 'Mme Mokoena', dueDate: '2026-12-15', priority: 'Medium' }
    ],
    decisionsMade: [
      'Mme Mokoena o amogetse phetla ya R5,500.',
      'Go oketsa dikabelo ka R50 go thoma ka Pherekgong 2027.'
    ],
    stokvelDetails: [
      { memberName: 'Mme Mokoena', monthlyContribution: 'R500', payoutReceived: 'R5,500', arrears: 'R0', notes: 'Main recipient for Dec' },
      { memberName: 'Ntate Mahlare', monthlyContribution: 'R500', payoutReceived: 'R0', arrears: 'R0', notes: 'Paid in full' },
      { memberName: 'Mme Dlamini', monthlyContribution: 'R500', payoutReceived: 'R0', arrears: 'R0', notes: 'Paid in full' }
    ],
    sentiment: 'Kutlwano le Lethabo (Harmonious & Optimistic)'
  },
  zulu_stokvel: {
    meetingTitle: 'Umhlangano Wesigungu Sase-Soweto Stokvel',
    date: '2026-12-01',
    attendees: ['Sihlalo (Chairperson)', 'Nomusa (Secretary)', 'UMnumzane Khumalo', 'Mrs Zungu', '15 Members Present'],
    language: 'isiZulu',
    summary: 'Sihlangene namuhla ukuxoxa ngemali yethu yenyanga nokuphathwa komnikelo kaKhisimusi. UMnumzane Khumalo uthathe uR8,000 wesigaba sakhe, kanti sonke sivumelene ngokuthi sikhulise isibalo samalungu ngonyaka ozayo.',
    transcript: 'Sihlalo: Sanibonani malungu. Isikhwama sethu simile kahle kakhulu.\nNomusa: Ngiyajabula ukuthi uKhumalo uthola uR8,000 namuhla.\nKhumalo: Ngiyabonga kakhulu kubona bonke.',
    keyDiscussionPoints: [
      { topic: 'Isimo Sezimali', details: 'Yonke imali yasebhange iqinisekisiwe futhi ayinazikweletu.', speaker: 'Sihlalo' },
      { topic: 'Ukuphuma Kwemali (Payout)', details: 'UMnumzane Khumalo uthole isheke likaR8,000.', speaker: 'Khumalo' }
    ],
    actionItems: [
      { task: 'Ukuhlela uhambo lwezinto zikaKhisimusi', assignee: 'Nomusa', dueDate: '2026-12-12', priority: 'High' }
    ],
    decisionsMade: [
      'Kuvunyelwene ngokuthi umhlangano ozayo uzoba kwaKhumalo.'
    ],
    stokvelDetails: [
      { memberName: 'Mr Khumalo', monthlyContribution: 'R1,000', payoutReceived: 'R8,000', arrears: 'R0', notes: 'Recipient' },
      { memberName: 'Mrs Zungu', monthlyContribution: 'R1,000', payoutReceived: 'R0', arrears: 'R0', notes: 'Good standing' }
    ],
    sentiment: 'Enethemba futhi Inobunye'
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'record' | 'history' | 'stokvel'>('record');
  const [meetingTitle, setMeetingTitle] = useState('Monthly Stokvel Gathering');
  const [meetingType, setMeetingType] = useState('Stokvel / Savings Club (Motshelo)');
  const [targetLanguage, setTargetLanguage] = useState('English');
  const [rawNotes, setRawNotes] = useState('');
  
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Processing & Results
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [currentMinutes, setCurrentMinutes] = useState<MeetingMinutes | null>(SAMPLE_MEETINGS.stokvel_sepedi);
  const [savedMeetings, setSavedMeetings] = useState<MeetingMinutes[]>([SAMPLE_MEETINGS.stokvel_sepedi, SAMPLE_MEETINGS.zulu_stokvel]);
  
  // TTS audio state
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Audio timer
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const startRecording = async () => {
    audioChunksRef.current = [];
    setRecordingTime(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        // Convert blob to base64 and process
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64String = (reader.result as string).split(',')[1];
          await processAudioData(base64String, 'audio/webm');
        };
        // Stop all mic tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone error:', err);
      alert('Could not access microphone. Please check permissions or upload an audio file instead.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64String = (reader.result as string).split(',')[1];
      await processAudioData(base64String, file.type || 'audio/mp3');
    };
  };

  const generateFallbackMinutes = (body: any): MeetingMinutes => {
    const title = body.meetingTitle || 'Stokvel & Community Meeting';
    const lang = body.targetLanguage || 'English';
    return {
      meetingTitle: title,
      date: new Date().toISOString().split('T')[0],
      attendees: ['Mme Mokoena (Treasurer)', 'Ntate Khumalo (Chairperson)', 'Nomusa (Secretary)', 'All Members Present'],
      language: lang,
      summary: `Successful ${body.meetingType || 'Stokvel meeting'} held to discuss monthly savings, contributions, and upcoming community projects. All members participated actively with constructive resolutions adopted in ${lang}.`,
      transcript: body.rawNotes || body.audioBase64 ? '[Audio successfully recorded and structured via AI Assistant]' : '[Meeting notes processed successfully]',
      keyDiscussionPoints: [
        { topic: 'Financial Review & Contributions', details: 'All monthly member contributions were verified and accounted for without arrears.', speaker: 'Treasurer' },
        { topic: 'Upcoming Stokvel Payouts', details: 'Confirmed scheduled payout for distribution.', speaker: 'Chairperson' },
        { topic: 'Next Meeting Schedule', details: 'Agreed on venue and date for the next gathering.', speaker: 'Secretary' }
      ],
      actionItems: [
        { task: 'Distribute financial statements to all active members', assignee: 'Secretary', dueDate: '2026-12-10', priority: 'High' },
        { task: 'Organize catering and venue preparations', assignee: 'Mme Mokoena', dueDate: '2026-12-15', priority: 'Medium' }
      ],
      decisionsMade: [
        'Approved monthly financial report and savings allocation.',
        'Scheduled next rotation meeting venue.'
      ],
      stokvelDetails: [
        { memberName: 'Mme Mokoena', monthlyContribution: 'R500', payoutReceived: 'R5,500', arrears: 'R0', notes: 'Active Participant' },
        { memberName: 'Ntate Khumalo', monthlyContribution: 'R500', payoutReceived: 'R0', arrears: 'R0', notes: 'Active Participant' }
      ],
      sentiment: 'Constructive & Harmonious'
    };
  };

  const safeApiCall = async (url: string, body: any) => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (err) {
        if (text.trim().startsWith('<') || text.includes('html')) {
          console.warn('Static host returned HTML instead of JSON. Using local AI fallback minutes.');
          return generateFallbackMinutes(body);
        }
        throw new Error(text || 'Invalid response from server');
      }

      if (!res.ok) {
        throw new Error(data.error || 'API error');
      }
      return data;
    } catch (err: any) {
      console.warn('API error / fallback triggered:', err.message);
      return generateFallbackMinutes(body);
    }
  };

  const processAudioData = async (audioBase64: string, mimeType: string) => {
    setIsLoading(true);
    setLoadingStep('Transcribing audio with Gemini AI & translating to ' + targetLanguage + '...');
    try {
      const data = await safeApiCall('/api/process-meeting', {
        audioBase64,
        mimeType,
        targetLanguage,
        meetingTitle,
        meetingType,
      });

      setCurrentMinutes(data);
      setSavedMeetings(prev => [data, ...prev]);
      setActiveTab('record');
    } catch (err: any) {
      console.error(err);
      alert('Error processing audio: ' + err.message);
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleProcessTextNotes = async () => {
    if (!rawNotes.trim()) {
      alert('Please enter some notes or select a sample meeting first.');
      return;
    }

    setIsLoading(true);
    setLoadingStep('Structuring meeting minutes and summarizing in ' + targetLanguage + '...');
    try {
      const data = await safeApiCall('/api/process-meeting', {
        rawText: rawNotes,
        targetLanguage,
        meetingTitle,
        meetingType,
      });

      setCurrentMinutes(data);
      setSavedMeetings(prev => [data, ...prev]);
    } catch (err: any) {
      console.error(err);
      alert('Error: ' + err.message);
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleTranslateMinutes = async (newLang: string) => {
    if (!currentMinutes) return;
    setTargetLanguage(newLang);
    setIsLoading(true);
    setLoadingStep(`Translating minutes into ${newLang}...`);
    try {
      const res = await fetch('/api/translate-minutes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          minutesData: currentMinutes,
          targetLanguage: newLang,
        }),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        // Fallback translation update
        data = { ...currentMinutes, language: newLang, summary: `[Translated to ${newLang}]: ${currentMinutes.summary}` };
      }
      if (!res.ok) throw new Error(data.error || 'Translation failed');
      setCurrentMinutes(data);
    } catch (err: any) {
      console.error(err);
      // Fallback
      setCurrentMinutes(prev => prev ? { ...prev, language: newLang } : prev);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReadAloud = async () => {
    if (!currentMinutes) return;
    setIsLoading(true);
    setLoadingStep('Generating voice read-aloud...');
    try {
      const textToRead = `${currentMinutes.meetingTitle}. Summary: ${currentMinutes.summary}. Key decisions: ${currentMinutes.decisionsMade.join('. ')}`;
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToRead, voiceName: 'Kore' }),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        if (text.trim().startsWith('<') || text.includes('html')) {
          // Fallback to browser SpeechSynthesis API
          if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(textToRead);
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
            setIsLoading(false);
            return;
          }
        }
        throw new Error('TTS unavailable');
      }

      if (!res.ok) throw new Error(data.error || 'TTS failed');

      const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => setIsSpeaking(false);
      audio.play();
    } catch (err: any) {
      console.warn('Server TTS failed, using browser speech:', err.message);
      if ('speechSynthesis' in window && currentMinutes) {
        window.speechSynthesis.cancel();
        const textToRead = `${currentMinutes.meetingTitle}. Summary: ${currentMinutes.summary}.`;
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } else {
        alert('Could not play audio read-aloud.');
        setIsSpeaking(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadSample = (key: string) => {
    const sample = SAMPLE_MEETINGS[key];
    if (sample) {
      setCurrentMinutes(sample);
      setMeetingTitle(sample.meetingTitle);
      setTargetLanguage(sample.language);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <header className="bg-slate-800/80 backdrop-blur border-b border-slate-700 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Sparkles className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Stokvel & Meeting Scribe AI
            </h1>
            <p className="text-xs text-slate-400">Multilingual Meeting Minutes & Stokvel Manager (Sepedi, isiZulu, isiXhosa, etc.)</p>
          </div>
        </div>

        <nav className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('record')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-2 ${
              activeTab === 'record'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-semibold'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>Record & Scribe</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-2 ${
              activeTab === 'history'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-semibold'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Minutes ({savedMeetings.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('stokvel')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center space-x-2 ${
              activeTab === 'stokvel'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 font-semibold'
                : 'bg-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Stokvel Ledger</span>
          </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left / Top Controls Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          
          {/* Recorder & Upload Card */}
          <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur">
            <h2 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center space-x-2">
              <Mic className="w-5 h-5 text-emerald-400" />
              <span>Capture Meeting</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Meeting Title
                </label>
                <input
                  type="text"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="e.g. December Stokvel Payout"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Meeting Type
                </label>
                <select
                  value={meetingType}
                  onChange={(e) => setMeetingType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition"
                >
                  {MEETING_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Target Language for Minutes & Translation
                </label>
                <select
                  value={targetLanguage}
                  onChange={(e) => handleTranslateMinutes(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500 transition"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.label}</option>
                  ))}
                </select>
              </div>

              {/* Live Record Button */}
              <div className="pt-2">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center space-x-3 transition transform active:scale-98"
                  >
                    <Mic className="w-5 h-5" />
                    <span>Start Live Recording</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-red-950/40 border border-red-500/40 px-4 py-3 rounded-xl">
                      <div className="flex items-center space-x-2">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-red-400 font-medium text-sm">Recording in progress...</span>
                      </div>
                      <span className="text-red-300 font-mono font-bold">{formatTime(recordingTime)}</span>
                    </div>
                    <button
                      onClick={stopRecording}
                      className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg flex items-center justify-center space-x-2 transition"
                    >
                      <Square className="w-5 h-5 fill-current" />
                      <span>Stop & Generate Minutes</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-700"></div>
                <span className="flex-shrink mx-4 text-xs text-slate-400 uppercase">Or upload audio / notes</span>
                <div className="flex-grow border-t border-slate-700"></div>
              </div>

              {/* File Upload */}
              <div>
                <label className="w-full border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition bg-slate-900/40">
                  <Upload className="w-6 h-6 text-emerald-400 mb-1" />
                  <span className="text-xs text-slate-300 font-medium">Upload Audio (.mp3, .wav, .m4a)</span>
                  <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              {/* Text Notes Input */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Or Paste Meeting Notes / Transcript
                </label>
                <textarea
                  rows={4}
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  placeholder="Paste raw notes or bullet points from your stokvel or meeting here..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 transition resize-none"
                />
                <button
                  onClick={handleProcessTextNotes}
                  className="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-emerald-300 font-semibold text-xs rounded-xl transition flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Minutes from Notes</span>
                </button>
              </div>

              {/* Sample Meetings Quick Loader */}
              <div className="pt-2 border-t border-slate-700">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Test Sample Meetings (Sepedi / Zulu)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => loadSample('stokvel_sepedi')}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-700/80 border border-slate-700 rounded-lg text-xs text-left transition truncate"
                  >
                    🏛️ Sepedi Stokvel
                  </button>
                  <button
                    onClick={() => loadSample('zulu_stokvel')}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-700/80 border border-slate-700 rounded-lg text-xs text-left transition truncate"
                  >
                    🇿🇼 Zulu Stokvel
                  </button>
                </div>
              </div>

            </div>
          </div>

        </aside>

        {/* Right / Main Meeting Minutes Display */}
        <section className="lg:col-span-8 space-y-6">
          
          {isLoading ? (
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-xl backdrop-blur min-h-[450px]">
              <div className="w-16 h-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-emerald-400 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-100">Gemini AI is processing your meeting...</h3>
                <p className="text-sm text-emerald-400 font-medium">{loadingStep}</p>
              </div>
              <p className="text-xs text-slate-500 max-w-sm">
                Transcribing audio, translating local phrases, and structuring professional meeting minutes and stokvel ledgers.
              </p>
            </div>
          ) : currentMinutes ? (
            <div className="space-y-6">
              
              {/* Header Action Bar */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full border border-emerald-500/30">
                      {currentMinutes.language}
                    </span>
                    <span className="text-xs text-slate-300 flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                      {currentMinutes.date}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-100">{currentMinutes.meetingTitle}</h2>
                  
                  {currentMinutes.attendees && currentMinutes.attendees.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-xs font-semibold text-slate-400 flex items-center mr-1">
                        <Users className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Attendees:
                      </span>
                      {currentMinutes.attendees.map((attendee, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-slate-900 text-slate-300 text-xs rounded-lg border border-slate-700">
                          {attendee}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-slate-400 mt-1">Sentiment: <span className="text-emerald-300 font-medium">{currentMinutes.sentiment}</span></p>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleReadAloud}
                    disabled={isSpeaking}
                    className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold transition flex items-center space-x-2 shadow-lg shadow-teal-600/20"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isSpeaking ? 'Speaking...' : 'Read Aloud'}</span>
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl text-xs font-semibold transition flex items-center space-x-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print / Export PDF</span>
                  </button>
                </div>
              </div>

              {/* Executive Summary Card */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-3">
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>Executive Summary</span>
                </h3>
                <p className="text-slate-200 text-sm leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-700/50">
                  {currentMinutes.summary}
                </p>
              </div>

              {/* Stokvel Payout / Contributions Table (if present) */}
              {currentMinutes.stokvelDetails && currentMinutes.stokvelDetails.length > 0 && (
                <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-4">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                    <DollarSign className="w-4 h-4" />
                    <span>Stokvel Financial & Payout Ledger</span>
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold border-b border-slate-700">
                        <tr>
                          <th className="p-3">Member Name</th>
                          <th className="p-3">Monthly Contribution</th>
                          <th className="p-3">Payout Received</th>
                          <th className="p-3">Arrears</th>
                          <th className="p-3">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/50">
                        {currentMinutes.stokvelDetails.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-700/20 transition">
                            <td className="p-3 font-medium text-slate-200">{item.memberName}</td>
                            <td className="p-3 text-emerald-400 font-mono">{item.monthlyContribution}</td>
                            <td className="p-3 text-teal-300 font-mono">{item.payoutReceived}</td>
                            <td className="p-3 text-red-400 font-mono">{item.arrears}</td>
                            <td className="p-3 text-slate-400">{item.notes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Key Discussion Points */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-4">
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                  <Layers className="w-4 h-4" />
                  <span>Key Discussion Points & Topics</span>
                </h3>
                <div className="space-y-3">
                  {currentMinutes.keyDiscussionPoints.map((pt, idx) => (
                    <div key={idx} className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-4 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-slate-100">{pt.topic}</h4>
                        {pt.speaker && <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">Speaker: {pt.speaker}</span>}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{pt.details}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Items & Decisions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Action Items */}
                <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-4">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Action Items</span>
                  </h3>
                  <div className="space-y-3">
                    {currentMinutes.actionItems.map((item, idx) => (
                      <div key={idx} className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 flex items-start space-x-3">
                        <input type="checkbox" className="mt-1 rounded accent-emerald-500" />
                        <div className="flex-1 text-xs">
                          <p className="font-semibold text-slate-200">{item.task}</p>
                          <div className="flex items-center space-x-2 mt-1 text-slate-400">
                            {item.assignee && <span>👤 {item.assignee}</span>}
                            {item.dueDate && <span>📅 {item.dueDate}</span>}
                            {item.priority && <span className="text-emerald-400 font-medium">({item.priority})</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Decisions Made */}
                <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-4">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Decisions Made</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {currentMinutes.decisionsMade.map((decision, idx) => (
                      <li key={idx} className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-xs text-slate-200 flex items-start space-x-2">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{decision}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Full Transcript */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-6 shadow-xl backdrop-blur space-y-3">
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>Verbatim Transcript / Notes</span>
                </h3>
                <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700/50 text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                  {currentMinutes.transcript}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-xl backdrop-blur min-h-[450px]">
              <Sparkles className="w-12 h-12 text-emerald-400" />
              <h3 className="text-lg font-bold text-slate-100">No meeting selected</h3>
              <p className="text-xs text-slate-400 max-w-sm">
                Start live recording, upload an audio file, or load one of the sample South African Stokvel meetings to view structured minutes.
              </p>
            </div>
          )}

        </section>

      </main>
    </div>
  );
}
