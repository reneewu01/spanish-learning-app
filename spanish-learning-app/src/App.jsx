import React, { useState, useEffect, useRef } from 'react';

const LESSONS = {
  beginner: [
    { id: 1, title: 'Saludos básicos', phrase: 'Hola, ¿cómo estás?' },
    { id: 2, title: 'Presentaciones', phrase: 'Me llamo Irene.' },
    { id: 3, title: 'Números', phrase: 'Tengo veinte años.' },
  ],
  intermediate: [
    { id: 1, title: 'Tiempo pasado', phrase: 'Ayer fuimos al mercado.' },
    { id: 2, title: 'Opiniones', phrase: 'Creo que la película fue interesante.' },
  ],
  advanced: [
    { id: 1, title: 'Subjuntivo', phrase: 'Ojalá que tengas un buen día.' },
    { id: 2, title: 'Debates', phrase: 'Es imprescindible considerar las consecuencias.' },
  ],
};

export default function App() {
  const [level, setLevel] = useState('beginner');
  const [lessonIndex, setLessonIndex] = useState(0);
  const [recording, setRecording] = useState(false);
  const [mediaSupported, setMediaSupported] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [lastRecordingUrl, setLastRecordingUrl] = useState(null);
  const [recognitionResult, setRecognitionResult] = useState('');
  const [score, setScore] = useState(null);
  const [rate, setRate] = useState(1);

  const speak = (text) => {
    if (!('speechSynthesis' in window)) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-ES';
    utter.rate = rate;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const getRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;
    const r = new SpeechRecognition();
    r.lang = 'es-ES';
    r.interimResults = false;
    r.maxAlternatives = 3;
    return r;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setLastRecordingUrl(url);
      };
      mr.start();
      setRecording(true);
    } catch (e) {
      alert('無法啟用麥克風，請檢查授權與 HTTPS。\nError: ' + e.message);
    }
  };

  const stopRecording = () => {
    setRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  useEffect(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setMediaSupported(true);
    }
  }, []);

  const currentLesson = LESSONS[level][lessonIndex];

  const evaluatePronunciation = (target, recognized) => {
    if (!recognized) return 0;
    const normalize = (s) =>
      s
        .toLowerCase()
        .replace(/[áàäâ]/g, 'a')
        .replace(/[éèëê]/g, 'e')
        .replace(/[íìïî]/g, 'i')
        .replace(/[óòöô]/g, 'o')
        .replace(/[úùüû]/g, 'u')
        .replace(/[^a-zñ\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    const a = normalize(target).split(' ');
    const b = normalize(recognized).split(' ');
    let matched = 0;
    a.forEach((w, i) => {
      if (b[i] === w) matched += 1;
    });
    const acc = Math.round((matched / Math.max(a.length, 1)) * 100);
    return acc;
  };

  const startRecognition = () => {
    const r = getRecognition();
    if (!r) {
      alert('您的瀏覽器不支援即時語音辨識 (SpeechRecognition)。建議使用 Chrome 或 Edge。');
      return;
    }
    setRecognitionResult('');
    r.onresult = (ev) => {
      const text = Array.from(ev.results)
        .map((r) => r[0].transcript)
        .join(' ');
      setRecognitionResult(text);
      const sc = evaluatePronunciation(currentLesson.phrase, text);
      setScore(sc);
    };
    r.onerror = (e) => console.warn('recog error', e);
    r.onend = () => console.log('recog end');
    r.start();
    setTimeout(() => {
      try {
        r.stop();
      } catch (e) {}
    }, 6000);
  };

  const onRecordAndRecognize = async () => {
    startRecording();
    startRecognition();
    setTimeout(() => stopRecording(), 4200);
  };

  const nextLesson = () => {
    setScore(null);
    setRecognitionResult('');
    setLessonIndex((i) => Math.min(i + 1, LESSONS[level].length - 1));
  };
  const prevLesson = () => {
    setScore(null);
    setRecognitionResult('');
    setLessonIndex((i) => Math.max(i - 1, 0));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white p-6">
      <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Aprende Español — 線上西班牙語學習</h1>
          <div className="flex items-center gap-3">
            <label className="text-sm">語速</label>
            <input
              type="range"
              min="0.6"
              max="1.4"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            />
            <span className="text-sm">{rate.toFixed(1)}x</span>
          </div>
        </header>

        <main className="grid md:grid-cols-3 gap-6">
          <aside className="col-span-1">
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <h2 className="font-medium">等級</h2>
                <div className="mt-2 flex flex-col gap-2">
                  {Object.keys(LESSONS).map((lv) => (
                    <button
                      key={lv}
                      className={\`text-left p-2 rounded-md \${lv === level ? 'bg-sky-100' : 'hover:bg-slate-50'}\`}
                      onClick={() => {
                        setLevel(lv);
                        setLessonIndex(0);
                        setScore(null);
                        setRecognitionResult('');
                      }}
                    >
                      <div className="font-semibold capitalize">{lv}</div>
                      <div className="text-xs text-slate-500">{LESSONS[lv].length} 課程</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-medium">課程清單</h3>
                <ol className="mt-2 space-y-2 text-sm">
                  {LESSONS[level].map((l, idx) => (
                    <li
                      key={l.id}
                      className={\`p-2 rounded-md flex items-center justify-between \${idx === lessonIndex ? 'bg-sky-50' : ''}\`}
                    >
                      <div>
                        <div className="font-medium">{l.title}</div>
                        <div className="text-xs text-slate-500">{l.phrase}</div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="text-sm px-2 py-1 rounded bg-white border hover:bg-sky-50"
                          onClick={() => setLessonIndex(idx)}
                        >
                          選擇
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </aside>

          <section className="col-span-2">
            <div className="p-6 border rounded-xl mb-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{currentLesson.title}</h2>
                  <p className="mt-2 text-2xl font-bold text-sky-700">"{currentLesson.phrase}"</p>
                  <p className="mt-2 text-sm text-slate-500">等級：{level}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button className="px-3 py-2 rounded-lg bg-sky-600 text-white" onClick={() => speak(currentLesson.phrase)}>
                    播放發音
                  </button>
                  <button
                    className="px-3 py-2 rounded-lg border hover:bg-sky-50"
                    onClick={() => {
                      setLessonIndex(0);
                      setScore(null);
                    }}
                  >
                    重設進度
                  </button>
                </div>
              </div>

              <div className="mt-4 grid md:grid-cols-3 gap-3">
                <div className="p-3 border rounded">
                  <h4 className="font-medium mb-2">練習步驟</h4>
                  <ol className="text-sm space-y-2">
                    <li>1. 按「播放發音」聽示範。</li>
                    <li>2. 按「錄音並辨識」錄下你的發音（自動停止）。</li>
                    <li>3. 查看辨識文字與分數，重複練習改善發音。</li>
                  </ol>
                </div>

                <div className="p-3 border rounded flex flex-col items-center justify-center">
                  <h4 className="font-medium mb-2">錄音 & 辨識</h4>
                  <div className="flex gap-2">
                    <button
                      className={\`px-3 py-2 rounded \${recording ? 'bg-red-500 text-white' : 'bg-white border'}\`}
                      onClick={() => (recording ? stopRecording() : onRecordAndRecognize())}
                    >
                      {recording ? '停止錄音' : '錄音並辨識'}
                    </button>
                    <button className="px-3 py-2 rounded border" onClick={() => startRecording()}>
                      只錄音
                    </button>
                  </div>

                  <div className="mt-3 text-sm text-slate-600">
                    <div>辨識結果：{recognitionResult || '尚無'}</div>
                    <div>分數：{score !== null ? `${score}%` : '尚無'}</div>
                  </div>
                </div>

                <div className="p-3 border rounded">
                  <h4 className="font-medium mb-2">回放錄音</h4>
                  {lastRecordingUrl ? <audio controls src={lastRecordingUrl} /> : <div className="text-sm text-slate-500">還沒有錄音</div>}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button className="px-3 py-2 rounded bg-sky-600 text-white" onClick={prevLesson}>
                  上一課
                </button>
                <button className="px-3 py-2 rounded bg-sky-600 text-white" onClick={nextLesson}>
                  下一課
                </button>
                <div className="ml-auto text-sm text-slate-500">課程 {lessonIndex + 1} / {LESSONS[level].length}</div>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <h3 className="font-medium">延伸練習</h3>
              <ul className="mt-2 space-y-2 text-sm">
                <li>看西語短影片並跟讀（shadowing）。</li>
                <li>錄音並比對 native 範例的韻律與停頓。</li>
                <li>嘗試變換語速與情緒朗讀同一句話。</li>
              </ul>
            </div>
          </section>
        </main>

        <footer className="mt-6 text-xs text-slate-500 text-center">
          建議在 Chrome / Edge 最新版本使用以取得最佳錄音與辨識體驗。此示範不保存用戶錄音於伺服器。若要部署為網址，將此專案打包並放在支援 HTTPS 的靜態主機 (Netlify / Vercel / Cloudflare Pages) 即可。
        </footer>
      </div>
    </div>
  );
}
