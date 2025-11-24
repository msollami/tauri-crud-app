use serde::{Deserialize, Serialize};
use std::sync::Mutex;

#[derive(Debug, Clone, Serialize, Deserialize)]
struct Item {
    id: u32,
    title: String,
    description: String,
}

#[derive(Default)]
struct AppState {
    items: Mutex<Vec<Item>>,
    next_id: Mutex<u32>,
}

#[tauri::command]
fn get_items(state: tauri::State<AppState>) -> Result<Vec<Item>, String> {
    let items = state.items.lock().map_err(|e| e.to_string())?;
    Ok(items.clone())
}

#[tauri::command]
fn create_item(
    title: String,
    description: String,
    state: tauri::State<AppState>,
) -> Result<Item, String> {
    let mut items = state.items.lock().map_err(|e| e.to_string())?;
    let mut next_id = state.next_id.lock().map_err(|e| e.to_string())?;

    let item = Item {
        id: *next_id,
        title,
        description,
    };

    *next_id += 1;
    items.push(item.clone());

    Ok(item)
}

#[tauri::command]
fn update_item(
    id: u32,
    title: String,
    description: String,
    state: tauri::State<AppState>,
) -> Result<Item, String> {
    let mut items = state.items.lock().map_err(|e| e.to_string())?;

    let item = items
        .iter_mut()
        .find(|i| i.id == id)
        .ok_or("Item not found")?;

    item.title = title;
    item.description = description;

    Ok(item.clone())
}

#[tauri::command]
fn delete_item(id: u32, state: tauri::State<AppState>) -> Result<(), String> {
    let mut items = state.items.lock().map_err(|e| e.to_string())?;

    let index = items
        .iter()
        .position(|i| i.id == id)
        .ok_or("Item not found")?;

    items.remove(index);
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::default())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_items,
            create_item,
            update_item,
            delete_item
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
