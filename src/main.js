const { invoke } = window.__TAURI__.core;

let itemForm;
let titleInput;
let descriptionInput;
let itemIdInput;
let submitBtn;
let cancelBtn;
let formTitle;
let itemsList;

async function loadItems() {
  try {
    const items = await invoke("get_items");
    renderItems(items);
  } catch (error) {
    console.error("Failed to load items:", error);
  }
}

function renderItems(items) {
  if (items.length === 0) {
    itemsList.innerHTML = '<p class="empty-state">No items yet. Create one above!</p>';
    return;
  }

  itemsList.innerHTML = items
    .map(
      (item) => `
      <div class="item-card" data-id="${item.id}">
        <div class="item-content">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
        <div class="item-actions">
          <button class="btn-edit" onclick="editItem(${item.id}, '${escapeHtml(item.title)}', '${escapeHtml(item.description)}')">Edit</button>
          <button class="btn-delete" onclick="deleteItem(${item.id})">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function createOrUpdateItem(e) {
  e.preventDefault();

  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const id = itemIdInput.value;

  if (!title || !description) return;

  try {
    if (id) {
      await invoke("update_item", {
        id: parseInt(id),
        title,
        description,
      });
    } else {
      await invoke("create_item", { title, description });
    }

    resetForm();
    await loadItems();
  } catch (error) {
    console.error("Failed to save item:", error);
    alert("Error: " + error);
  }
}

window.editItem = function (id, title, description) {
  itemIdInput.value = id;
  titleInput.value = title;
  descriptionInput.value = description;
  submitBtn.textContent = "Update";
  cancelBtn.style.display = "inline-block";
  formTitle.textContent = "Edit Item";
  titleInput.focus();
};

window.deleteItem = async function (id) {
  if (!confirm("Are you sure you want to delete this item?")) return;

  try {
    await invoke("delete_item", { id });
    await loadItems();
  } catch (error) {
    console.error("Failed to delete item:", error);
    alert("Error: " + error);
  }
};

function resetForm() {
  itemForm.reset();
  itemIdInput.value = "";
  submitBtn.textContent = "Create";
  cancelBtn.style.display = "none";
  formTitle.textContent = "Add New Item";
}

window.addEventListener("DOMContentLoaded", () => {
  itemForm = document.querySelector("#item-form");
  titleInput = document.querySelector("#title-input");
  descriptionInput = document.querySelector("#description-input");
  itemIdInput = document.querySelector("#item-id");
  submitBtn = document.querySelector("#submit-btn");
  cancelBtn = document.querySelector("#cancel-btn");
  formTitle = document.querySelector("#form-title");
  itemsList = document.querySelector("#items-list");

  itemForm.addEventListener("submit", createOrUpdateItem);
  cancelBtn.addEventListener("click", resetForm);

  loadItems();
});
