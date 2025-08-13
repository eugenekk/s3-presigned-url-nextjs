// src/components/ImageUploadInput.tsx
'use client';

import React, { useState, useRef, ChangeEvent } from 'react';
import Image from 'next/image';

const ImageUploadInput: React.FC = () => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg w-full max-w-md mx-auto">
      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        ref={fileInputRef}
        className="hidden"
      />
      {imagePreview ? (
        <div className="mb-4">
          <Image src={imagePreview} alt="Image Preview" width={200} height={200} className="max-w-full h-auto rounded-md shadow-md object-contain" />
        </div>
      ) : (
        <div className="text-center mb-4">
          <p className="text-gray-500">이미지를 선택하세요</p>
        </div>
      )}
      <button
        onClick={handleButtonClick}
        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
      >
        이미지 업로드
      </button>
    </div>
  );
};

export default ImageUploadInput;
