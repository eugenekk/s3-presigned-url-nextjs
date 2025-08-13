// import ImageUploadInput from '@/components/ImageUploadInput';
import ImageCapture from '@/components/ImageCapture';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">이미지 업로드 및 촬영</h1>
      {/* <ImageUploadInput /> */}
      <ImageCapture />
    </div>
  );
}
