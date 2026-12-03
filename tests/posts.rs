use app::models::{Post, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_can_view_published_posts_but_not_drafts(app: Application) -> laravel::Result<()> {
    let author = User::factory().create().await?;
    let published = Post::factory().for_(Post::user, &author).create().await?;
    let draft = Post::factory()
        .for_(Post::user, &author)
        .draft()
        .create()
        .await?;

    app.get("/posts")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Posts/Index");

    app.get(&format!("/posts/{}", published.id))
        .await
        .assert_ok()
        .assert_inertia()
        .component("Posts/Show");

    app.get(&format!("/posts/{}", draft.id))
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn authenticated_users_can_create_update_and_delete_posts(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/posts")
        .acting_as(&user)
        .form([
            ("title", "Learning Laravel for Rust"),
            ("body", "Building a full-stack CRUD demo."),
            ("published", "true"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "posts",
        json!({
            "user_id": user.id,
            "title": "Learning Laravel for Rust",
        }),
    )
    .await;

    let post = Post::query()
        .filter(Post::user_id.eq(user.id))
        .first()
        .await?
        .expect("post should exist");

    app.put(&format!("/posts/{}", post.id))
        .acting_as(&user)
        .form([
            ("title", "Updated Title"),
            ("body", "Updated body content."),
            ("published", "true"),
        ])
        .await
        .assert_redirect_to(&format!("/posts/{}", post.id));

    app.assert_database_has(
        "posts",
        json!({
            "id": post.id,
            "title": "Updated Title",
        }),
    )
    .await;

    app.delete(&format!("/posts/{}", post.id))
        .acting_as(&user)
        .await
        .assert_redirect_to("/dashboard");

    app.assert_database_missing("posts", json!({ "id": post.id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn users_cannot_modify_another_users_post(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    let post = Post::factory().for_(Post::user, &owner).create().await?;

    app.get(&format!("/posts/{}/edit", post.id))
        .acting_as(&other)
        .await
        .assert_forbidden();

    app.put(&format!("/posts/{}", post.id))
        .acting_as(&other)
        .form([("title", "Hijacked"), ("body", "Nope")])
        .await
        .assert_forbidden();

    app.delete(&format!("/posts/{}", post.id))
        .acting_as(&other)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn post_creation_validates_required_fields(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/posts")
        .acting_as(&user)
        .form([("title", ""), ("body", "")])
        .await
        .assert_invalid(&["title", "body"]);

    Ok(())
}

