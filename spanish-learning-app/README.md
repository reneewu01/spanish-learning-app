# Spanish Learning App (Vite + React + Tailwind)

這是一個可部署的前端專案範例，包含發音練習、錄音、及簡單分級課程。

## 本地開發
1. 安裝 Node.js (建議 v18+)
2. 在專案目錄執行：
   ```bash
   npm install
   npm run dev
   ```
3. 開啟瀏覽器看 http://localhost:5173

## 部署到 Vercel（得到「點擊進入主頁」的公開連結）
1. 建立 GitHub repository 並把專案推上去：
   ```bash
   git init
   git add .
   git commit -m "初始專案"
   git branch -M main
   # 在 GitHub 建立新 repo 並推上去 (替換 <URL>)
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
2. 到 https://vercel.com，登入後選「Import Git Repository」，選擇剛剛的 repo，預設即可部署。
3. 部署完成後 Vercel 會給你一個公開網址，點擊即可進入主頁開始學習。

## 注意
- 本範例使用瀏覽器 Web Speech API（SpeechSynthesis / SpeechRecognition）與 MediaRecorder。建議使用 Chrome / Edge 且透過 HTTPS（Vercel 自動支援）。
- 若要將錄音傳到後端或做更精準的語音比對，可接第三方語音 API（Google / Azure / AssemblyAI 等）。

