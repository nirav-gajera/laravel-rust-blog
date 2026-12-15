use laravel::http::client;
use serde::Deserialize;
use serde_json::json;

use super::AiError;
use crate::config::services::Ai;

#[derive(Deserialize)]
struct GeminiResponse {
    candidates: Option<Vec<GeminiCandidate>>,
}

#[derive(Deserialize)]
struct GeminiCandidate {
    content: Option<GeminiContent>,
}

#[derive(Deserialize)]
struct GeminiContent {
    parts: Option<Vec<GeminiPart>>,
}

#[derive(Deserialize)]
struct GeminiPart {
    text: Option<String>,
}

pub async fn generate(config: &Ai, system_prompt: &str, prompt: &str) -> Result<String, AiError> {
    let api_key = config
        .gemini_api_key
        .as_deref()
        .filter(|key| !key.trim().is_empty())
        .ok_or(AiError::MissingConfiguration("GEMINI_API_KEY"))?;
    let model = config
        .gemini_model
        .as_deref()
        .filter(|model| !model.trim().is_empty())
        .ok_or(AiError::MissingConfiguration("GEMINI_MODEL"))?;

    let url = format!("https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent");
    let response = client::post(url)
        .header("x-goog-api-key", api_key)
        .json(json!({
            "systemInstruction": { "parts": [{ "text": system_prompt }] },
            "contents": [{ "role": "user", "parts": [{ "text": prompt }] }],
            "generationConfig": { "temperature": 0.7, "maxOutputTokens": 3000 }
        }))
        .await
        .map_err(|error| AiError::Request(error.to_string()))?;

    if response.failed() {
        return Err(AiError::Request(format!("provider returned {}", response.status())));
    }

    let payload: GeminiResponse = response.json().map_err(|error| AiError::Response(error.to_string()))?;
    payload
        .candidates
        .and_then(|candidates| candidates.into_iter().next())
        .and_then(|candidate| candidate.content)
        .and_then(|content| content.parts)
        .and_then(|parts| parts.into_iter().find_map(|part| part.text))
        .filter(|content| !content.trim().is_empty())
        .ok_or_else(|| AiError::Response("provider returned no content".to_owned()))
}
