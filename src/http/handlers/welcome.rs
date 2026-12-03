use laravel::inertia::{self, Page, props};

use crate::models::Post;

pub async fn show() -> laravel::Result<Page> {
    let recent_posts = Post::query()
        .with(Post::user)
        .filter(Post::published.eq(true))
        .order_by(Post::id.desc())
        .limit(5)
        .get()
        .await?;

    Ok(inertia::render(
        "Welcome",
        props! {
            laravelVersion => laravel::VERSION,
            recentPosts => recent_posts,
        },
    ))
}
