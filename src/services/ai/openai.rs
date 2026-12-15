use laravel::http::client;
use serde::Deserialize;
use serde_json::json;

use super::AiError;
use crate::config::services::Ai;

#[derive(Deserialize)]
struct OpenAiResponse {
    choices: Option<Vec<OpenAiChoice>>,
}

#[derive(Deserialize)]
struct OpenAiChoice {
    message: Option<OpenAiMessage>,
}

#[derive(Deserialize)]
struct OpenAiMessage {
    content: Option<String>,
}

pub async fn generate(config: &Ai, system_prompt: &str, prompt: &str) -> Result<String, AiError> {
    let api_key = config
        .openai_api_key
        .as_deref()
        .filter(|key| !key.trim().is_empty())
        .ok_or(AiError::MissingConfiguration("OPENAI_API_KEY"))?;
    let model = config
        .openai_model
        .as_deref()
        .filter(|model| !model.trim().is_empty())
        .ok_or(AiError::MissingConfiguration("OPENAI_MODEL"))?;

    let response = client::post("https://api.openai.com/v1/chat/completions")
        .token(api_key)
        .json(json!({
            "model": model,
            "messages": [
                { "role": "system", "content": system_prompt },
                { "role": "user", "content": prompt }
            ],
            "temperature": 0.7,
            "max_tokens": 3000
        }))
        .await
        .map_err(|error| AiError::Request(error.to_string()))?;

    if response.failed() {
        return Err(AiError::Request(format!("provider returned {}", response.status())));
    }

    let payload: OpenAiResponse = response.json().map_err(|error| AiError::Response(error.to_string()))?;
    payload
        .choices
        .and_then(|choices| choices.into_iter().next())
        .and_then(|choice| choice.message)
        .and_then(|message| message.content)
        .filter(|content| !content.trim().is_empty())
        .ok_or_else(|| AiError::Response("provider returned no content".to_owned()))
}
