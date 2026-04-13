import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  createDigitizationRecord,
  uploadDocumentAndProcess,
  getDigitizationRecord,
  sendDigitizationToDoctor
} from '../../api/digitizationApi';
import { getPatientById } from '../../api/patientApi';
import styles from '../pages.module.css';


const DigitizationPage = () => {
  const { patientId, digitizationId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [patient, setPatient] = useState(null);
  const [digitizationRecord, setDigitizationRecord] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    loadInitialData();
  }, [patientId, digitizationId]);

  const loadInitialData = async () => {
    try {
      // Load patient
      const patientData = await getPatientById(patientId);
      setPatient(patientData.data);

      // If digitizationId exists, load existing record
      if (digitizationId) {
        const recordData = await getDigitizationRecord(digitizationId);
        setDigitizationRecord(recordData);
      } else {
        // Create new blank digitization record
        const newRecord = await createDigitizationRecord(patientId);
        setDigitizationRecord(newRecord);
      }
    } catch (err) {
      setError('Failed to load data: ' + err);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a PNG, JPG, or PDF file');
      return;
    }

    // Validate file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      setError('File size must be less than 20MB');
      return;
    }

    setFileName(file.name);
    await processDocument(file);
  };

  const processDocument = async (file) => {
    setIsProcessing(true);
    setError('');
    try {
      setProcessingStep('Extracting text from document...');
      const result = await uploadDocumentAndProcess(digitizationRecord._id, file);
      setDigitizationRecord(prev => ({
        ...prev,
        documentUrl: result.documentUrl,
        extractedText: result.extractedText,
        summary: result.summary
      }));
      setProcessingStep('');
    } catch (err) {
      setError('Failed to process document: ' + err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleSendToDoctor = async () => {
    try {
      setIsProcessing(true);
      await sendDigitizationToDoctor(digitizationRecord._id);
      setDigitizationRecord(prev => ({ ...prev, status: 'sent' }));
      setError('');
      // Optionally navigate back
      setTimeout(() => navigate(`/patients/${patientId}`), 1500);
    } catch (err) {
      setError('Failed to send digitization: ' + err);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!patient || !digitizationRecord) {
    return <div className={styles.loading}>Loading digitization...</div>;
  }

  const canProcess = digitizationRecord.extractedText && digitizationRecord.summary;
  const isSent = digitizationRecord.status === 'sent';

  return (
    <div className={styles.digitizationPage}>
      <div className={styles.digitizationHeader}>
        <h1>Document Digitization</h1>
        <div className={styles.patientInfo}>
          <h2>{patient.fullName}</h2>
          <p>Patient ID: {patient._id}</p>
        </div>
      </div>

      <div className={styles.digitizationContainer}>
        {error && <div className={styles.errorMessage}>{error}</div>}

        {/* Upload Section */}
        <section className={styles.digitizationSection}>
          <h3>Upload Document</h3>
          <div className={styles.uploadArea}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".png, .jpg, .jpeg, .pdf"
              style={{ display: 'none' }}
              disabled={isProcessing}
            />
            <button
              className={`${styles.btn} ${styles.btnPrimary} ${styles.btnLg}`}
              onClick={handleBrowseClick}
              disabled={isProcessing}
            >
              Browse Files
            </button>
            {fileName && <p className={styles.fileName}>Selected: {fileName}</p>}
            <p className={styles.hint}>Supported formats: PNG, JPG, PDF (max 20MB)</p>
          </div>
        </section>

        {/* Extracted Text Section */}
        {digitizationRecord.extractedText && (
          <section className={styles.digitizationSection}>
            <h3>Extracted Text</h3>
            <div className={styles.textContent}>
              {digitizationRecord.extractedText}
            </div>
          </section>
        )}

        {/* Summary Section */}
        {canProcess && (
          <section className={styles.digitizationSection}>
            <h3>Summary</h3>
            <div className={styles.summaryContent}>
              <p>{digitizationRecord.summary}</p>
            </div>
          </section>
        )}

        {isProcessing && (
          <div className={styles.processingOverlay}>
            <p>{processingStep}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className={styles.actionButtons}>
          <button
            className={`${styles.btn} ${styles.btnSuccess}`}
            onClick={handleSendToDoctor}
            disabled={!canProcess || isProcessing || isSent}
          >
            {isSent ? '✓ Sent' : 'Send to Doctor for Review'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DigitizationPage;
