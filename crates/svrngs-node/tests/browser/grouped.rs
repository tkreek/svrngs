//! The home page's one layout: each place draws its controls, and a group keeps its identity.
use super::*;

in_chromium!(grouped_home_keeps_capabilities_and_group_identity);
async fn grouped_home_keeps_capabilities_and_group_identity(engine: Engine) {
    let relay = relay().await;
    let dir = tempfile::tempdir().unwrap();
    let (ada, group) = house(dir.path(), &relay, &signing(7)).await;
    // A second svrngs takes the driver's later half: one refuses a page past its requests a minute.
    let (again, _) = house(&dir.path().join("again"), &relay, &signing(8)).await;
    let open = drive::open_at(ada.api_addr().port(), "svrngs", "/").unwrap();
    let second = drive::open_at(again.api_addr().port(), "svrngs", "/").unwrap();
    let seen = drive(
        engine,
        "grouped.mjs",
        json!({ "open": open, "again": second, "group": group, "artifacts": repo().join("target") }),
        None,
    )
    .await;
    eprintln!("grouped home: {seen:#}");
    ada.endpoint().close().await;
    again.endpoint().close().await;
}
