import { useEffect, useRef, useState, type ChangeEvent } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";

function App() {
  const [count, setCount] = useState(0);

  // Photo picking
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // PWA Install
  const [canInstall, setCanInstall] = useState(false);
  const deferredPromptRef = useRef<any>(null);

  // Location
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(
    null
  );

  // Microphone
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // --- Handle Install ---
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      deferredPromptRef.current = e;
      setCanInstall(true);
    };
    window.addEventListener("beforeinstallprompt", handler as any);
    return () =>
      window.removeEventListener("beforeinstallprompt", handler as any);
  }, []);

  const handleInstall = async () => {
    const dp = deferredPromptRef.current;
    if (!dp) return;
    setCanInstall(false);
    dp.prompt();
    const { outcome } = await dp.userChoice;
    if (outcome !== "accepted") {
      setTimeout(() => setCanInstall(true), 1000);
    } else {
      deferredPromptRef.current = null;
    }
  };

  // --- Photo Picking ---
  const handlePickPhoto = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoUrl(url);
    }
  };

  // --- Location ---
  const handleLocation = async () => {
    if (!("geolocation" in navigator)) {
      alert("Geolocation not supported on this browser");
      return;
    }

    try {
      // 1. Check current permission state
      const result = await navigator.permissions.query({
        name: "geolocation" as PermissionName,
      });

      if (result.state === "denied") {
        alert(
          "❌ Location permission denied. Please enable it from browser/app settings."
        );
        return;
      }

      // 2. Ask for location (this triggers popup if state === "prompt")
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setLocation({ lat: latitude, lon: longitude });
        },
        (err) => {
          alert(`Location error: ${err.message}`);
        }
      );
    } catch (err) {
      alert("Error while requesting location permission.");
    }
  };

  // --- Microphone ---
  const handleMicrophone = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Microphone not supported on this browser");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      let mimeType = "audio/mp4"; // iOS safe
      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
        mimeType = "audio/webm;codecs=opus"; // Android/Chrome
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.start();
      setTimeout(() => mediaRecorder.stop(), 3000); // Record 3s
    } catch (e: any) {
      alert(`Microphone error: ${e?.message || e}`);
    }
  };

  // --- Notification ---
  const handleNotification = async () => {
    if (!("Notification" in window)) {
      alert("Notifications are not supported on this browser");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      new Notification("✅ Notifications Enabled!", {
        body: "You can now receive updates.",
        icon: "/vite.svg",
      });
    } else {
      alert(`Notification permission: ${permission}`);
    }
  };

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React Permissions Demo</h1>

      {/* Counter */}
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>

      {/* Action Buttons */}
      <div
        className="card"
        style={{ display: "flex", gap: 12, flexWrap: "wrap" }}
      >
        {canInstall && <button onClick={handleInstall}>Install App</button>}
        <button onClick={handlePickPhoto}>Pick a photo</button>
        <button onClick={handleLocation}>Location</button>
        <button onClick={handleMicrophone}>Microphone</button>
        <button onClick={handleNotification}>Notification</button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onFileChange}
          style={{ display: "none" }}
        />
      </div>

      {/* Photo Preview */}
      {photoUrl && (
        <div className="card">
          <p>📷 Selected photo preview:</p>
          <img
            src={photoUrl}
            alt="Selected"
            style={{ maxWidth: "100%", borderRadius: 8 }}
          />
        </div>
      )}

      {/* Location Preview */}
      {location && (
        <div className="card">
          <p>
            📍 Location: Lat {location.lat.toFixed(5)}, Lon{" "}
            {location.lon.toFixed(5)}
          </p>
          <iframe
            width="100%"
            height="250"
            style={{ border: 0, borderRadius: 8 }}
            loading="lazy"
            allowFullScreen
            src={`https://www.google.com/maps?q=${location.lat},${location.lon}&hl=es;z=14&output=embed`}
          ></iframe>
        </div>
      )}

      {/* Microphone Preview */}
      {audioUrl && (
        <div className="card">
          <p>🎙 Recorded Audio (3s):</p>
          <audio src={audioUrl} controls />
        </div>
      )}

      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  );
}

export default App;
