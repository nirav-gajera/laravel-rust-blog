use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{Post, User};

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let posts = Post::query()
        .filter(Post::user_id.eq(user.id))
        .order_by(Post::id.desc())
        .get()
        .await?;

    let published_count = posts.iter().filter(|post| post.published).count();
    let draft_count = posts.len() - published_count;

    Ok(inertia::render(
        "Dashboard",
        props! {
            posts => &posts,
            stats => props! {
                total => posts.len(),
                published => published_count,
                drafts => draft_count,
            },
        },
    ))
}
