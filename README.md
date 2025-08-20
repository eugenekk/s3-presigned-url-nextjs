# Image Capture and S3 Upload

This is a Next.js application designed for capturing images via a webcam and securely uploading them to an AWS S3 bucket using pre-signed URLs.

## Features

*   **Webcam Image Capture**: Capture photos directly from your webcam within the browser.
*   **Image Preview**: Preview the captured image before submission.
*   **AWS S3 Upload**: Securely upload captured images to a specified S3 bucket using pre-signed PUT URLs.
*   **API Route for Presigned URLs**: Backend API endpoint to generate temporary, secure URLs for direct S3 uploads.

## Technologies Used

*   [Next.js](https://nextjs.org/) (React Framework)
*   [React](https://react.dev/)
*   [TypeScript](https://www.typescriptlang.org/)
*   [Tailwind CSS](https://tailwindcss.com/) (for styling, inferred from `postcss.config.mjs` and `globals.css`)
*   [AWS SDK for JavaScript v3](https://aws.amazon.com/sdk-for-javascript/) (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`)

## Getting Started

Follow these steps to set up and run the project locally.

### Prerequisites

*   Node.js (v18 or later recommended)
*   npm or yarn or pnpm or bun

### Environment Variables

This project requires the following environment variables for AWS S3 integration. Create a `.env.local` file in the root of your project and add the following:

```
AWS_REGION=your_aws_region_here
AWS_ACCESS_KEY_ID=your_aws_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key_here
S3_BUCKET_NAME=your_s3_bucket_name_here
```

Replace the placeholder values with your actual AWS credentials and S3 bucket name.
