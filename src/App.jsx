import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Check file type
      const allowedTypes = ['text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Please upload a .txt, .doc, or .docx file');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', jobDescription);

    try {
      const response = await axios.post('http://localhost:5000/api/analyze-resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error analyzing resume. Please try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>ATS Resume Analyzer</h1>
        <p>Upload your resume and get an ATS score with detailed feedback</p>
      </header>

      <main className="App-main">
        <div className="upload-container">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="resume">Upload Resume (TXT, DOC, DOCX):</label>
              <input
                type="file"
                id="resume"
                accept=".txt,.doc,.docx,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="file-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="jobDescription">Job Description (Optional):</label>
              <textarea
                id="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here for more accurate analysis..."
                rows="5"
                className="textarea-input"
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Analyzing...' : 'Analyze Resume'}
            </button>
          </form>
        </div>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Analyzing your resume with AI...</p>
          </div>
        )}

        {result && (
          <div className="result-container">
            <h2>Analysis Results</h2>
            
            <div className="score-section">
              <div className="score-circle">
                <span className="score-number">{result.score}</span>
                <span className="score-label">ATS Score</span>
              </div>
            </div>

            <div className="summary-section">
              <h3>Summary</h3>
              <p>{result.summary}</p>
            </div>

            <div className="feedback-section">
              <div className="strengths">
                <h3>✅ Strengths</h3>
                <ul>
                  {result.feedback.strengths.map((strength, index) => (
                    <li key={index}>{strength}</li>
                  ))}
                </ul>
              </div>

              <div className="weaknesses">
                <h3>⚠️ Areas for Improvement</h3>
                <ul>
                  {result.feedback.weaknesses.map((weakness, index) => (
                    <li key={index}>{weakness}</li>
                  ))}
                </ul>
              </div>

              <div className="suggestions">
                <h3>💡 Suggestions</h3>
                <ul>
                  {result.feedback.suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            </div>

            <button onClick={() => setResult(null)} className="new-analysis-btn">
              Analyze Another Resume
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;