use laravel::prelude::*;
use laravel::validation::invalid;

use crate::config::services::Ai;
use crate::services::ai::AiService;

#[laravel::input]
pub struct GeneratePostRequest {
    pub prompt: String,
}

#[derive(serde::Serialize)]
pub struct GeneratePostResponse {
    pub content: String,
}

pub async fn generate(request: Request) -> laravel::Result<Json<GeneratePostResponse>> {
    let input: GeneratePostRequest = request.json()?;
    let prompt = input.prompt.trim();
    if prompt.len() < 3 {
        invalid!(prompt => "Please provide at least 3 characters for the topic.");
    }
    if prompt.len() > 2000 {
        invalid!(prompt => "The topic may not be longer than 2000 characters.");
    }

    let service = AiService::new(laravel::config().section::<Ai>().clone());
    let content = match service.generate(prompt).await {
        Ok(content) => content,
        Err(error) => {
            tracing::error!(error = %error, "AI post body generation failed");
            laravel::abort!(502, "AI content generation is temporarily unavailable.");
        }
    };

    Ok(Json(GeneratePostResponse { content }))
}
