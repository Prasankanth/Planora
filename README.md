# PLANORA - Starter Kit (Phases 1-4 core)
Plan Smarter. Learn Better. Score Higher.

This starter is a WORKING vertical slice: register/login, subjects, real file upload to disk,
PDF text extraction, Nora chat over your own notes (simple RAG), question prediction, and
2/5/10/16-mark answers. Everything else in your big prompt is built by repeating the same
pattern (see Roadmap).

## 1. Install these tools (once)
| Tool | Version | Why |
|---|---|---|
| JDK | 17 or 21 (Temurin) | runs Spring Boot |
| IntelliJ IDEA Community | latest | edit/run backend (Maven is built in) |
| PostgreSQL | 15+ | database |
| Node.js | 20 LTS or newer | runs React |
| VS Code | latest | edit frontend |
| Git | latest | GitHub |
| Postman (optional) | - | test the API without the frontend |

## 2. Get a free AI key
Easiest free option: Google AI Studio (aistudio.google.com) -> "Get API key".
Groq (console.groq.com) is another free option. In the provider's docs, check the CURRENT model name.
Any OpenAI-compatible provider works: you only change AI_BASE_URL, AI_API_KEY, AI_MODEL.

## 3. Run the backend
1. Create a PostgreSQL database named `planora` (or update the datasource URL below).
2. Open the `backend` folder in IntelliJ (it imports Maven automatically; enable Lombok annotation processing if asked).
3. Run > Edit Configurations > PlanoraApplication > Environment variables:
   `DB_USER=postgres;DB_PASSWORD=...;AI_API_KEY=...;AI_MODEL=<current model name>;JWT_SECRET=<long random text>`
4. Click Run. Tables are created automatically. Backend: http://localhost:8080

## 4. Run the frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173, register, create a subject, upload a PDF, then ask Nora.

## 5. How everything is connected
```
Browser (React :5173)
   | axios  + "Authorization: Bearer <JWT>"          (src/api.ts)
   v
Spring Boot (:8080)
   JwtFilter -> who is this student?                  (config/JwtFilter.java)
   Controller -> Service -> Repository -> MySQL       (controller/, service/, repo/)
   FileController -> saves file in uploads/<userId>/  (real disk storage)
   DocumentService -> PDFBox -> text with [Page N]    (service/DocumentService.java)
   NoraService -> find best text chunks -> AiService  (service/NoraService.java)
   AiService -> HTTPS -> AI provider                  (service/AiService.java, API key stays here)
```

## 6. How the AI is linked (RAG in 4 steps)
1. UPLOAD: PDF text is extracted and stored in `study_file.extracted_text`.
2. RETRIEVE: for a question, `topChunks()` splits pages into chunks and ranks them by keyword matches.
3. AUGMENT: the best chunks are pasted into the prompt as CONTEXT with file name + page.
4. GENERATE: `AiService.chat()` sends the prompt to the LLM; the answer plus sources go to React.

Prediction works the same way: the prompt forbids inventing question frequency and asks for JSON.

## 7. API list
| Method | URL | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | get a JWT |
| GET/POST/DELETE | /api/subjects | subjects |
| GET/POST | /api/files | list / upload (multipart: file, subjectId, category) |
| GET/DELETE | /api/files/{id}/download, /api/files/{id} | download / delete |
| POST | /api/nora/chat | {message, subjectId} |
| POST | /api/nora/predict | {subjectId} |
| POST | /api/nora/answer | {question, marks} |

## 8. Roadmap (do one per week - each one repeats the same 5 steps)
Pattern: Entity -> Repository -> Service -> Controller -> React page.
1. Units + folders (entity Unit linked to Subject).
2. Study Planner: StudyPlan + StudyTask entities; ask the LLM for JSON tasks like predict() does.
3. Mock tests: MockTest + TestQuestion + TestResult; auto-grade MCQs in the service.
4. Flashcards + spaced repetition (store nextReviewDate, double the gap when correct).
5. Study sessions + Pomodoro timer (React setInterval, save the session to backend) -> Analytics charts.
6. Notifications (Spring @Scheduled job).
7. Real embeddings (embedding API + store vectors; later pgvector/Qdrant) to replace keyword retrieval.
8. DOCX/PPTX text (Apache POI), OCR for images, forgot-password email, Google login, cloud storage (S3), tests, Docker.

## 9. Common errors
- 403 on every call: token missing/expired -> login again.
- "AI key is not configured": set AI_API_KEY and restart the backend.
- AI error 404/400: model name is wrong or retired -> check provider docs.
- Database authentication error: check DB_USER and DB_PASSWORD.
- CORS error: check CORS_ALLOWED_ORIGINS for the frontend origin.
- Scanned PDFs show "text not readable": they are images and need OCR.

## 10. Deploy to Render and Neon
1. Create a PostgreSQL project in Neon and copy its connection details. Use a JDBC URL in the form `jdbc:postgresql://<host>/<database>?sslmode=require`.
2. Push this repository to GitHub and create a Render Blueprint from `render.yaml`.
3. When prompted, set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` from Neon. Render generates `JWT_SECRET`.
4. The Blueprint deploys `planora-backend` and `planora-frontend` on Render's free plans. The frontend points to the backend and CORS is restricted to the frontend URL.
5. Add `AI_API_KEY` to the backend's Render environment if Nora's AI features are needed.

Render's free backend filesystem is ephemeral: uploaded files may be lost when the service restarts or redeploys. The database remains in Neon.
