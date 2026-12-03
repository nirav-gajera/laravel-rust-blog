use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{auth, dashboard, posts, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route.get("/posts", posts::index);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);
        route.get("/dashboard", dashboard::show);

        route.get("/posts/create", posts::create);
        route.post("/posts", posts::store);
        route.get("/posts/{post}/edit", posts::edit);
        route.put("/posts/{post}", posts::update);
        route.patch("/posts/{post}", posts::update);
        route.delete("/posts/{post}", posts::destroy);
    });

    route.get("/posts/{post}", posts::show);

    route.fallback(async || laravel::abort(404));
}
