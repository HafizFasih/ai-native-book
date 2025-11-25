/**
 * ContentTabs Component
 *
 * Provides three-tab interface for lesson pages:
 * 1. Original - Shows the default lesson content
 * 2. Summary - AI-generated summary (cached in DB, requires login)
 * 3. Personalized - AI-adapted content based on user preferences (requires login)
 */

import React, { useState, useEffect } from 'react';
import { useSession } from '@/lib/auth-client';
import ReactMarkdown from 'react-markdown';
import { Lock, Loader2, Settings } from 'lucide-react';
import styles from './ContentTabs.module.css';

interface ContentTabsProps {
  originalContent: React.ReactNode;
  pagePath: string;
  rawContent: string; // Raw markdown for LLM processing
}

type TabType = 'original' | 'summary' | 'personalized';

interface PersonalizationSettings {
  isTechnical: boolean;
  learningStyle: 'visual' | 'practical' | 'balanced';
}

export default function ContentTabs({ originalContent, pagePath, rawContent }: ContentTabsProps) {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<TabType>('original');
  const [summaryContent, setSummaryContent] = useState<string | null>(null);
  const [personalizedContent, setPersonalizedContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<PersonalizationSettings>({
    isTechnical: true,
    learningStyle: 'balanced',
  });

  // Reset content when page changes
  useEffect(() => {
    setSummaryContent(null);
    setPersonalizedContent(null);
    setError(null);
    setActiveTab('original');
  }, [pagePath]);

  // Fetch summary when Summary tab is clicked
  useEffect(() => {
    if (activeTab === 'summary' && !summaryContent && session) {
      fetchSummary();
    }
  }, [activeTab, summaryContent, session]);

  // Fetch personalized content when Personalized tab is clicked
  useEffect(() => {
    if (activeTab === 'personalized' && !personalizedContent && session) {
      fetchPersonalized();
    }
  }, [activeTab, personalizedContent, session, settings]);

  const getAuthToken = (): string | null => {
    // Get token from session (Better Auth stores it in the session object)
    if (session?.session?.token) {
      return session.session.token;
    }
    return null;
  };

  const fetchSummary = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NODE_ENV === 'production'
        ? '/api/content/summary'
        : 'http://localhost:3001/api/content/summary';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pagePath,
          content: rawContent,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate summary');
      }

      const data = await response.json();
      setSummaryContent(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load summary');
      console.error('Summary fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPersonalized = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      const apiUrl = process.env.NODE_ENV === 'production'
        ? '/api/content/personalized'
        : 'http://localhost:3001/api/content/personalized';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          pagePath,
          content: rawContent,
          isTechnical: settings.isTechnical,
          learningStyle: settings.learningStyle,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Please log in to access personalized content');
        }
        throw new Error('Failed to generate personalized content');
      }

      const data = await response.json();
      setPersonalizedContent(data.personalizedContent);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load personalized content');
      console.error('Personalized content fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingsChange = (newSettings: Partial<PersonalizationSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    // Reset personalized content when settings change
    setPersonalizedContent(null);
  };

  const handleTabClick = (tab: TabType) => {
    // Allow tab to be clicked regardless of auth state
    // Login prompt will be shown in the tab content if not authenticated
    setActiveTab(tab);
  };

  return (
    <div className={styles.contentTabs}>
      {/* Tab Headers */}
      <div className={styles.tabHeaders}>
        <button
          className={`${styles.tabButton} ${activeTab === 'original' ? styles.active : ''}`}
          onClick={() => handleTabClick('original')}
        >
          Original
        </button>

        <button
          className={`${styles.tabButton} ${activeTab === 'summary' ? styles.active : ''}`}
          onClick={() => handleTabClick('summary')}
        >
          Summary
        </button>

        <button
          className={`${styles.tabButton} ${activeTab === 'personalized' ? styles.active : ''}`}
          onClick={() => handleTabClick('personalized')}
        >
          Personalized
          {activeTab === 'personalized' && session && (
            <button
              className={styles.settingsButton}
              onClick={(e) => {
                e.stopPropagation();
                setShowSettings(!showSettings);
              }}
              title="Personalization Settings"
            >
              <Settings size={14} />
            </button>
          )}
        </button>
      </div>

      {/* Settings Panel for Personalized Tab */}
      {showSettings && activeTab === 'personalized' && (
        <div className={styles.settingsPanel}>
          <div className={styles.settingGroup}>
            <label className={styles.settingLabel}>
              <input
                type="checkbox"
                checked={settings.isTechnical}
                onChange={(e) => handleSettingsChange({ isTechnical: e.target.checked })}
              />
              Technical Level (detailed explanations)
            </label>
          </div>

          <div className={styles.settingGroup}>
            <label className={styles.settingLabel}>Learning Style:</label>
            <select
              value={settings.learningStyle}
              onChange={(e) => handleSettingsChange({ learningStyle: e.target.value as any })}
              className={styles.settingSelect}
            >
              <option value="balanced">Balanced</option>
              <option value="visual">Visual (analogies & descriptions)</option>
              <option value="practical">Practical (hands-on examples)</option>
            </select>
          </div>

          <button
            className={styles.applyButton}
            onClick={() => {
              setShowSettings(false);
              setPersonalizedContent(null);
              fetchPersonalized();
            }}
          >
            Apply & Regenerate
          </button>
        </div>
      )}

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {activeTab === 'original' && (
          <div className={styles.originalContent}>
            {originalContent}
          </div>
        )}

        {activeTab === 'summary' && (
          <div className={styles.generatedContent}>
            {!session ? (
              <div className={styles.lockedMessage}>
                <Lock size={48} />
                <h3>Login Required</h3>
                <p>Please log in to view AI-generated summaries.</p>
                <a href="/login" className={styles.loginLink}>Go to Login</a>
              </div>
            ) : isLoading ? (
              <div className={styles.loading}>
                <Loader2 size={32} className={styles.spinner} />
                <p>Generating summary...</p>
              </div>
            ) : error ? (
              <div className={styles.error}>
                <p>{error}</p>
                <button onClick={fetchSummary} className={styles.retryButton}>
                  Retry
                </button>
              </div>
            ) : summaryContent ? (
              <div className={styles.markdown}>
                <ReactMarkdown>{summaryContent}</ReactMarkdown>
              </div>
            ) : null}
          </div>
        )}

        {activeTab === 'personalized' && (
          <div className={styles.generatedContent}>
            {!session ? (
              <div className={styles.lockedMessage}>
                <Lock size={48} />
                <h3>Login Required</h3>
                <p>Please log in to access personalized content adapted to your learning style.</p>
                <a href="/login" className={styles.loginLink}>Go to Login</a>
              </div>
            ) : isLoading ? (
              <div className={styles.loading}>
                <Loader2 size={32} className={styles.spinner} />
                <p>Personalizing content for you...</p>
              </div>
            ) : error ? (
              <div className={styles.error}>
                <p>{error}</p>
                <button onClick={fetchPersonalized} className={styles.retryButton}>
                  Retry
                </button>
              </div>
            ) : personalizedContent ? (
              <div className={styles.markdown}>
                <ReactMarkdown>{personalizedContent}</ReactMarkdown>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
