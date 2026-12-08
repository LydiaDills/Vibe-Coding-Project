// ==========================================
// CHARACTER PALETTE STUDIO
// Complete JavaScript
// ==========================================


// ==========================================
// 1. HTML ELEMENTS
// ==========================================

const palette = document.getElementById("palette");
const paletteTitle = document.getElementById("palette-title");
const paletteDescription = document.getElementById("palette-description");
const colorCount = document.getElementById("color-count");

const characterSearch = document.getElementById("character-search");
const searchBtn = document.getElementById("search-btn");
const searchStatus = document.getElementById("search-status");

const fileInput = document.getElementById("file-input");
const uploadArea = document.getElementById("upload-area");

const imageUrlInput = document.getElementById("image-url");
const loadUrlBtn = document.getElementById("load-url-btn");

const themeSelect = document.getElementById("theme-select");
const moodSelect = document.getElementById("mood-select");

const hueSlider = document.getElementById("hue-slider");
const saturationSlider = document.getElementById("saturation-slider");
const brightnessSlider = document.getElementById("brightness-slider");

const resetBtn = document.getElementById("reset-btn");
const generateBtn = document.getElementById("generate-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const variationBtn = document.getElementById("variation-btn");

const foundImagePreview = document.getElementById("found-image-preview");
const foundImage = document.getElementById("found-image");
const foundImageTitle = document.getElementById("found-image-title");
const previewStatus = document.getElementById("preview-status");


// ==========================================
// 2. APP DATA
// ==========================================

const COLOR_COUNT = 5;

let originalColors = [];
let currentColors = [];
let selectedImageName = "";


// ==========================================
// 3. CREATIVE THEMES
// ==========================================

const creativeThemes = {
    "dark-fantasy": { hue: -8, saturation: 18, brightness: -15 },
    "ice-winter": { hue: 35, saturation: -12, brightness: 15 },
    nature: { hue: -35, saturation: 8, brightness: 5 },
    celestial: { hue: 25, saturation: 5, brightness: 12 },
    ocean: { hue: 30, saturation: 12, brightness: -2 },
    mythical: { hue: 18, saturation: 22, brightness: -5 },
    "pastel-dreams": { hue: 12, saturation: -35, brightness: 20 },
    "neon-lights": { hue: 10, saturation: 40, brightness: 5 },
    "royal-elegance": { hue: -15, saturation: 18, brightness: -8 },
    gothic: { hue: -5, saturation: -8, brightness: -25 },
    sunset: { hue: -25, saturation: 25, brightness: 8 },
    dreamy: { hue: 15, saturation: -18, brightness: 15 }
};


// ==========================================
// 4. COLOR MOODS
// ==========================================

const creativeMoods = {
    cool: {
        hue: 12,
        saturation: 5,
        brightness: 2
    },

    warm: {
        hue: -12,
        saturation: 8,
        brightness: 3
    },

    soft: {
        hue: 0,
        saturation: -22,
        brightness: 12
    },

    bold: {
        hue: 0,
        saturation: 25,
        brightness: -3
    },

    muted: {
        hue: 0,
        saturation: -30,
        brightness: 2
    },

    vibrant: {
        hue: 0,
        saturation: 35,
        brightness: 3
    },

    pastel: {
        hue: 5,
        saturation: -35,
        brightness: 20
    },

    earthy: {
        hue: -10,
        saturation: -12,
        brightness: -5
    }
};


// ==========================================
// 5. STATUS MESSAGE
// ==========================================

function setStatus(message, error = false) {
    if (!searchStatus) return;

    searchStatus.textContent = message;
    searchStatus.classList.toggle("error", error);
}


// ==========================================
// 6. CHARACTER IMAGE SEARCH
// ==========================================

function searchCharacter() {
    const name = characterSearch.value.trim();

    if (!name) {
        setStatus("Please enter a character name first.", true);
        characterSearch.focus();
        return;
    }

    const query = `"${name}" official movie TV series character still`;

    const searchUrl =
        "https://www.google.com/search?tbm=isch&q=" +
        encodeURIComponent(query);

    window.open(searchUrl, "_blank", "noopener,noreferrer");

    setStatus(
        `Image search opened for ${name}. Save an image and upload it here.`
    );
}


// ==========================================
// 7. IMAGE PREVIEW
// ==========================================

function showFoundImage(source, title) {
    foundImage.src = source;
    foundImageTitle.textContent = title;
    previewStatus.textContent = "Selected image";
    foundImagePreview.hidden = false;
}


// ==========================================
// 8. PROCESS AN IMAGE
// ==========================================

function processImage(source, title, isRemote = false) {
    const image = new Image();

    if (isRemote) {
        image.crossOrigin = "anonymous";
    }

    setStatus("Analyzing image and extracting colors...");

    image.onload = function () {
        try {
            const colors = extractColors(image);

            if (colors.length !== COLOR_COUNT) {
                throw new Error("Could not extract five colors.");
            }

            originalColors = colors;
            selectedImageName = title;

            hueSlider.value = 0;
            saturationSlider.value = 0;
            brightnessSlider.value = 0;

            updatePalette();
            showFoundImage(source, title);

            setStatus("Success! Your five HEX colors are ready.");

        } catch (error) {
            console.error("Image processing error:", error);

            setStatus(
                "This image could not be analyzed. Try uploading the image file directly.",
                true
            );
        }
    };

    image.onerror = function () {
        setStatus(
            "This image could not be loaded. Try another image.",
            true
        );
    };

    image.src = source;
}


// ==========================================
// 9. EXTRACT FIVE COLORS
// ==========================================

function extractColors(image) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", {
        willReadFrequently: true
    });

    const size = 150;

    canvas.width = size;
    canvas.height = size;

    const ratio = image.width / image.height;

    let cropWidth = image.width;
    let cropHeight = image.height;

    if (ratio > 1) {
        cropWidth = image.height;
    } else {
        cropHeight = image.width;
    }

    const startX = (image.width - cropWidth) / 2;
    const startY = (image.height - cropHeight) / 2;

    context.drawImage(
        image,
        startX,
        startY,
        cropWidth,
        cropHeight,
        0,
        0,
        size,
        size
    );

    const pixels = context.getImageData(
        0,
        0,
        size,
        size
    ).data;

    const buckets = {};

    for (let i = 0; i < pixels.length; i += 16) {
        const alpha = pixels[i + 3];

        if (alpha < 200) continue;

        const r = Math.min(255, Math.round(pixels[i] / 24) * 24);
        const g = Math.min(255, Math.round(pixels[i + 1] / 24) * 24);
        const b = Math.min(255, Math.round(pixels[i + 2] / 24) * 24);

        const key = `${r},${g},${b}`;

        buckets[key] = (buckets[key] || 0) + 1;
    }

    const sortedColors = Object.entries(buckets)
        .sort((a, b) => b[1] - a[1])
        .map(([key, count]) => {
            const [r, g, b] = key.split(",").map(Number);
            return { r, g, b, count };
        });

    const selected = [];

    for (const color of sortedColors) {
        const tooSimilar = selected.some(existing => {
            const distance = Math.sqrt(
                (color.r - existing.r) ** 2 +
                (color.g - existing.g) ** 2 +
                (color.b - existing.b) ** 2
            );

            return distance < 55;
        });

        if (!tooSimilar) {
            selected.push(color);
        }

        if (selected.length === COLOR_COUNT) break;
    }

    for (const color of sortedColors) {
        if (selected.length >= COLOR_COUNT) break;

        if (!selected.includes(color)) {
            selected.push(color);
        }
    }

    return selected.slice(0, COLOR_COUNT).map(color =>
        rgbToHex(color.r, color.g, color.b)
    );
}


// ==========================================
// 10. COLOR CONVERSION
// ==========================================

function rgbToHex(r, g, b) {
    return "#" + [r, g, b]
        .map(value =>
            Math.max(0, Math.min(255, value))
                .toString(16)
                .padStart(2, "0")
        )
        .join("")
        .toUpperCase();
}

function hexToRgb(hex) {
    const clean = hex.replace("#", "");

    return {
        r: parseInt(clean.substring(0, 2), 16),
        g: parseInt(clean.substring(2, 4), 16),
        b: parseInt(clean.substring(4, 6), 16)
    };
}

function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h = 0;
    let s = 0;

    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;

        s = l > 0.5
            ? d / (2 - max - min)
            : d / (max + min);

        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            default:
                h = (r - g) / d + 4;
        }

        h /= 6;
    }

    return {
        h: h * 360,
        s: s * 100,
        l: l * 100
    };
}

function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360;
    h /= 360;
    s /= 100;
    l /= 100;

    const a = s * Math.min(l, 1 - l);

    const f = n => {
        const k = (n + h * 12) % 12;

        return l - a * Math.max(
            -1,
            Math.min(k - 3, 9 - k, 1)
        );
    };

    return {
        r: Math.round(f(0) * 255),
        g: Math.round(f(8) * 255),
        b: Math.round(f(4) * 255)
    };
}


// ==========================================
// 11. UPDATE PALETTE
// ==========================================

function updatePalette() {
    if (!originalColors.length) return;

    // Get the selected creative theme.
    const theme = creativeThemes[themeSelect.value] || {
        hue: 0,
        saturation: 0,
        brightness: 0
    };

    // Get the selected color mood.
    const mood = creativeMoods[moodSelect.value] || {
        hue: 0,
        saturation: 0,
        brightness: 0
    };

    // Combine theme, mood, and manual slider adjustments.
    const hue =
        theme.hue +
        mood.hue +
        Number(hueSlider.value);

    const saturation =
        theme.saturation +
        mood.saturation +
        Number(saturationSlider.value);

    const brightness =
        theme.brightness +
        mood.brightness +
        Number(brightnessSlider.value);

    currentColors = originalColors.map(color => {
        const rgb = hexToRgb(color);

        const hsl = rgbToHsl(
            rgb.r,
            rgb.g,
            rgb.b
        );

        hsl.h = (hsl.h + hue + 360) % 360;

        hsl.s = Math.max(
            0,
            Math.min(100, hsl.s + saturation)
        );

        hsl.l = Math.max(
            0,
            Math.min(100, hsl.l + brightness)
        );

        const adjusted = hslToRgb(
            hsl.h,
            hsl.s,
            hsl.l
        );

        return rgbToHex(
            adjusted.r,
            adjusted.g,
            adjusted.b
        );
    });

    renderPalette();
}


// ==========================================
// 12. DISPLAY PALETTE
// ==========================================

function renderPalette() {
    if (!palette) return;

    palette.innerHTML = "";

    currentColors.forEach(color => {
        const swatch = document.createElement("div");

        swatch.className = "color-swatch";
        swatch.style.backgroundColor = color;

        const hex = document.createElement("span");
        hex.textContent = color;

        swatch.title = `Copy ${color}`;
        swatch.setAttribute("role", "button");
        swatch.setAttribute("tabindex", "0");
        swatch.setAttribute("aria-label", `Copy color ${color}`);

        swatch.appendChild(hex);

        async function copyColor() {
            try {
                await navigator.clipboard.writeText(color);

                hex.textContent = "COPIED!";

                setTimeout(() => {
                    hex.textContent = color;
                }, 1000);

            } catch (error) {
                setStatus("Could not copy the HEX code.", true);
            }
        }

        swatch.addEventListener("click", copyColor);

        swatch.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                copyColor();
            }
        });

        palette.appendChild(swatch);
    });

    paletteTitle.textContent = selectedImageName
        ? `${selectedImageName} Palette`
        : "Your Color Palette";

    paletteDescription.textContent =
        "Five colors extracted from your selected image.";

    colorCount.textContent = `${currentColors.length} COLORS`;
}


// ==========================================
// 13. RESET ADJUSTMENTS
// ==========================================

function resetAdjustments() {
    hueSlider.value = 0;
    saturationSlider.value = 0;
    brightnessSlider.value = 0;

    updatePalette();
}


// ==========================================
// 14. SHUFFLE COLORS
// ==========================================

function shuffleColors() {
    if (!currentColors.length) {
        setStatus("Upload an image before shuffling colors.", true);
        return;
    }

    currentColors = [...currentColors];

    for (let i = currentColors.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [currentColors[i], currentColors[j]] =
            [currentColors[j], currentColors[i]];
    }

    renderPalette();
}


// ==========================================
// 15. GENERATE VARIATION
// ==========================================

function generateVariation() {
    if (!originalColors.length) {
        setStatus("Upload an image before generating a variation.", true);
        return;
    }

    const hueChange = Math.floor(Math.random() * 55) - 27;
    const saturationChange = Math.floor(Math.random() * 25) - 12;
    const brightnessChange = Math.floor(Math.random() * 25) - 12;

    currentColors = originalColors.map(color => {
        const rgb = hexToRgb(color);

        const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

        hsl.h = (hsl.h + hueChange + 360) % 360;

        hsl.s = Math.max(
            0,
            Math.min(100, hsl.s + saturationChange)
        );

        hsl.l = Math.max(
            0,
            Math.min(100, hsl.l + brightnessChange)
        );

        const adjusted = hslToRgb(hsl.h, hsl.s, hsl.l);

        return rgbToHex(
            adjusted.r,
            adjusted.g,
            adjusted.b
        );
    });

    renderPalette();
}


// ==========================================
// 16. IMAGE UPLOAD
// ==========================================

function handleFileUpload(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        setStatus("Please choose a valid image file.", true);
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {
        processImage(
            event.target.result,
            file.name,
            false
        );
    };

    reader.onerror = () => {
        setStatus("The image file could not be read.", true);
    };

    reader.readAsDataURL(file);
}


// ==========================================
// 17. IMAGE URL
// ==========================================

function loadImageFromUrl() {
    const url = imageUrlInput.value.trim();

    if (!url) {
        setStatus("Please enter an image URL.", true);
        return;
    }

    try {
        const parsedUrl = new URL(url);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Invalid URL");
        }

        processImage(
            url,
            "Image from URL",
            true
        );

    } catch (error) {
        setStatus("Please enter a valid image URL.", true);
    }
}


// ==========================================
// 18. DRAG AND DROP
// ==========================================

function preventDefaultDrag(event) {
    event.preventDefault();
}

if (uploadArea) {
    uploadArea.addEventListener("dragenter", event => {
        preventDefaultDrag(event);
        uploadArea.classList.add("drag-over");
    });

    uploadArea.addEventListener("dragover", event => {
        preventDefaultDrag(event);
        event.dataTransfer.dropEffect = "copy";
        uploadArea.classList.add("drag-over");
    });

    uploadArea.addEventListener("dragleave", event => {
        if (!uploadArea.contains(event.relatedTarget)) {
            uploadArea.classList.remove("drag-over");
        }
    });

    uploadArea.addEventListener("drop", event => {
        preventDefaultDrag(event);
        uploadArea.classList.remove("drag-over");

        const files = Array.from(event.dataTransfer.files);

        const imageFile = files.find(file =>
            file.type.startsWith("image/")
        );

        if (!imageFile) {
            setStatus("Please drop an image file here.", true);
            return;
        }

        handleFileUpload(imageFile);
    });

    uploadArea.addEventListener("click", event => {
        if (event.target.closest("label")) return;
        if (event.target.closest("input")) return;

        fileInput?.click();
    });

    uploadArea.addEventListener("keydown", event => {
        if (
            event.target === uploadArea &&
            (event.key === "Enter" || event.key === " ")
        ) {
            event.preventDefault();
            fileInput?.click();
        }
    });
}


// ==========================================
// 19. EVENT LISTENERS
// ==========================================

searchBtn?.addEventListener("click", searchCharacter);

characterSearch?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchCharacter();
    }
});

fileInput?.addEventListener("change", event => {
    handleFileUpload(event.target.files[0]);
    event.target.value = "";
});

loadUrlBtn?.addEventListener("click", loadImageFromUrl);

// Theme and mood both update the palette.
themeSelect?.addEventListener("change", updatePalette);
moodSelect?.addEventListener("change", updatePalette);

generateBtn?.addEventListener("click", () => {
    if (!originalColors.length) {
        setStatus("Upload an image before applying a theme.", true);
        return;
    }

    updatePalette();
    setStatus("Your creative theme and color mood have been applied!");
});

hueSlider?.addEventListener("input", updatePalette);
saturationSlider?.addEventListener("input", updatePalette);
brightnessSlider?.addEventListener("input", updatePalette);

resetBtn?.addEventListener("click", resetAdjustments);
shuffleBtn?.addEventListener("click", shuffleColors);
variationBtn?.addEventListener("click", generateVariation);


// ==========================================
// 20. INITIALIZE APP
// ==========================================

function initializeApp() {
    colorCount.textContent = "0 COLORS";

    paletteDescription.textContent =
        "Upload an image to discover its colors.";

    setStatus(
        "Ready! Search for a character or drag an image into the upload area."
    );
}

initializeApp();