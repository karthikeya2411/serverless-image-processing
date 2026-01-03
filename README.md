
# Serverless Image Processing Platform

This project is a React-based image processing tool inspired by the SRM project report. It uses AWS-style branding and Gemini AI for image analysis.

## Local Setup

1. **Prerequisites**: Ensure you have [Node.js](https://nodejs.org/) installed.
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Environment Variable**:
   Create a `.env` file in the root directory:
   ```env
   API_KEY=your_google_gemini_api_key
   ```
4. **Run Development Server**:
   ```bash
   npm run dev
   ```
5. **Open in Browser**: Navigate to `http://localhost:5173`.

## Features
- User Authentication UI (Mock)
- Image Upload and Canvas Rendering
- 50% Resizing & Center Cropping
- Dynamic Watermarking
- AI-Powered Image Analysis (Gemini 3 Flash)
- Results Download
