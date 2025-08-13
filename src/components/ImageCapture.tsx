// src/components/ImageCapture.tsx
'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

type CapturePhase = 'initial' | 'cameraActive' | 'imageCaptured';

const ImageCapture: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null); // To hold the media stream for cleanup

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capturePhase, setCapturePhase] = useState<CapturePhase>('initial');

  // Callback ref for the video element to ensure it's mounted before accessing
  const setVideoRef = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
  }, []);

  // Effect for camera initialization and cleanup
  useEffect(() => {
    return () => {
      // Cleanup function: stop all tracks when component unmounts or phase changes
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
    };
  }, []); // Run only on mount and unmount

  const startCamera = async () => {
    setError(null);
    setCapturedImage(null);
    setCapturePhase('cameraActive');

    // Stop any existing stream before starting a new one
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      mediaStreamRef.current = mediaStream; // Store stream for cleanup

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch(playErr => {
          console.error("Video play failed:", playErr);
          setError("비디오 재생에 실패했습니다. 브라우저 설정에서 자동 재생을 확인해주세요.");
          setCapturePhase('initial'); // Go back to initial state on play failure
        });
      } else {
        setError("비디오 요소를 찾을 수 없습니다.");
        setCapturePhase('initial');
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("카메라에 접근할 수 없습니다. 브라우저 설정에서 카메라 접근을 허용해주세요.");
      setCapturePhase('initial'); // Go back to initial state on camera access failure
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current && mediaStreamRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/png');
        setCapturedImage(imageData);
        setCapturePhase('imageCaptured');

        // Stop camera stream after capturing
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    startCamera(); // Restart camera
  };

  const submitImage = async () => {
    if (!capturedImage) {
      alert("캡처된 이미지가 없습니다.");
      return;
    }

    try {
      // Convert data URL to Blob
      const response = await fetch(capturedImage);
      const blob = await response.blob();

      // Get presigned URL from our API route
      const getPresignedUrlRes = await fetch('/api/upload-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: `captured-image-${Date.now()}.png`,
          fileType: 'image/png',
        }),
      });

      if (!getPresignedUrlRes.ok) {
        throw new Error(`Failed to get presigned URL: ${getPresignedUrlRes.statusText}`);
      }

      const { presignedUrl } = await getPresignedUrlRes.json();

      // Upload image to S3 using the presigned URL
      const uploadRes = await fetch(presignedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'image/png',
        },
        body: blob,
      });

      if (!uploadRes.ok) {
        throw new Error(`Failed to upload image to S3: ${uploadRes.statusText}`);
      }

      alert("이미지가 S3에 성공적으로 제출되었습니다!");

      // Reset state after successful submission
      setCapturedImage(null);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
      setCapturePhase('initial');

    } catch (error) {
      console.error("Error submitting image:", error);
      alert(`이미지 제출 실패: ${error instanceof Error ? error.message : String(error)}`);
      setCapturePhase('initial'); // Go back to initial state on error
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg w-full max-w-md mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">이미지 촬영</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      {capturePhase === 'initial' && (
        <button
          onClick={startCamera}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        >
          이미지 촬영
        </button>
      )}

      {capturePhase === 'cameraActive' && (
        <div className="mb-4 flex flex-col items-center">
          <video ref={setVideoRef} className="w-full h-auto rounded-md shadow-md" autoPlay playsInline muted />
          <button
            onClick={captureImage}
            className="mt-4 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            사진 찍기
          </button>
        </div>
      )}

      {capturePhase === 'imageCaptured' && capturedImage && (
        <div className="mb-4 flex flex-col items-center">
          <h3 className="text-xl font-semibold mb-2">캡처된 이미지:</h3>
          <Image src={capturedImage} alt="Captured Image" width={200} height={200} className="max-w-full h-auto rounded-md shadow-md object-contain" />
          <div className="flex gap-4 mt-4">
            <button
              onClick={retakePhoto}
              className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-opacity-50"
            >
              다시 찍기
            </button>
            <button
              onClick={submitImage}
              className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
            >
              제출
            </button>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ImageCapture;