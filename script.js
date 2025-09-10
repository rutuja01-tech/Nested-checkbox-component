// script.js
const data = [
    {
        id: 'all',
        label: 'Select All',
        type: 'parent',
        children: [
            {
                id: 'fruits',
                label: 'Fruits',
                type: 'category',
                children: [
                    { id: 'apple', label: 'Apple', type: 'item', checked: false },
                    { id: 'banana', label: 'Banana', type: 'item', checked: false },
                    { id: 'orange', label: 'Orange', type: 'item', checked: false }
                ]
            },
            {
                id: 'vegetables',
                label: 'Vegetables',
                type: 'category',
                children: [
                    { id: 'carrot', label: 'Carrot', type: 'item', checked: false },
                    { id: 'broccoli', label: 'Broccoli', type: 'item', checked: false },
                    { id: 'cucumber', label: 'Cucumber', type: 'item', checked: false }
                ]
            }
        ]
    }
];
// script.js (append to previous content)

const appDiv = document.getElementById('app');

function createCheckbox(item, level = 0) {
    const div = document.createElement('div');
    div.classList.add('checkbox-item', `level-${level}`);
    if (item.type === 'category' || item.type === 'parent') {
        div.classList.add('is-parent');
    }

    const label = document.createElement('label');
    label.classList.add('checkbox-label');

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = item.id;
    input.checked = item.checked || false; // Set initial checked state
    input.dataset.type = item.type; // Store type for easy access

    label.appendChild(input);
    label.append(item.label);
    div.appendChild(label);

    // Recursively add children
    if (item.children && item.children.length > 0) {
        const childrenDiv = document.createElement('div');
        childrenDiv.classList.add('checkbox-children');
        item.children.forEach(child => {
            childrenDiv.appendChild(createCheckbox(child, level + 1));
        });
        div.appendChild(childrenDiv);
    }

    return div;
}

// Render the initial structure
data.forEach(rootItem => {
    appDiv.appendChild(createCheckbox(rootItem));
});
// script.js (append to previous content)

// Helper function to find an item in the data structure
function findItem(id, items = data) {
    for (const item of items) {
        if (item.id === id) {
            return item;
        }
        if (item.children) {
            const found = findItem(id, item.children);
            if (found) return found;
        }
    }
    return null;
}

// Helper to get all child checkboxes (DOM elements)
function getChildCheckboxes(parentCheckbox) {
    const parentDiv = parentCheckbox.closest('.checkbox-item');
    if (!parentDiv) return [];
    return Array.from(parentDiv.querySelectorAll('.checkbox-children input[type="checkbox"]'));
}

// Helper to update the state of a parent checkbox (DOM and data)
function updateParentState(parentItem, parentCheckboxElement) {
    if (!parentItem || !parentCheckboxElement || !parentItem.children) return;

    const childCheckboxes = getChildCheckboxes(parentCheckboxElement);
    const checkedChildren = childCheckboxes.filter(cb => cb.checked);

    if (checkedChildren.length === 0) {
        parentCheckboxElement.checked = false;
        parentCheckboxElement.indeterminate = false;
        parentItem.checked = false; // Update data model
    } else if (checkedChildren.length === childCheckboxes.length) {
        parentCheckboxElement.checked = true;
        parentCheckboxElement.indeterminate = false;
        parentItem.checked = true; // Update data model
    } else {
        parentCheckboxElement.checked = false;
        parentCheckboxElement.indeterminate = true;
        parentItem.checked = false; // In indeterminate state, parent itself isn't fully "checked"
    }
    // Update data model for indeterminate state (optional, but good for tracking)
    parentItem.indeterminate = parentCheckboxElement.indeterminate;

    // Propagate upwards: find the grandparent and update its state
    const grandparentDiv = parentCheckboxElement.closest('.checkbox-children')?.closest('.checkbox-item');
    if (grandparentDiv) {
        const grandparentCheckbox = grandparentDiv.querySelector('input[type="checkbox"]');
        const grandparentItem = findItem(grandparentCheckbox.id);
        updateParentState(grandparentItem, grandparentCheckbox);
    }
}

// Main event listener for all checkboxes
appDiv.addEventListener('change', (event) => {
    const targetCheckbox = event.target;
    if (targetCheckbox.type !== 'checkbox') return;

    const itemId = targetCheckbox.id;
    const item = findItem(itemId);

    if (!item) return;

    item.checked = targetCheckbox.checked; // Update the data model

    // Downward propagation: update children if it's a parent/category
    if (item.children) {
        const childCheckboxes = getChildCheckboxes(targetCheckbox);
        childCheckboxes.forEach(childCb => {
            childCb.checked = targetCheckbox.checked;
            const childItem = findItem(childCb.id);
            if (childItem) childItem.checked = targetCheckbox.checked; // Update child data model
        });
    }

    // Upward propagation: update parent/ancestor states
    const parentDiv = targetCheckbox.closest('.checkbox-children')?.closest('.checkbox-item');
    if (parentDiv) {
        const parentCheckbox = parentDiv.querySelector('input[type="checkbox"]');
        const parentItem = findItem(parentCheckbox.id);
        updateParentState(parentItem, parentCheckbox);
    }
});

// Initial state calculation on load
// This ensures 'Select All' and categories are correctly set up on page load
// especially if some items in `data` were initially checked.
function initializeCheckboxStates() {
    // Start from the bottom-most items and work up
    const allCheckboxes = Array.from(appDiv.querySelectorAll('input[type="checkbox"]')).reverse();

    allCheckboxes.forEach(checkbox => {
        const item = findItem(checkbox.id);
        if (item && (item.type === 'category' || item.type === 'parent')) {
            updateParentState(item, checkbox);
        }
    });
}

initializeCheckboxStates();