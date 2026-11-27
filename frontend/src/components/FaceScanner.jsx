import { useEffect, useRef, useState } from 'react';
import * as faceapi from '@vladmandic/face-api';

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';

export default function FaceScanner({ buttonLabel = '📸 Capture Face Biometric', onCapture }) {
  const videoRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState('AI Face Models load ho rahe hain...');

  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);
        setModelsLoaded(true);
        setStatus('AI Ready! Webcam open karke face scan karein.');
      } catch (err) {
        setStatus('❌ AI Models load nahi ho paye (Internet connection check karein).');
      }
    };
    loadModels();

    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 360, height: 270 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setStatus('Apna chehra camera ke bilkul saamne rakhein...');
    } catch (err) {
      setStatus('❌ Camera permission denied! Browser mein camera allow karein.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const handleScanFace = async () => {
    if (!videoRef.current || !modelsLoaded) return;
    setScanning(true);
    setStatus('🔍 Chehra scan kiya ja raha hai...');

    try {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        setStatus('⚠️ Koi chehra detect nahi hua! Achhi roshni mein camera ki taraf dekhein.');
        setScanning(false);
        return;
      }

      const descriptorArray = Array.from(detection.descriptor);
      setStatus('✅ Face Biometric Successfully Captured!');
      stopCamera();
      onCapture(descriptorArray);
    } catch (err) {
      setStatus('❌ Scan error: ' + err.message);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
      <p style={{ fontSize: '0.84rem', fontWeight: '600', color: '#1e3a8a', marginBottom: '10px' }}>
        {status}
      </p>

      <div style={{ display: cameraActive ? 'block' : 'none', marginBottom: '12px' }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: '100%',
            maxWidth: '320px',
            borderRadius: '12px',
            border: '3px solid #2563eb',
            transform: 'scaleX(-1)'
          }}
        />
      </div>

      {!cameraActive ? (
        <button
          type="button"
          disabled={!modelsLoaded}
          onClick={startCamera}
          style={{
            background: modelsLoaded ? '#0f172a' : '#94a3b8',
            color: 'white',
            border: 'none',
            padding: '9px 16px',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: modelsLoaded ? 'pointer' : 'not-allowed'
          }}
        >
          🎥 Open Webcam for Face Scan
        </button>
      ) : (
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button
            type="button"
            disabled={scanning}
            onClick={handleScanFace}
            style={{
              background: '#10b981',
              color: 'white',
              border: 'none',
              padding: '9px 16px',
              borderRadius: '8px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            {scanning ? 'Scanning...' : buttonLabel}
          </button>
          <button
            type="button"
            onClick={stopCamera}
            style={{
              background: '#64748b',
              color: 'white',
              border: 'none',
              padding: '9px 14px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}