use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_from_dashboard_to_login(app: Application) -> laravel::Result<()> {
    app.get("/dashboard").await.assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn users_can_register_and_are_redirected_to_dashboard(
    app: Application,
) -> laravel::Result<()> {
    app.post("/register")
        .form([
            ("name", "Alice Example"),
            ("email", "alice@example.com"),
            ("password", "secret-password"),
            ("password_confirmation", "secret-password"),
        ])
        .await
        .assert_redirect_to("/dashboard");

    app.assert_database_has(
        "users",
        json!({
            "name": "Alice Example",
            "email": "alice@example.com",
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn users_can_login_and_logout(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/dashboard");

    app.post("/logout")
        .acting_as(&user)
        .await
        .assert_redirect_to("/");

    Ok(())
}

#[laravel::test]
async fn login_fails_with_invalid_password(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.post("/login")
        .form([("email", user.email.as_str()), ("password", "wrong-pass")])
        .await
        .assert_invalid(&["email"]);

    Ok(())
}

