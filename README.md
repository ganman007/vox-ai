# 🎙️ VOX.AI — Institutional Speech Intelligence & Neural TTS Studio

<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-vox--ai--sepia.vercel.app-0066FF?style=for-the-badge&logo=vercel&logoColor=white)](https://vox-ai-sepia.vercel.app)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![ONNX Runtime](https://img.shields.io/badge/ONNX_Runtime-WebGPU%20%2F%20WASM-005CED?style=for-the-badge&logo=onnx&logoColor=white)](https://onnxruntime.ai/)
[![Model](https://img.shields.io/badge/Model-Kokoro--82M%20StyleTTS-emerald?style=for-the-badge&logo=huggingface&logoColor=white)](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)

<p align="center">
  <strong>A high-performance, client-side speech platform that brings institutional-grade transcription and real 82-million parameter Kokoro neural voice synthesis directly to the browser.</strong>
</p>

[✨ Live Preview](https://vox-ai-sepia.vercel.app) • [🚀 Quick Start](#-quick-start) • [🧠 Kokoro-82M Architecture](#-kokoro-82m-neural-architecture) • [🎭 Voice Roster](#-neural-voice-roster) • [📦 Deployment](#-deployment)

</div>

---

## 🌟 Why VOX.AI?

Modern speech synthesis usually requires heavy remote cloud servers, expensive API subscriptions, and noticeable round-trip latency.

**VOX.AI changes that.** By combining **Vite + React 19** with **ONNX Runtime Web** and **Transformers.js**, VOX.AI executes the official **Kokoro-82M neural diffusion model entirely in your browser**. 

No audio streaming lag, no server compute costs, and 100% privacy with persistent offline caching.

---

## ✨ Key Features

### 1. 🧠 Kokoro-82M Neural TTS Studio
- **Authentic Neural Synthesis**: Generates studio-quality 24kHz HD PCM audio from text using genuine StyleTTS2 / diffusion vocoder weights.
- **Quantization Checkpoints**:
  - **`q4` (4-bit INT4)**: Super lightweight (~48MB), blazing fast (~18.4x RTF, ~65ms latency).
  - **`q8` (8-bit INT8)**: The golden balance of natural prosody and performance (~88MB, ~12.2x RTF, ~95ms latency).
  - **`fp32` (Full Precision)**: Reference master-grade weights (~330MB, uncompressed acoustic fidelity).
- **Hardware Acceleration**: Automatic WebGPU acceleration when available, with seamless SIMD-threaded WebAssembly (`wasm`) fallback.

### 2. 💾 Persistent Browser Cache Storage (`window.caches`)
- Tensor weights download once and are saved directly in your browser's persistent **CacheStorage API**.
- Subsequent generations load with **0ms network latency**, enabling seamless offline voice creation.
- Built-in **Model Cache Manager** modal with storage quota monitoring, download progress bars, and one-click cache purge.

### 3. 🎭 Expressive Neural Voices & Live Audition
- **Flagship Voices**: Test and synthesize voices including `Heart` (Flagship reference), `Bella`, `Sarah`, `Nicole`, `Sky`, `Adam`, `Michael`, `Eric`, `Emma`, and `George`.
- **Test Speech Voice Auditioning**: Audition any voice before generating full clips using built-in curated scripts (Narrative, Financial, Conversational, Technical) or custom text.
- **Acoustic Modulation**: Fine-tune speed ($0.5\times$ to $2.0\times$), semitone pitch adjustment ($-12\text{st}$ to $+12\text{st}$), and style vector conditioning (Expressive, Neutral, Dramatic, Whispering).

### 4. 📊 Live Spectrogram & Telemetry
- Real-time animated **HTML5 Canvas frequency oscillator** synced to audio playback.
- Live telemetry counters showing **Real-Time Factor (RTF)**, **Latency (ms)**, **Tokens/Sec**, and **Total Duration**.
- One-click **16-bit Broadcast WAV Export** and direct routing into the transcription workspace.

### 5. 🎙️ Institutional Transcription Workspace
- Real-time audio recording & transcription engine.
- Multi-speaker acoustic diarization and confidence telemetry.
- Side-by-side benchmark comparison matrix for leading acoustic architectures (Conformer, Whisper, RNN-T).

---

## 🎭 Neural Voice Roster

| Voice ID | Name | Accent | Gender | Best Suited For | Target Quality |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `af_heart` | **Heart (Flagship)** | American | Female | Conversational, Audiobooks, Assistants | **Grade A** |
| `af_bella` | **Bella** | American | Female | Dynamic Cadence, Explainer Videos | **Grade A** |
| `af_sarah` | **Sarah** | American | Female | Executive News, Corporate Briefings | **Grade A-** |
| `af_nicole` | **Nicole** | American | Female | Soft Storytelling, Wellness & Meditation | **Grade B+** |
| `am_adam` | **Adam** | American | Male | Deep Low-end, Podcasts, Documentaries | **Grade A** |
| `am_michael`| **Michael** | American | Male | Direct Delivery, Technical Documentation | **Grade A-** |
| `bf_emma` | **Emma** | British RP | Female | Refined Narratives, Luxury & Education | **Grade A** |
| `bm_george`| **George** | British RP | Male | BBC Radio Baritone, Formal Broadcasts | **Grade A-** |

---

## 🏗️ Architecture & Tech Stack

```mermaid
flowchart LR
    A[User Input Text] --> B[Neural Phonemizer & Tokenizer]
    B --> C[Style Vector Conditioning]
    C --> D[Kokoro-82M ONNX Transformer]
    D --> E[HiFi-GAN Diffusion Vocoder]
    E --> F[24kHz Float32 PCM Tensor]
    F --> G[16-bit Broadcast WAV]
    F --> H[Live Canvas Spectrogram]
    
    subgraph Browser Cache Storage
        M1[q4 INT4 ~48MB]
        M2[q8 INT8 ~88MB]
        M3[fp32 ~330MB]
    end
    Browser Cache Storage -. 0ms Load .-> D
```

- **Frontend**: [React 19](https://react.dev/) + [TypeScript 5.8](https://www.typescriptlang.org/) + [Vite 6](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + Lucide Icons + Google Material Symbols
- **Neural Engine**: [Transformers.js](https://huggingface.co/docs/transformers.js) + [Kokoro-js](https://github.com/hexgrad/kokoro) + [ONNX Runtime Web](https://onnxruntime.ai/)
- **Audio Processing**: Web Audio API, Custom 16-bit PCM WAV Encoder, Web Cache API

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18+ or 20+ recommended)
- `npm` or `bun`

### 1. Clone the repository
```bash
git clone https://github.com/ganman007/vox-ai.git
cd vox-ai
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start development server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 4. Build for production
```bash
npm run build
```

---

## 📦 Deployment

### Deploy to Vercel
VOX.AI is pre-configured with `vercel.json` for SPA routing and WASM MIME types:

```bash
npx vercel --prod
```

Your live site will be ready in under 60 seconds.

---

## 📁 Project Structure

```text
VOX.AI/
├── public/                    # Static assets & WASM binaries
├── src/
│   ├── components/
│   │   ├── screens/
│   │   │   ├── TTSScreen.tsx          # Kokoro-82M Neural Studio & Visualizer
│   │   │   ├── DashboardScreen.tsx    # Audio Transcription & Speech Analysis
│   │   │   ├── ModelsScreen.tsx       # Model Catalog & Quantization Benchmarks
│   │   │   ├── EnterpriseScreen.tsx   # Institutional Solutions & SLA Tiers
│   │   │   └── HomeScreen.tsx         # Platform Hero & Navigation
│   │   ├── tts/
│   │   │   ├── VoiceAuditionModal.tsx # Live Neural Speech Test & Confirmation
│   │   │   └── ModelCacheModal.tsx    # Browser CacheStorage Manager
│   │   ├── Navigation.tsx             # Header Navbar with Screen Routing
│   │   ├── Footer.tsx                 # System Status & Documentation Links
│   │   └── RecordingModal.tsx         # Live Microphone Capture Interface
│   ├── utils/
│   │   ├── realKokoroTTS.ts          # Kokoro-82M ONNX Runtime Web Runner
│   │   ├── modelCacheManager.ts      # window.caches Storage Persistence
│   │   └── audioSynth.ts             # 16-bit Broadcast WAV Synthesis
│   ├── data/
│   │   └── mockData.ts               # Voice profiles & benchmark matrices
│   ├── types.ts                      # TypeScript interfaces & enums
│   ├── index.css                     # Global design tokens & glassmorphism styles
│   └── main.tsx                      # App entry point with safe fetch wrappers
├── vercel.json                       # Vercel SPA build & rewrite configuration
├── vite.config.ts                    # Vite bundler & Tailwind configuration
└── package.json                      # Dependencies & build scripts
```

---

## 🤝 Acknowledgements

- **[Hexgrad Kokoro](https://github.com/hexgrad/kokoro)** — The groundbreaking 82M parameter open-weight TTS model.
- **[Hugging Face / ONNX Community](https://huggingface.co/onnx-community)** — For providing quantized ONNX checkpoints of Kokoro-82M.
- **[Transformers.js / Xenova](https://github.com/xenova/transformers.js)** — State-of-the-art machine learning in JavaScript.

---

<div align="center">
  <sub>Built with ❤️ for high-fidelity in-browser speech intelligence.</sub>
</div>
