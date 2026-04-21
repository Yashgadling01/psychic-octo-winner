import { useState, useRef } from 'react';
import { useApp } from '../store/appStore';
import { analyzeTranscript, analyzeMedia } from '../services/geminiService';
import { ProcessingProgress } from '../components/UIComponents';
import { FileText, Sparkles, AlertCircle, UploadCloud, FileAudio, X } from 'lucide-react';

const SAMPLE = `John Smith: Good morning everyone. Let's get started with the Q4 planning meeting. Sarah, can you kick us off with the budget review?

Sarah Johnson: Sure John. So we've spent about 68% of our annual budget through Q3. The marketing team needs an additional $50,000 for the holiday campaign, which I think we should approve given our targets.

John Smith: That makes sense. Mike, what's the product roadmap looking like for Q4?

Mike Chen: We have three major features to ship: the new dashboard, API v2, and the mobile app. The dashboard is on track for November 15th. API v2 might slip to December — we ran into some issues with the authentication layer. Mobile app is still on schedule for December 20th.

Sarah Johnson: We should definitely prioritize the dashboard since clients have been asking for it. Can we get a demo ready by November 10th for the client meeting?

Mike Chen: I'll make sure David handles that. He can have a demo ready by November 8th to give us buffer time.

John Smith: Perfect. Let's also make sure we do a proper QA pass. Lisa, can you coordinate with the QA team to schedule testing for the week of November 11th?

Lisa Park: Absolutely. I'll set up the testing schedule and send it out by end of this week — so by Friday November 3rd.

John Smith: Great. One more thing — we've decided to move forward with the AWS migration in Q1 next year. That's a firm decision. Sarah, can you start the budget allocation for that? We're estimating around $200,000 for the migration.

Sarah Johnson: I'll prepare the budget proposal and share it with everyone by November 15th.

John Smith: Perfect. Let's wrap up. So our key decisions today: approved the $50K marketing budget increase, committing to Q4 feature timeline, and confirmed AWS migration for Q1. Everyone good with that?

Mike Chen: All clear from the product side.
Lisa Park: Works for me.
Sarah Johnson: Great, I'll get that proposal ready.`;

export default function NewMeetingPage() {
  const { settings, addMeeting, navigateTo, setProcessing, processing, processingStep, setProcessingStep } = useApp();
  const [activeTab, setActiveTab] = useState('text'); // 'text' or 'media'
  const [transcript, setTranscript] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleAnalyze = async () => {
    if (activeTab === 'text' && !transcript.trim()) { setError('Please paste a transcript first.'); return; }
    if (activeTab === 'media' && !mediaFile) { setError('Please upload an audio or video file first.'); return; }
    if (!settings.geminiApiKey) { setError('Please add your Gemini API key in Settings first.'); return; }
    
    setError('');
    setProcessing(true);
    setProcessingStep(0);
    try {
      let result;
      if (activeTab === 'text') {
        result = await analyzeTranscript(transcript, settings.geminiApiKey, (step) => setProcessingStep(step));
      } else {
        result = await analyzeMedia(mediaFile, settings.geminiApiKey, (step) => setProcessingStep(step));
      }
      
      const meeting = addMeeting(result);
      setTranscript('');
      setMediaFile(null);
      navigateTo('meeting-detail', meeting.id);
    } catch (e) {
      setError(e.message || 'Analysis failed. Please try again.');
    } finally {
      setProcessing(false);
      setProcessingStep(0);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        setError('File size exceeds 50MB. Please use a smaller file.');
        return;
      }
      setMediaFile(file);
      setError('');
    }
  };

  if (processing) {
    return (
      <div className="page fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
        <div className="card" style={{ maxWidth: 480, width: '100%' }}>
          <ProcessingProgress step={processingStep} />
          {activeTab === 'media' && processingStep === 2 && (
            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text3)', marginTop: 10 }}>
              Audio/Video processing can take 1-3 minutes. Please be patient.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page fade-in">
      <div className="page-header">
        <h1 className="page-title">New Meeting Analysis</h1>
        <p className="page-sub">Paste a transcript or upload media and let Gemini AI extract everything</p>
      </div>

      <div style={{ maxWidth: 720 }}>
        <div className="card mb-4" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
            <button 
              style={{ flex: 1, padding: '16px', border: 'none', background: activeTab === 'text' ? 'var(--bg2)' : 'transparent', color: activeTab === 'text' ? 'var(--text1)' : 'var(--text2)', borderBottom: activeTab === 'text' ? '2px solid var(--accent)' : '2px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 500 }}
              onClick={() => { setActiveTab('text'); setError(''); }}
            >
              <FileText size={18} /> Paste Transcript
            </button>
            <button 
              style={{ flex: 1, padding: '16px', border: 'none', background: activeTab === 'media' ? 'var(--bg2)' : 'transparent', color: activeTab === 'media' ? 'var(--text1)' : 'var(--text2)', borderBottom: activeTab === 'media' ? '2px solid var(--accent)' : '2px solid transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 500 }}
              onClick={() => { setActiveTab('media'); setError(''); }}
            >
              <UploadCloud size={18} /> Upload Audio / Video
            </button>
          </div>

          <div style={{ padding: 24 }}>
            {activeTab === 'text' ? (
              <div className="form-group mb-0">
                <textarea
                  className="textarea"
                  style={{ minHeight: 320, fontSize: 13, lineHeight: 1.7 }}
                  value={transcript}
                  onChange={e => { setTranscript(e.target.value); setError(''); }}
                  placeholder="Paste your meeting transcript here...&#10;&#10;Format: Speaker Name: Message text&#10;&#10;Example:&#10;John: Good morning everyone...&#10;Sarah: Thanks John..."
                />
              </div>
            ) : (
              <div 
                style={{ 
                  border: '2px dashed var(--border)', 
                  borderRadius: 12, 
                  padding: '40px 20px', 
                  textAlign: 'center',
                  background: 'var(--bg1)',
                  cursor: 'pointer'
                }}
                onClick={() => !mediaFile && fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  accept="audio/*,video/*"
                  onChange={handleFileChange}
                />
                
                {mediaFile ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--accent-light)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileAudio size={32} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text1)' }}>{mediaFile.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text2)' }}>{(mediaFile.size / (1024 * 1024)).toFixed(2)} MB</div>
                    </div>
                    <button className="btn btn-ghost" onClick={(e) => { e.stopPropagation(); setMediaFile(null); }}>
                      <X size={16} /> Remove File
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <UploadCloud size={48} color="var(--text3)" />
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 16 }}>Click to upload Audio or Video</div>
                      <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 4 }}>Supports MP3, MP4, WAV, M4A (Max 50MB)</div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <div className="flex items-center gap-3 mt-4">
              <button className="btn btn-primary btn-lg" onClick={handleAnalyze} disabled={activeTab === 'text' ? !transcript.trim() : !mediaFile}>
                <Sparkles size={16} /> Analyze with Gemini AI
              </button>
              
              {activeTab === 'text' && (
                <button className="btn btn-ghost" onClick={() => setTranscript(SAMPLE)}>
                  Load Sample Transcript
                </button>
              )}
              
              {activeTab === 'text' && transcript && (
                <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 'auto' }}>
                  {transcript.split(/\s+/).filter(Boolean).length} words
                </span>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 mt-4" style={{ padding: '10px 14px', background: 'var(--neg-bg)', borderRadius: 8, color: 'var(--negative)', fontSize: 13 }}>
                <AlertCircle size={15} /> {error}
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ borderLeft: '3px solid var(--accent)' }}>
          <div className="section-title" style={{ marginBottom: 10 }}>✨ What Gemini AI will extract</div>
          <div className="grid-2" style={{ gap: 8 }}>
            {['📝 Meeting Summary','👥 Speaker Identification','✅ Action Items with Assignees','🏆 Key Decisions','😊 Sentiment Analysis','🏷 Topic Tags','💬 Structured Transcript','📊 Talk-time Distribution'].map(f => (
              <div key={f} style={{ fontSize: 12, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 6 }}>
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
