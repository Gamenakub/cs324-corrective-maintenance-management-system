'use client'
import { useState } from 'react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [imagePath, setImagePath] = useState('');

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${process.env.API_URL}/upload/profile`, {
      method: 'POST',
      body: formData,
      credentials: 'include'
    });

    const data = await res.json();
    setImagePath(`${process.env.API_URL}${data.profilePath}`);
  };

  return (
    <div>
      <h1>Upload Image</h1>
      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />
      <button onClick={handleUpload}>Upload</button>
      {imagePath && (
        <div>
          <p>Uploaded Image:</p>
          <img src={imagePath} alt="uploaded" width={200} />
        </div>
      )}
    </div>
  );
}
