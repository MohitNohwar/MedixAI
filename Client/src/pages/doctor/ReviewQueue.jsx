import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAssignedScribeRecords,
  markScribeReviewed
} from '../../api/scribeApi';
import {
  getAssignedDigitizationRecords,
  markDigitizationReviewed
} from '../../api/digitizationApi';
import useAuth from '../../hooks/useAuth';
import styles from '../pages.module.css';


const ReviewQueue = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scribeRecords, setScribeRecords] = useState([]);
  const [digitizationRecords, setDigitizationRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('scribe');

  useEffect(() => {
    loadReviewQueue();
  }, [user?.id]);

  const loadReviewQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const [scribeData, digitizationData] = await Promise.all([
        getAssignedScribeRecords(),
        getAssignedDigitizationRecords()
      ]);

      setScribeRecords(Array.isArray(scribeData) ? scribeData : []);
      setDigitizationRecords(Array.isArray(digitizationData) ? digitizationData : []);
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Failed to load review queue');
      setScribeRecords([]);
      setDigitizationRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewScribe = async (recordId) => {
    try {
      await markScribeReviewed(recordId);
      setScribeRecords(prev => prev.map(r => r._id === recordId ? { ...r, status: 'reviewed' } : r));
    } catch (err) {
      setError('Failed to mark scribe as reviewed');
    }
  };

  const handleReviewDigitization = async (recordId) => {
    try {
      await markDigitizationReviewed(recordId);
      setDigitizationRecords(prev => prev.map(r => r._id === recordId ? { ...r, status: 'reviewed' } : r));
    } catch (err) {
      setError('Failed to mark digitization as reviewed');
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading review queue...</div>;
  }

  const pendingScribes = scribeRecords.filter(r => r.status === 'sent');
  const pendingDigitizations = digitizationRecords.filter(r => r.status === 'sent');
  const totalPending = pendingScribes.length + pendingDigitizations.length;

  return (
    <div className={styles.reviewQueuePage}>
      <div className={styles.reviewHeader}>
        <h1>Review Queue</h1>
        <p className={styles.pendingCount}>
          {totalPending} pending {totalPending === 1 ? 'item' : 'items'}
        </p>
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'scribe' ? styles.active : ''}`}
          onClick={() => setActiveTab('scribe')}
        >
          Scribe Records ({pendingScribes.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'digitization' ? styles.active : ''}`}
          onClick={() => setActiveTab('digitization')}
        >
          Digitized Documents ({pendingDigitizations.length})
        </button>
      </div>

      <div className={styles.reviewContainer}>
        {activeTab === 'scribe' && (
          <div className={styles.recordsList}>
            {pendingScribes.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No pending scribe records</p>
              </div>
            ) : (
              pendingScribes.map(record => (
                <div key={record._id} className={styles.recordCard}>
                  <div className={styles.recordHeader}>
                    <h3>{record.patientId?.fullName || 'Unknown Patient'}</h3>
                    <span>{new Date(record.createdAt).toLocaleString()}</span>
                  </div>
                  <div className={styles.recordContent}>
                    {/* Display summary or snippet here */}
                  </div>
                  <div className={styles.recordActions}>
                    <button
                      className={`${styles.btn} ${styles.btnPrimary}`}
                      onClick={() => navigate(`/patients/${record.patientId?._id}/scribe/${record._id}`)}
                    >
                      View Details
                    </button>
                    <button
                      className={`${styles.btn} ${styles.btnSuccess}`}
                      onClick={() => handleReviewScribe(record._id)}
                    >
                      Mark as Reviewed
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'digitization' && (
          <div className={styles.recordsList}>
            {pendingDigitizations.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No pending digitized documents</p>
              </div>
            ) : (
              pendingDigitizations.map(record => (
                <div key={record._id} className={styles.recordCard}>
                  <div className={styles.recordHeader}>
                    <h3>{record.patientId?.fullName || 'Unknown Patient'}</h3>
                    <span>{new Date(record.createdAt).toLocaleString()}</span>
                  </div>
                  <div className={styles.recordContent}>
                    <p>Document Type: {record.documentType}</p>
                  </div>
                  <div className={styles.recordActions}>
                    <button
                      className={`${styles.btn} ${styles.btnPrimary}`}
                      onClick={() => navigate(`/patients/${record.patientId?._id}/digitization/${record._id}`)}
                    >
                      View Details
                    </button>
                    <button
                      className={`${styles.btn} ${styles.btnSuccess}`}
                      onClick={() => handleReviewDigitization(record._id)}
                    >
                      Mark as Reviewed
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewQueue;
