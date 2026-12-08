import React, { createContext, useContext, useState, useRef, useCallback } from "react";

const SpeechContext = createContext(null);
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";

export const SpeechProvider = ({ children }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [speechError, setSpeechError] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerIntervalRef = useRef(null);

  // Web Speech API fallback ref
  const webSpeechRef = useRef(null);

  /**
   * Transcribe recorded audio blob using Groq Whisper API
   */
  const transcribeAudioWithGroq = async (audioBlob) => {
    if (!GROQ_API_KEY) {
      throw new Error("VITE_GROQ_API_KEY is not configured in frontend/.env.");
    }
    setIsTranscribing(true);
    setSpeechError(null);

    try {
      const formData = new FormData();
      // Most browsers output webm audio
      const file = new File([audioBlob], "interview_voice.webm", {
        type: audioBlob.type || "audio/webm",
      });
      formData.append("file", file);
      formData.append("model", "whisper-large-v3-turbo");
      formData.append("response_format", "json");

      const response = await fetch(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${GROQ_API_KEY}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(
          errJson.error?.message || `Groq Whisper returned HTTP ${response.status}`
        );
      }

      const data = await response.json();
      return (data.text || "").trim();
    } catch (err) {
      console.warn("Groq Whisper transcription failed:", err.message);
      throw err;
    } finally {
      setIsTranscribing(false);
    }
  };

  /**
   * Start recording audio with microphone
   */
  const startRecording = useCallback(
    async (onTranscribedCallback) => {
      setSpeechError(null);
      setRecordingSeconds(0);
      audioChunksRef.current = [];

      // Check for MediaRecorder support
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        // Fallback to Web Speech Recognition
        const SpeechRec =
          window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
          setSpeechError(
            "Microphone audio recording is not supported in this browser. Please use Chrome, Edge, or Safari."
          );
          return;
        }

        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = false;
          rec.lang = "en-US";

          rec.onresult = (event) => {
            let finalStr = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
              if (event.results[i].isFinal) {
                finalStr += event.results[i][0].transcript + " ";
              }
            }
            if (finalStr.trim() && onTranscribedCallback) {
              onTranscribedCallback(finalStr.trim());
            }
          };

          rec.onerror = (e) => {
            console.warn("WebSpeech error:", e.error);
            setSpeechError(`Voice Error: ${e.error}`);
            setIsRecording(false);
          };

          rec.onend = () => {
            setIsRecording(false);
          };

          rec.start();
          webSpeechRef.current = rec;
          setIsRecording(true);
          return;
        } catch (e) {
          setSpeechError(`Failed to start speech recognition: ${e.message}`);
          return;
        }
      }

      // High-accuracy MediaRecorder + Groq Whisper
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          // Stop all audio tracks to release microphone hardware
          stream.getTracks().forEach((track) => track.stop());

          if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
          }

          const audioBlob = new Blob(audioChunksRef.current, {
            type: mediaRecorder.mimeType || "audio/webm",
          });

          if (audioBlob.size > 1000) {
            try {
              const text = await transcribeAudioWithGroq(audioBlob);
              if (text && onTranscribedCallback) {
                onTranscribedCallback(text);
              }
            } catch (err) {
              setSpeechError(`Transcription error: ${err.message}`);
            }
          }
        };

        mediaRecorder.start(250); // Slice data every 250ms
        setIsRecording(true);

        timerIntervalRef.current = setInterval(() => {
          setRecordingSeconds((prev) => prev + 1);
        }, 1000);
      } catch (err) {
        console.error("Microphone access error:", err);
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          setSpeechError(
            "Microphone permission was denied. Please allow microphone access in your browser settings (click the lock/tune icon near your URL bar)."
          );
        } else {
          setSpeechError(`Microphone error: ${err.message}`);
        }
        setIsRecording(false);
      }
    },
    []
  );

  /**
   * Stop recording audio
   */
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (webSpeechRef.current) {
      try {
        webSpeechRef.current.stop();
      } catch (e) {
        console.error(e);
      }
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    setIsRecording(false);
  }, []);

  return (
    <SpeechContext.Provider
      value={{
        isRecording,
        isTranscribing,
        recordingSeconds,
        speechError,
        setSpeechError,
        startRecording,
        stopRecording,
      }}
    >
      {children}
    </SpeechContext.Provider>
  );
};

export const useSpeech = () => {
  const context = useContext(SpeechContext);
  if (!context) {
    throw new Error("useSpeech must be used within a SpeechProvider");
  }
  return context;
};
