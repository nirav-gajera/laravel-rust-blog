use app::models::{Comment, Post, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_can_view_comments_on_published_posts(app: Application) -> laravel::Result<()> {
    let author = User::factory().create().await?;
    let commenter = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &author).create().await?;
    Comment::factory()
        .for_(Comment::post, &post)
        .for_(Comment::user, &commenter)
        .create()
        .await?;

    app.get(format!("/posts/{}", post.id))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Posts/Show")
        .has("comments");

    Ok(())
}

#[laravel::test]
async fn guests_cannot_add_comments_and_are_redirected_to_login(app: Application) -> laravel::Result<()> {
    let author = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &author).create().await?;

    app.post(format!("/posts/{}/comments", post.id))
        .form([("body", "Guest comment")])
        .await
        .assert_redirect_to("/login");

    app.assert_database_missing("comments", json!({ "post_id": post.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn login_and_register_with_redirect_return_to_the_post(app: Application) -> laravel::Result<()> {
    let author = User::factory().create().await?;
    let reader = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &author).create().await?;
    let target = format!("/posts/{}", post.id);

    app.post("/login")
        .form([
            ("email", reader.email.as_str()),
            ("password", "password"),
            ("redirect", target.as_str()),
        ])
        .await
        .assert_redirect_to(&target);

    app.post("/register")
        .form([
            ("name", "New Reader"),
            ("email", "new-reader@example.com"),
            ("password", "secret-password"),
            ("password_confirmation", "secret-password"),
            ("redirect", target.as_str()),
        ])
        .await
        .assert_redirect_to(&target);

    Ok(())
}

#[laravel::test]
async fn authenticated_users_can_add_and_delete_comments(app: Application) -> laravel::Result<()> {
    let author = User::factory().create().await?;
    let commenter = User::factory().create().await?;
    let other = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &author).create().await?;

    app.post(format!("/posts/{}/comments", post.id))
        .acting_as(&commenter)
        .form([("body", "Great post on Rust!")])
        .await
        .assert_redirect_to(format!("/posts/{}", post.id));

    app.assert_database_has(
        "comments",
        json!({
            "post_id": post.id,
            "user_id": commenter.id,
            "body": "Great post on Rust!",
        }),
    )
    .await;

    let comment = Comment::query()
        .filter(Comment::post_id.eq(post.id))
        .first()
        .await?
        .expect("comment should exist");

    app.delete(format!("/posts/{}/comments/{}", post.id, comment.id))
        .acting_as(&other)
        .await
        .assert_forbidden();

    app.delete(format!("/posts/{}/comments/{}", post.id, comment.id))
        .acting_as(&commenter)
        .await
        .assert_redirect_to(format!("/posts/{}", post.id));

    app.assert_database_missing("comments", json!({ "id": comment.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn comment_creation_validates_body_and_blocks_other_users_drafts(app: Application) -> laravel::Result<()> {
    let author = User::factory().create().await?;
    let other = User::factory().create().await?;
    let published = Post::factory().for_(Post::user, &author).create().await?;
    let draft = Post::factory().for_(Post::user, &author).draft().create().await?;

    app.post(format!("/posts/{}/comments", published.id))
        .acting_as(&other)
        .form([("body", "")])
        .await
        .assert_invalid(&["body"]);

    app.post(format!("/posts/{}/comments", draft.id))
        .acting_as(&other)
        .form([("body", "Cannot comment on draft")])
        .await
        .assert_not_found();

    Ok(())
}
