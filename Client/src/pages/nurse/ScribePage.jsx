import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  createScribeRecord,
  uploadAudioAndProcess,
  processTranscriptAndGenerateSoap,
  getScribeRecord,
  sendScribeToDoctor
} from '../../api/scribeApi';
import { getPatientById } from '../../api/patientApi';
import styles from './ScribePage.module.css';


const ScribePage = () => {
  const { patientId, scribeId } = useParams();
  const navigate = useNavigate();
  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);
  const speechRecognition = useRef(null);
  const transcriptBuffer = useRef('');

  const [patient, setPatient] = useState(null);
  const [scribeRecord, setScribeRecord] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadInitialData();
  }, [patientId, scribeId]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSpeechSupported(Boolean(SpeechRecognition));
  }, []);

  const loadInitialData = async () => {
    try {
      // Load patient
      const patientData = await getPatientById(patientId);
      setPatient(patientData.data);

      // If scribeId exists, load existing record
      if (scribeId) {
        const recordData = await getScribeRecord(scribeId);
        setScribeRecord(recordData);
      } else {
        // Create new blank scribe record
        const newRecord = await createScribeRecord(patientId);
        setScribeRecord(newRecord);
      }
    } catch (err) {
      setError('Failed to load data: ' + err);
    }
  };

  const startRecording = async () => {
    try {
      transcriptBuffer.current = '';
      setLiveTranscript('');

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };

      mediaRecorder.current.onstop = () => {
        handleRecordingStop();
      };

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = true;
        recognition.continuous = true;

        recognition.onresult = (event) => {
          let interim = '';

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const text = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              transcriptBuffer.current = `${transcriptBuffer.current} ${text}`.trim();
            } else {
              interim += ` ${text}`;
            }
          }

          setLiveTranscript(`${transcriptBuffer.current}${interim}`.trim());
        };

        recognition.onerror = () => {
          // Keep recording flow alive even if browser speech recognition fails.
        };

        speechRecognition.current = recognition;
        recognition.start();
      }

      mediaRecorder.current.start();
      setIsRecording(true);
      setError('');
    } catch (err) {
      setError('Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop());

      if (speechRecognition.current) {
        speechRecognition.current.stop();
      }

      setIsRecording(false);
    }
  };

  const handleRecordingStop = async () => {
    const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
    audioChunks.current = [];

    const realtimeTranscript = transcriptBuffer.current.trim();
    if (realtimeTranscript) {
      await processTranscript(realtimeTranscript);
      return;
    }

    if (audioBlob.size === 0) {
      setError('No audio was recorded');
      return;
    }

    await processAudio(audioBlob);
  };

  const processAudio = async (audioBlob) => {
    setIsProcessing(true);
    setError('');
    try {
      setProcessingStep('Processing audio...');
      const result = await uploadAudioAndProcess(scribeRecord._id, audioBlob);
      setScribeRecord(prev => ({
        ...prev,
        audioUrl: result.audioUrl || prev.audioUrl,
        transcript: result.transcript,
        soapNotes: result.soapNotes
      }));
      setProcessingStep('');
    } catch (err) {
      setError('Failed to process audio: ' + err);
    } finally {
      setIsProcessing(false);
    }
  };

  const processTranscript = async (transcriptText) => {
    setIsProcessing(true);
    setError('');
    try {
      setProcessingStep('Generating SOAP from live transcript...');
      const result = await processTranscriptAndGenerateSoap(scribeRecord._id, transcriptText);
      setScribeRecord(prev => ({
        ...prev,
        transcript: result.transcript,
        soapNotes: result.soapNotes
      }));
      setProcessingStep('');
    } catch (err) {
      setError('Failed to process transcript: ' + err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['audio/wav', 'audio/mpeg', 'audio/webm', 'audio/ogg'].includes(file.type)) {
      setError('Please upload an audio file (WAV, MP3, WebM, OGG)');
      return;
    }

    await processAudio(file);
  };

  const handleSendToDoctor = async () => {
    try {
      setIsProcessing(true);
      await sendScribeToDoctor(scribeRecord._id);
      setScribeRecord(prev => ({ ...prev, status: 'sent' }));
      setError('');
      // Optionally navigate back
      setTimeout(() => navigate(`/patients/${patientId}`), 1500);
    } catch (err) {
      setError('Failed to send scribe: ' + err);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!patient || !scribeRecord) {
    return <div className={styles.loading}>Loading scribe...</div>;
  }

  const canProcess = scribeRecord.transcript && scribeRecord.soapNotes;
  const isSent = scribeRecord.status === 'sent';

  return (
    <div className={styles.scribePage}>
      <div className={styles.scribeContainer}>
        <div className={styles.scribeHeader}>
          <h1>Clinical Scribe</h1>
          <div className={styles.patientInfo}>
            <h2>{patient.fullName}</h2>
            <p>Patient ID: {patient._id}</p>
          </div>
        </div>

        {error && <div className={styles.errorMessage}>{error}</div>}

        {/* Recording Section */}
        <section className={styles.scribeSection}>
          <h3>Record Conversation</h3>
          {!isSpeechSupported && (
            <p className={styles.hint}>Real-time transcript is not supported in this browser. Audio upload/transcription will be used.</p>
          )}
          <div className={styles.recordingControls}>
            {!isRecording ? (
              <button
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={startRecording}
                disabled={isProcessing}
              >
                🎤 Start Recording
              </button>
            ) : (
              <button
                className={`${styles.btn} ${styles.btnDanger}`}
                onClick={stopRecording}
              >
                ⏹️ Stop Recording
              </button>
            )}
            {isRecording && <span className={styles.recordingIndicator}>● Recording...</span>}
          </div>

          {isRecording && isSpeechSupported && (
            <div className={styles.transcriptContent} style={{ marginTop: '1rem' }}>
              {liveTranscript || 'Listening and transcribing in real time...'}
            </div>
          )}

          <div className={styles.divider}>or</div>

          <div className={styles.fileUpload}>
            <label>Upload Audio File</label>
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              disabled={isRecording || isProcessing}
            />
          </div>
        </section>

        {/* Transcript Section */}
        {scribeRecord.transcript && (
          <section className={styles.scribeSection}>
            <h3>Transcript</h3>
            <div className={styles.transcriptContent}>
              {scribeRecord.transcript}
            </div>
          </section>
        )}

        {/* SOAP Notes Section */}
        {canProcess && (
          <section className={styles.scribeSection}>
            <h3>SOAP Notes</h3>
            <div className={styles.soapNotes}>
              <div className={styles.soapItem}>
                <h4>Subjective:</h4>
                <p>{scribeRecord.soapNotes.subjective}</p>
              </div>
              <div className={styles.soapItem}>
                <h4>Objective:</h4>
                <p>{scribeRecord.soapNotes.objective}</p>
              </div>
              <div className={styles.soapItem}>
                <h4>Assessment:</h4>
                <p>{scribeRecord.soapNotes.assessment}</p>
              </div>
              <div className={styles.soapItem}>
                <h4>Plan:</h4>
                <p>{scribeRecord.soapNotes.plan}</p>
              </div>
            </div>
          </section>
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <div className={styles.processingIndicator}>
            <div className={styles.spinner}></div>
            <p>{processingStep || 'Processing...'}</p>
          </div>
        )}

        {/* Action Buttons */}
        <section className={styles.scribeActions}>
          {!isSent && canProcess ? (
            <button
              className={`${styles.btn} ${styles.btnSuccess}`}
              onClick={handleSendToDoctor}
              disabled={isProcessing}
            >
              Send to Doctor
            </button>
          ) : isSent ? (
            <div className={styles.statusSent}>✓ Sent to Doctor</div>
          ) : (
            <p className={styles.hint}>Complete recording and review before sending</p>
          )}
          <button
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={() => navigate(`/patients/${patientId}`)}
          >
            Back to Patient
          </button>
        </section>
      </div>
    </div>
  );
};

export default ScribePage;
