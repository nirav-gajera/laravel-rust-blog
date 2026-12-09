use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::ValidRequest;

use crate::http::handlers::dashboard;
use crate::models::User;

#[laravel::query]
pub struct AuthQuery {
    pub redirect: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
    pub redirect: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct Register {
    #[validate(required, max_length(255))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
    pub redirect: Option<String>,
}

fn safe_redirect(target: Option<&str>) -> Option<&str> {
    target.filter(|path| path.starts_with('/') && !path.starts_with("//"))
}

#[laravel::auth::page(login)]
pub async fn show_login(Query(query): Query<AuthQuery>) -> Page {
    inertia::render(
        "Auth/Login",
        props! {
            redirect => safe_redirect(query.redirect.as_deref()),
        },
    )
}

pub async fn login(auth: Auth<User>, login: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", login.email, login.request().ip());

    rate_limit::check(&key, limit).await??;

    if let Err(error) = auth
        .attempt(&login.email, &login.password)
        .remember(login.remember)
        .await
    {
        rate_limit::hit(&key, limit).await?;
        return Err(error);
    }

    rate_limit::clear(&key).await?;
    inertia::flash("toast", "Welcome back!")?;

    if let Some(target) = safe_redirect(login.redirect.as_deref()) {
        return Ok(Redirect::to(target));
    }

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn show_register(Query(query): Query<AuthQuery>) -> Page {
    inertia::render(
        "Auth/Register",
        props! {
            redirect => safe_redirect(query.redirect.as_deref()),
        },
    )
}

pub async fn register(auth: Auth<User>, Valid(form): Valid<Register>) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
    })
    .await?;

    auth.login(&user).await?;
    inertia::flash("toast", "Account created!")?;

    if let Some(target) = safe_redirect(form.redirect.as_deref()) {
        return Ok(Redirect::to(target));
    }

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();
    inertia::flash("toast", "You have been signed out.")?;

    Ok(Redirect::to("/"))
}
