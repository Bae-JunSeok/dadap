# API Test Examples

This document provides examples for testing the API endpoints using Postman or a similar tool.

**Note:** Most endpoints require authentication. Make sure to include an `Authorization` header with a valid JWT token (e.g., `Authorization: Bearer <your_token>`).

---

## Auth

### 1. Signup

- **POST** `/auth/signup`

**Request Body:**
```json
{
    "email": "test@example.com",
    "password": "password123",
    "nickname": "tester"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/signup \
-H "Content-Type: application/json" \
-d 
{
    "email": "test@example.com",
    "password": "password123",
    "nickname": "tester"
}
```

---


### 2. Login

- **POST** `/auth/login`

**Request Body:**
```json
{
    "email": "test@example.com",
    "password": "password123"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/login \
-H "Content-Type: application/json" \
-d 
{
    "email": "test@example.com",
    "password": "password123"
}
```

---


### 3. Reissue Token

- **POST** `/auth/reissue`

**Note:** This endpoint requires a `refresh` cookie obtained during login.

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/reissue \
-H "Cookie: refresh=<your_refresh_token>"
```

---


### 4. Logout

- **POST** `/auth/logout`

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/logout \
-H "Authorization: Bearer <your_access_token>"
```

---


### 5. Request Password Reset

- **POST** `/auth/password/reset`

**Request Body:**
```json
{
    "email": "test@example.com"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/password/reset \
-H "Content-Type: application/json" \
-d 
{
    "email": "test@example.com"
}
```

---


### 6. Confirm Password Reset

- **POST** `/auth/password/reset-confirm`

**Request Body:**
```json
{
    "email": "test@example.com",
    "code": "123456"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/password/reset-confirm \
-H "Content-Type: application/json" \
-d 
{
    "email": "test@example.com",
    "code": "123456"
}
```

---


### 7. GitHub Login

- **POST** `/auth/github/doLogin`

**Request Body:**
```json
{
    "code": "github_auth_code"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/github/doLogin \
-H "Content-Type: application/json" \
-d 
{
    "code": "github_auth_code"
}
```

---


### 8. Google Login

- **POST** `/auth/google/doLogin`

**Request Body:**
```json
{
    "code": "google_auth_code"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/auth/google/doLogin \
-H "Content-Type: application/json" \
-d 
{
    "code": "google_auth_code"
}
```
---

## Interviews

### 1. Create Interview

- **POST** `/api/interviews`

**Request Body:**
```json
{
    "interviewType": "CS",
    "runMode": "PRACTICE",
    "categoryId": 1,
    "portfolioId": null,
    "targetQuestionCount": 10,
    "optionJson": "{}"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/interviews \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <your_access_token>" \
-d 
{
    "interviewType": "CS",
    "runMode": "PRACTICE",
    "categoryId": 1,
    "targetQuestionCount": 10
}
```

---


### 2. Get Next Question

- **POST** `/api/interviews/{interviewId}/next-question`

**cURL:**
```bash
curl -X POST http://localhost:8080/api/interviews/1/next-question \
-H "Authorization: Bearer <your_access_token>"
```

---


### 3. Get Interview Turns

- **GET** `/api/interviews/{interviewId}/turns`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/interviews/1/turns \
-H "Authorization: Bearer <your_access_token>"
```

---


### 4. Upload Audio

- **POST** `/api/interviews/{interviewId}/turns/{turnId}/upload-audio`

**Note:** This is a multipart/form-data request. In Postman, use the "form-data" tab in the body, and select "File" for the `audioFile` key.

**cURL:**
```bash
curl -X POST http://localhost:8080/api/interviews/1/turns/1/upload-audio \
-H "Authorization: Bearer <your_access_token>" \
-F "audioFile=@/path/to/your/audio.mp3"
```

---


### 5. Upload Video

- **POST** `/api/interviews/{interviewId}/turns/{turnId}/upload-video`

**Note:** This is a multipart/form-data request.

**cURL:**
```bash
curl -X POST http://localhost:8080/api/interviews/1/turns/1/upload-video \
-H "Authorization: Bearer <your_access_token>" \
-F "videoFile=@/path/to/your/video.mp4"
```

---


### 6. Analyze Audio

- **POST** `/api/interviews/{interviewId}/turns/{turnId}/analyze-audio`

**cURL:**
```bash
curl -X POST http://localhost:8080/api/interviews/1/turns/1/analyze-audio \
-H "Authorization: Bearer <your_access_token>"
```

---


### 7. Analyze Video

- **POST** `/api/interviews/{interviewId}/turns/{turnId}/analyze-video`

**cURL:**
```bash
curl -X POST http://localhost:8080/api/interviews/1/turns/1/analyze-video \
-H "Authorization: Bearer <your_access_token>"
```

---


### 8. Get Analysis Job Status

- **GET** `/api/analysis-jobs/{jobId}`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/analysis-jobs/1 \
-H "Authorization: Bearer <your_access_token>"
```

---


### 9. Get Report

- **GET** `/api/interviews/{interviewId}/report`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/interviews/1/report \
-H "Authorization: Bearer <your_access_token>"
```

---


### 10. Generate Report

- **POST** `/api/interviews/{interviewId}/report/generate`

**cURL:**
```bash
curl -X POST http://localhost:8080/api/interviews/1/report/generate \
-H "Authorization: Bearer <your_access_token>"
```

---

## Learning

### 1. Get Questions

- **GET** `/learning/questions`

**Query Parameters:**
- `categoryId` (optional)
- `page` (default: 0)
- `size` (default: 20)

**cURL:**
```bash
# With category
curl -X GET "http://localhost:8080/learning/questions?categoryId=1&page=0&size=10"

# Without category
curl -X GET "http://localhost:8080/learning/questions"
```

---


### 2. Get Question Detail

- **GET** `/learning/questions/{questionId}`

**cURL:**
```bash
curl -X GET http://localhost:8080/learning/questions/1
```

---
## Storage (Test)

### 1. Presign for Download (Test)

- **POST** `/api/storage/test/presign-download`

**Request Body:**
```json
{
    "key": "interviews/1/video/1.mp4"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/storage/test/presign-download \
-H "Content-Type: application/json" \
-d 
{
    "key": "interviews/1/video/1.mp4"
}
```

---


### 2. Upload Video (Test)

- **POST** `/api/storage/test/upload-video`

**Note:** This is a multipart/form-data request with query parameters.

**cURL:**
```bash
curl -X POST "http://localhost:8080/api/storage/test/upload-video?interviewId=1&turnIndex=1" \
-F "videoFile=@/path/to/your/video.mp4"
```

---


### 3. Upload Audio (Test)

- **POST** `/api/storage/test/upload-audio`

**Note:** This is a multipart/form-data request with query parameters.

**cURL:**
```bash
curl -X POST "http://localhost:8080/api/storage/test/upload-audio?interviewId=1&turnIndex=1" \
-F "audioFile=@/path/to/your/audio.mp3"
```
---

## General Test Endpoints

This section includes endpoints from `TestController` for verifying error handling and response formats.

- **GET** `/api/test/success` - Basic success response.
- **GET** `/api/test/success-message` - Success with custom message.
- **POST** `/api/test/created` - 201 Created response.
- **DELETE** `/api/test/no-content` - 204 No Content response.
- **GET** `/api/test/bad-request` - Triggers 400 Bad Request.
- **GET** `/api/test/not-found` - Triggers 404 Not Found.
- **GET** `/api/test/conflict` - Triggers 409 Conflict.
- **GET** `/api/test/type-mismatch/{id}` - Triggers 400 on type mismatch (e.g., use a string for `{id}`).
- **GET** `/api/test/server-error` - Triggers 500 Internal Server Error.

### Validation Test

- **POST** `/api/test/validation`

**Request Body (Valid):**
```json
{
    "email": "correct@email.com",
    "nickname": "valid"
}
```

**Request Body (Invalid):**
```json
{
    "email": "invalid-email",
    "nickname": "n"
}
```
