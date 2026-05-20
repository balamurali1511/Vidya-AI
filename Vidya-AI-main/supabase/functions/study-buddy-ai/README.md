# Study Buddy AI Edge Function

This directory contains the Supabase Edge Function that handles Study Buddy AI requests securely.

## Setup

1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Set Groq API key in Supabase:
```bash
supabase secrets set GROQ_API_KEY=gsk_your_key_here
```

3. Deploy the function:
```bash
supabase functions deploy study-buddy-ai
```

## How It Works

- The frontend calls this Edge Function instead of Groq directly
- The function securely accesses the GROQ_API_KEY from Supabase secrets
- The API key never leaves the server
- Responses are returned to the frontend safely

## Endpoint

```
POST /functions/v1/study-buddy-ai
```

With body:
```json
{
  "mode": "serious",
  "question": "What is recursion?",
  "learningStyle": "coding",
  "weakTopics": [],
  "context": {
    "progress": 45,
    "timeSpentMinutes": 30
  }
}
```

Returns:
```json
{
  "response": "Here's how recursion works..."
}
```
