export async function analyzeSarcasm(text) {
  if (!text || text.trim().length === 0) {
    return getEmptyResult();
  }

  try {
    const response = await fetch('http://localhost:5000/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });
    
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error fetching sarcasm analysis from Python backend:', error);
    alert("Cannot connect to Python Backend! 🛑\n\nYou must start the AI server to analyze text.\n\nPlease open a new terminal and run:\n`python backend/app.py`");
    return getEmptyResult();
  }
}

function getEmptyResult() {
  return {
    text: '',
    isSarcastic: false,
    intensity: 0,
    confidence: 0,
    cueWords: [],
    literalMeaning: '',
    hiddenMeaning: null,
    modelOutputs: [],
    reliability: { score: 0, label: 'Low' },
    contextGap: true,
    wordCount: 0,
    robustnessPredictions: [],
  };
}
