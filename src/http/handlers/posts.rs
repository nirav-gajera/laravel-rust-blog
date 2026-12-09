use laravel::auth::{Auth, Authenticated};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::http::handlers::dashboard;
use crate::models::{Comment, Post, PostPolicy, User};

#[laravel::query]
pub struct PostFilters {
    pub search: Option<String>,
}

#[laravel::input(fills = Post)]
#[validate(authenticated)]
pub struct StorePost {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(required)]
    pub body: String,
    #[serde(default)]
    pub published: bool,
}

#[laravel::input(fills = Post)]
#[validate(authenticated)]
pub struct UpdatePost {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(required)]
    pub body: String,
    #[serde(default)]
    pub published: bool,
}

pub async fn index(Query(filters): Query<PostFilters>) -> laravel::Result<Page> {
    let mut query = Post::query()
        .with(Post::user)
        .filter(Post::published.eq(true))
        .order_by(Post::id.desc());

    if let Some(search) = filters.search.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        query = query.filter(Post::title.contains(search) | Post::body.contains(search));
    }

    let posts = query.get().await?;

    Ok(inertia::render(
        "Posts/Index",
        props! {
            posts => posts,
            filters => props! {
                search => filters.search.unwrap_or_default(),
            },
        },
    ))
}

pub async fn create(_user: Authenticated<User>) -> Page {
    inertia::render("Posts/Create", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StorePost>,
) -> laravel::Result<Redirect> {
    let post = create!(Post {
        user_id: user.id,
        ..form
    })
    .await?;

    inertia::flash("toast", "Post created!")?;

    Ok(redirect!(show, &post))
}

pub async fn show(mut post: Post, auth: Auth<User>) -> laravel::Result<Page> {
    let viewer_id = auth.id().await?;
    if !post.published && viewer_id != Some(post.user_id) {
        laravel::abort!(404);
    }

    post.load(Post::user).await?;
    let comments = Comment::query()
        .with(Comment::user)
        .filter(Comment::post_id.eq(post.id))
        .order_by(Comment::id.asc())
        .get()
        .await?;
    let can_edit = viewer_id == Some(post.user_id);

    Ok(inertia::render(
        "Posts/Show",
        props! {
            post => post,
            comments => comments,
            canEdit => can_edit,
        },
    ))
}

pub async fn edit(Authenticated(user): Authenticated<User>, post: Post) -> laravel::Result<Page> {
    user.authorize(PostPolicy::update, &post).await?;

    Ok(inertia::render("Posts/Edit", props! { post => post }))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut post: Post,
    Valid(form): Valid<UpdatePost>,
) -> laravel::Result<Redirect> {
    user.authorize(PostPolicy::update, &post).await?;

    update!(post { ..form }).await?;
    inertia::flash("toast", "Post updated!")?;

    Ok(redirect!(show, &post))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, post: Post) -> laravel::Result<Redirect> {
    user.authorize(PostPolicy::delete, &post).await?;

    post.delete().await?;
    inertia::flash("toast", "Post deleted.")?;

    Ok(redirect!(dashboard::show))
}
