import { useEffect, useRef, useState } from "react";

const messages = {
  "not-allowed": "Permití el acceso al micrófono desde el navegador o escribí tu consulta.",
  "service-not-allowed": "El navegador bloqueó el dictado. Podés escribir tu consulta.",
  "audio-capture": "No se pudo acceder al micrófono. Comprobá que esté conectado.",
  "no-speech": "No se escuchó la consulta. Podés volver a dictarla.",
  network: "Se interrumpió la conexión con el dictado. Podés reintentar o escribir.",
};

export function usePropertyDictation() {
  const session = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [notice, setNotice] = useState("");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const supported = Boolean(Recognition) && window.isSecureContext !== false;

  useEffect(() => () => {
    const active = session.current;
    session.current = null;
    active?.abort();
  }, []);

  function start(initialText, onText, onComplete) {
    if (!supported || session.current) return;
    let spoken = "";
    let confirmedQuery = "";
    try {
      const recognition = new Recognition();
      session.current = recognition;
      recognition.lang = "es-AR";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onresult = ({ results }) => {
        if (session.current !== recognition) return;
        // Each event contains the full session, including revised interim words.
        const segments = Array.from(results);
        spoken = segments.map((result) => result[0].transcript.trim()).filter(Boolean).join(" ");
        const query = [initialText.trim(), spoken].filter(Boolean).join(" ");
        confirmedQuery = spoken && segments.every((result) => result.isFinal) ? query : "";
        onText(query);
      };
      recognition.onstart = () => {
        if (session.current === recognition) {
          setPhase((current) => current === "starting" ? "listening" : current);
        }
      };
      recognition.onerror = ({ error }) => {
        if (session.current !== recognition) return;
        session.current = null;
        setPhase("idle");
        setNotice(messages[error] || "Se interrumpió el dictado. Podés revisar el texto o volver a intentar.");
      };
      recognition.onend = () => {
        if (session.current !== recognition) return;
        session.current = null;
        setPhase("idle");
        if (confirmedQuery) {
          onComplete(confirmedQuery);
        } else {
          setNotice(spoken ? "El dictado quedó incompleto. Revisá el texto antes de buscar." : messages["no-speech"]);
        }
      };
      setNotice("");
      setPhase("starting");
      recognition.start();
    } catch {
      session.current = null;
      setPhase("idle");
      setNotice("No se pudo iniciar el dictado. Revisá los permisos del micrófono o escribí tu consulta.");
    }
  }

  function stop() {
    if (!session.current) return;
    setPhase("stopping");
    session.current.stop();
  }

  return { supported, phase, notice, start, stop, clearNotice: () => setNotice("") };
}
