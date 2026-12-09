use laravel::auth::Authenticated;
use laravel::inertia;
use laravel::model::create;
use laravel::prelude::*;

use crate::http::handlers::posts;
use crate::models::{Comment, CommentPolicy, Post, User};

#[laravel::input(fills = Comment)]
#[validate(authenticated)]
pub struct StoreComment {
    #[validate(required, max_length(2000))]
    pub body: String,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    post: Post,
    Valid(form): Valid<StoreComment>,
) -> laravel::Result<Redirect> {
    if !post.published && user.id != post.user_id {
        laravel::abort!(404);
    }

    create!(Comment {
        post_id: post.id,
        user_id: user.id,
        ..form
    })
    .await?;

    inertia::flash("toast", "Comment added!")?;

    Ok(redirect!(posts::show, &post))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    post: Post,
    comment: Comment,
) -> laravel::Result<Redirect> {
    if comment.post_id != post.id {
        laravel::abort!(404);
    }

    user.authorize(CommentPolicy::delete, (&comment, &post)).await?;

    comment.delete().await?;
    inertia::flash("toast", "Comment deleted.")?;

    Ok(redirect!(posts::show, &post))
}

