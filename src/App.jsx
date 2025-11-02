import React, { useState } from 'react';
import './App.css';

function App() {
  const [sourceImage, setSourceImage] = useState(null);
  const [targetImage, setTargetImage] = useState(null);
  const [resultImage, setResultImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSourceImageChange = (event) => {
    setSourceImage(event.target.files[0]);
  };

  const handleTargetImageChange = (event) => {
    setTargetImage(event.target.files[0]);
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const handleFaceSwap = async () => {
    setLoading(true);
    setError(null);
    setResultImage(null);

    // NOTE: Replace with your actual Replicate API token
    const apiKey = '<INSERT_YOUR_REPLICATE_API_TOKEN>';
    const endpoint = 'https://api.replicate.com/v1/predictions';

    // In a real application, you would upload the images to a server or a
    // service like S3 to get URLs. For this example, we'll use placeholder URLs.
    const sourceImageUrl = 'https://replicate.delivery/pbxt/JkUYWp60oNwz1SF9AJvJPv7upLqucTyaeCxQ07qZGijlDKxt/face_swap_09.jpg';
    const targetImageUrl = 'https://replicate.delivery/pbxt/JkUYWp60oNwz1SF9AJvJPv7upLqucTyaeCxQ07qZGijlDKxt/face_swap_09.jpg';

    const body = {
      version: 'd5900f9ebed33e7ae08a07f17e0d98b4ebc68ab9528a70462afc3899cfe23bab',
      input: {
        target_image: targetImageUrl,
        swap_image: sourceImageUrl,
      },
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status code ${response.status}`);
      }

      let prediction = await response.json();

      while (prediction.status !== 'succeeded' && prediction.status !== 'failed') {
        await sleep(1000);
        const statusResponse = await fetch(prediction.urls.get, {
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
        });
        prediction = await statusResponse.json();
      }

      if (prediction.status === 'failed') {
        throw new Error(`Prediction failed: ${prediction.error}`);
      }

      setResultImage(prediction.output);
    } catch (err) {
      setError(err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Face Swap</h1>
        <div className="upload-container">
          <div>
            <label>Source Face:</label>
            <input type="file" accept="image/*" onChange={handleSourceImageChange} />
          </div>
          <div>
            <label>Target Image:</label>
            <input type="file" accept="image/*" onChange={handleTargetImageChange} />
          </div>
          <button onClick={handleFaceSwap} disabled={!sourceImage || !targetImage || loading}>
            {loading ? 'Swapping...' : 'Swap Faces'}
          </button>
        </div>
        {error && <div className="error">{error}</div>}
        <div className="previews">
          {sourceImage && (
            <div className="preview">
              <h2>Source</h2>
              <img src={URL.createObjectURL(sourceImage)} alt="Source Preview" />
            </div>
          )}
          {targetImage && (
            <div className="preview">
              <h2>Target</h2>
              <img src={URL.createObjectURL(targetImage)} alt="Target Preview" />
            </div>
          )}
        </div>
        {resultImage && (
          <div className="preview">
            <h2>Result</h2>
            <img src={resultImage} alt="Result" />
          </div>
        )}
      </header>
    </div>
  );
}

export default App;
