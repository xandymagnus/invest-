const DEFAULT_LABEL_COLOR = "#3b82f6";
let fallbackLabelId = 0;

// Crypto infos
function createLabelId() {
    if (
        typeof globalThis.crypto !== "undefined"
        && typeof globalThis.crypto.randomUUID === "function"
    ) {
        return globalThis.crypto.randomUUID();
    }

    fallbackLabelId += 1;
    return `label-${Date.now()}-${fallbackLabelId}`;
}

// Defensive Programming: Name validation, String treatment  
export function isValidLabelName(name) {
    return typeof name === "string" && name.trim().length > 0;
}

export function isValidLabelColor(color) {
    return typeof color === "string" && /^#[\da-f]{6}$/i.test(color);
}

export function isLabelNameAvailable(labels, name, exceptId = null) {
    if (!isValidLabelName(name)) {
        return false;
    }

    const normalizedName = name.trim().toLocaleLowerCase();
    return !labels.some(label =>
        label.id !== exceptId
        && label.name.trim().toLocaleLowerCase() === normalizedName
    );
}

// Config the label
export function createLabel(labels, name, color = DEFAULT_LABEL_COLOR) {
    if (
        !isValidLabelName(name)
        || !isValidLabelColor(color)
        || !isLabelNameAvailable(labels, name)
    ) {
        return null;
    }

    return {
        id: createLabelId(),
        name: name.trim(),
        color
    };
}

// Use the identifier to update
export function updateLabel(labels, id, name, color) {
    if (
        !isValidLabelName(name)
        || !isValidLabelColor(color)
        || !isLabelNameAvailable(labels, name, id)
    ) {
        return null;
    }

    const label = labels.find(item => item.id === id);
    if (!label) {
        return null;
    }

    label.name = name.trim();
    label.color = color;
    return label;
}

// In this apliccation logic, the label cannot be deleted if linked to any transaction. (more informations on docs)
export function isLabelInUse(transactions, id) {
    return transactions.some(transaction =>
        Array.isArray(transaction.labelIds) && transaction.labelIds.includes(id)
    );
}

// Remove label
export function removeLabel(labels, id) {
    const labelIndex = labels.findIndex(label => label.id === id);
    if (labelIndex === -1) {
        return null;
    }

    return labels.splice(labelIndex, 1)[0];
}