import { MarkdownView, Notice, Plugin } from "obsidian";

/**
 * Minimal typings for the Web Speech API (not present in Obsidian's TS libs).
 * Named "*Like" so they never clash with lib.dom's own SpeechRecognition types.
 */
type SRResultLike = { isFinal: boolean; 0: { transcript: string } };
interface SREvent extends Event {
  resultIndex: number;
  results: { length: number; [i: number]: SRResultLike };
}
interface SRErrorEvent extends Event { error: string }
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: SRErrorEvent) => void) | null;
  onend: (() => void) | null;
}
type SRConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognition(): SRConstructor | null {
  const w = window as unknown as {
    SpeechRecognition?: SRConstructor;
    webkitSpeechRecognition?: SRConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export default class LiveDictationPlugin extends Plugin {
  private recognition: SpeechRecognitionLike | null = null;
  private listening = false;
  /** Our *intent* to listen — used to auto-restart on silent engine drops. */
  private wantListening = false;
  private ribbonEl: HTMLElement | null = null;
  private statusEl: HTMLElement | null = null;
  private lang = "en-US";

  async onload(): Promise<void> {
    this.ribbonEl = this.addRibbonIcon("mic", "Live Dictation: start / stop", () => this.toggle());

    // Safety: stop the moment the user leaves the current note/pane.
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", () => {
        if (this.listening) this.stop("Dictation stopped (switched note)");
      })
    );

    this.addCommand({
      id: "toggle-live-dictation",
      name: "Toggle Live Dictation",
      callback: () => this.toggle(),
    });
  }

  onunload(): void {
    this.teardown();
  }

  private toggle(): void {
    if (this.listening) this.stop("Dictation stopped");
    else this.start();
  }

  private start(): void {
    const SR = getSpeechRecognition();
    if (!SR) {
      new Notice("Speech Recognition isn't available in this build of Obsidian.");
      return;
    }
    if (!this.app.workspace.getActiveViewOfType(MarkdownView)) {
      new Notice("Open a Markdown note first.");
      return;
    }

    let rec: SpeechRecognitionLike;
    try {
      rec = new SR();
    } catch {
      new Notice("Could not initialise Speech Recognition.");
      return;
    }

    rec.lang = this.lang;
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e: SREvent) => {
      const editor = this.app.workspace.getActiveViewOfType(MarkdownView)?.editor;
      if (!editor) return; // note closed mid-stream — drop quietly
      let finalText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
      }
      const clean = finalText.replace(/\s+/g, " ").trim();
      if (clean) editor.replaceSelection(clean + " ");
    };

    rec.onerror = (e: SRErrorEvent) => {
      if (e.error === "no-speech" || e.error === "aborted") return; // benign
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        this.wantListening = false;
        new Notice("Microphone permission denied.");
      } else {
        new Notice(`Dictation error: ${e.error}`);
        if (e.error === "network") this.wantListening = false; // don't loop forever
      }
    };

    rec.onend = () => {
      this.listening = false;
      // The engine times out after silence; restart if we still intend to listen.
      if (this.wantListening) {
        try {
          rec.start();
          this.listening = true;
        } catch {
          this.wantListening = false;
          this.setActive(false);
        }
      } else {
        this.setActive(false);
      }
    };

    try {
      this.recognition = rec;
      this.wantListening = true;
      rec.start();
      this.listening = true;
      this.setActive(true);
      new Notice("Dictation started");
    } catch {
      this.wantListening = false;
      this.recognition = null;
      new Notice("Could not start dictation.");
    }
  }

  private stop(message: string): void {
    this.wantListening = false;
    if (this.recognition) {
      try { this.recognition.stop(); } catch { /* ignore */ }
    }
    this.listening = false;
    this.setActive(false);
    new Notice(message);
  }

  private teardown(): void {
    this.wantListening = false;
    if (this.recognition) {
      try {
        this.recognition.onend = null; // prevent auto-restart during teardown
        this.recognition.abort();
      } catch { /* ignore */ }
    }
    this.recognition = null;
    this.listening = false;
    this.setActive(false);
  }

  private setActive(active: boolean): void {
    this.ribbonEl?.toggleClass("ld-listening", active);
    if (active) {
      if (!this.statusEl) {
        this.statusEl = this.addStatusBarItem();
        this.statusEl.setText("🎙️ Listening…");
      }
    } else if (this.statusEl) {
      this.statusEl.remove();
      this.statusEl = null;
    }
  }
}
