use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct Ai {
    #[env("AI_DRIVER")]
    pub driver: String,
    #[env("GEMINI_MODEL")]
    pub gemini_model: Option<String>,
    #[env("GEMINI_API_KEY")]
    pub gemini_api_key: Option<String>,
    #[env("OPENAI_MODEL")]
    pub openai_model: Option<String>,
    #[env("OPENAI_API_KEY")]
    pub openai_api_key: Option<String>,
}
